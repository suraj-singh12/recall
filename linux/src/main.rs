use base64::{engine::general_purpose::STANDARD, Engine};
use fs2::FileExt;
use serde::{Deserialize, Serialize};
use std::{
    fs::{self, File, OpenOptions},
    path::Path,
};
use tauri::Manager;

const FAILURE: &str =
    "Cannot verify library storage. Check permissions and free space, then reopen.";
const INVALID: &str = "Invalid encrypted library. Keep the original and check your backup.";
const MAX: u64 = 45_000_000;

#[derive(Serialize, Deserialize, PartialEq, Debug, Clone)]
#[serde(deny_unknown_fields)]
struct Envelope {
    version: u8,
    salt: String,
    iv: String,
    cipher: String,
}

impl Envelope {
    fn validate(&self) -> Result<(), &'static str> {
        let len = |s: &str| STANDARD.decode(s).map(|v| v.len()).map_err(|_| INVALID);
        if self.version != 1
            || len(&self.salt)? != 16
            || len(&self.iv)? != 12
            || !(17..=32 * 1024 * 1024 + 16).contains(&len(&self.cipher)?)
        {
            return Err(INVALID);
        }
        Ok(())
    }
}

type Receipt = Result<Option<Envelope>, &'static str>;

#[cfg(target_os = "linux")]
#[path = "linux.rs"]
mod platform;
use platform::transact;
mod authority;
mod drop_files;
type State = std::sync::Mutex<Option<authority::Session>>;

#[derive(Serialize)]
struct AuthorityError {
    code: &'static str,
    message: &'static str,
}
impl From<&'static str> for AuthorityError {
    fn from(message: &'static str) -> Self {
        let code = match message {
            "Library busy. Retry." => "busy",
            "Conflicting retry." => "conflict",
            "Library changed or locked. Reopen before continuing."
            | "Library changed. Reopen before saving." => "stale",
            INVALID | "Restore requires an empty unlocked library or a fresh device." => "invalid",
            "Wrong passphrase or damaged backup. Nothing changed." => "credentials",
            "Library full. Export a backup." => "capacity",
            "Library locked. Unlock before continuing." => "locked",
            _ => "storage",
        };
        Self { code, message }
    }
}

#[tauri::command]
async fn authority(
    app: tauri::AppHandle,
    action: authority::Action,
) -> Result<tauri::ipc::Response, AuthorityError> {
    let dir = app.path().app_data_dir().map_err(|_| FAILURE)?;
    tauri::async_runtime::spawn_blocking(move || {
        let state = app.state::<State>();
        let mut session = state.lock().map_err(|_| FAILURE)?;
        let result = authority::execute(&dir, &mut session, action)?;
        let json = serde_json::to_string(&result).map_err(|_| FAILURE)?;
        drop(result);
        drop(session);
        platform::release_unused_pages();
        Ok::<_, &'static str>(tauri::ipc::Response::new(json))
    })
    .await
    .map_err(|_| FAILURE)?
    .map_err(Into::into)
}

fn main() {
    #[cfg(target_os = "linux")]
    platform::configure_graphics();

    let builder = tauri::Builder::default()
        .plugin(
            tauri::plugin::Builder::<tauri::Wry>::new("local-navigation")
                .on_navigation(|_, url| {
                    url.scheme() == "tauri" && url.host_str() == Some("localhost")
                })
                .build(),
        )
        .manage(State::default())
        .manage(drop_files::Pending::default())
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::DragDrop(tauri::DragDropEvent::Drop { paths, .. }) = event {
                if let Some(view) = window.get_webview_window("main") {
                    window.state::<drop_files::Pending>().offer(paths);
                    let _ = view.eval("window.dispatchEvent(new Event('recall-drop'))");
                }
            }
        })
        .invoke_handler(tauri::generate_handler![authority, drop_files::take_drop]);
    #[cfg(target_os = "linux")]
    platform::run(builder);
    #[cfg(not(target_os = "linux"))]
    builder
        .run(tauri::generate_context!())
        .expect("Cannot start Recall");
}

#[cfg(test)]
mod tests {
    use super::*;
    fn sample(n: u8) -> Option<Envelope> {
        Some(Envelope {
            version: 1,
            salt: STANDARD.encode([0; 16]),
            iv: STANDARD.encode([n; 12]),
            cipher: STANDARD.encode([n; 18]),
        })
    }
    #[test]
    fn restart_retry_and_conflict() {
        let tmp = tempfile::tempdir().unwrap();
        let dir = tmp.path();
        assert_eq!(transact(dir, None, None), Ok(None));
        assert_eq!(transact(dir, None, sample(1)), Ok(sample(1)));
        assert_eq!(transact(dir, None, sample(1)), Ok(sample(1)));
        assert!(transact(dir, None, sample(2)).is_err());
        assert_eq!(transact(dir, sample(1), sample(2)), Ok(sample(2)));
        assert_eq!(transact(dir, None, None), Ok(sample(2)));
    }
    #[test]
    fn locked_and_damaged_fail_closed() {
        let tmp = tempfile::tempdir().unwrap();
        let dir = tmp.path();
        let lock = File::create(dir.join("writer.lock")).unwrap();
        lock.lock_exclusive().unwrap();
        assert!(transact(dir, None, sample(1)).is_err());
        drop(lock);
        let path = dir.join("library.recall");
        fs::write(&path, b"damaged").unwrap();
        assert_eq!(transact(dir, None, sample(1)), Err(INVALID));
        assert_eq!(fs::read(path).unwrap(), b"damaged");
    }
}
