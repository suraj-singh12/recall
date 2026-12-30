// Synthetic fixtures only. Never ingest arbitrary user files.
use std::{env, fs, io::Write, path::PathBuf, time::Instant};
use tauri::Manager;
const NOTE: &[u8] = b"synthetic-01";
#[tauri::command]
fn capture() -> Result<String, String> {
    persist(NOTE)
}
fn persist(bytes: &[u8]) -> Result<String, String> {
    let dir = PathBuf::from(env::var_os("RECALL_FIXTURE").expect("disposable directory required"));
    assert!(dir.is_absolute() && dir.is_dir() && !dir.is_symlink());
    let path = dir.join("fixed-01");
    if !path.exists() {
        let tmp = dir.join("pending");
        let mut f = fs::File::create_new(&tmp).map_err(|e| e.to_string())?;
        f.write_all(bytes)
            .and_then(|_| f.sync_all())
            .and_then(|_| fs::rename(tmp, &path))
            .map_err(|e| e.to_string())?;
        return Ok("Saved".into());
    }
    if path.is_symlink() || fs::read(path).map_err(|e| e.to_string())? != bytes {
        return Err("Unexpected fixture".into());
    }
    Ok("Reopened".into())
}
#[tauri::command]
fn ready(app: tauri::AppHandle, start: tauri::State<'_, Instant>) -> String {
    println!("ready_ms={}", start.elapsed().as_millis());
    let mode = env::var("RECALL_TEST").unwrap_or_default();
    println!("pid={}", std::process::id());
    if mode == "closed" {
        app.get_webview_window("main").unwrap().destroy().unwrap();
    }
    if mode == "hidden" {
        app.get_webview_window("main").unwrap().hide().unwrap();
    }
    mode
}
#[tauri::command]
fn observed(value: String) {
    println!("result={}", value);
}
fn main() {
    tauri::Builder::default()
        .manage(Instant::now())
        .invoke_handler(tauri::generate_handler![ready, capture, observed])
        .build(tauri::generate_context!())
        .expect("shell")
        .run(|app, event| {
            #[cfg(target_os = "macos")]
            if env::var("RECALL_TEST").as_deref() == Ok("closed") {
                match event {
                    tauri::RunEvent::ExitRequested {
                        api, code: None, ..
                    } => api.prevent_exit(),
                    tauri::RunEvent::WindowEvent {
                        event: tauri::WindowEvent::Destroyed,
                        ..
                    } => println!("destroyed"),
                    tauri::RunEvent::Opened { urls } => {
                        let dir = PathBuf::from(env::var_os("RECALL_FIXTURE").unwrap());
                        let source = dir.join("source.txt");
                        let expected = "synthetic café 🔎\n".as_bytes();
                        if !app.webview_windows().is_empty()
                            || urls.len() != 1
                            || urls[0].to_file_path().ok().as_ref() != Some(&source)
                            || source.is_symlink()
                            || fs::read(&source).ok().as_deref() != Some(expected)
                        {
                            println!("refused");
                        } else {
                            println!("windowless={}", persist(expected).unwrap());
                        }
                    }
                    _ => {}
                }
            }
        });
}
