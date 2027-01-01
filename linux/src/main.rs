use base64::{engine::general_purpose::STANDARD, Engine};
use fs2::FileExt;
use serde::{Deserialize, Serialize};
use std::{
    fs::{self, File, OpenOptions},
    io::{Read, Write},
    os::unix::fs::{DirBuilderExt, OpenOptionsExt},
    path::Path,
};
use tauri::Manager;
use tempfile::NamedTempFile;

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

fn transact(dir: &Path, expected: Option<Envelope>, next: Option<Envelope>) -> Receipt {
    fs::DirBuilder::new()
        .recursive(true)
        .mode(0o700)
        .create(dir)
        .map_err(|_| FAILURE)?;
    let lock = OpenOptions::new()
        .write(true)
        .create(true)
        .truncate(false)
        .mode(0o600)
        .open(dir.join("writer.lock"))
        .map_err(|_| FAILURE)?;
    lock.try_lock_exclusive()
        .map_err(|_| "Library busy. Retry.")?;
    let path = dir.join("library.recall");
    let current = match File::open(&path) {
        Ok(file) => {
            if file.metadata().map_err(|_| FAILURE)?.len() > MAX {
                return Err(INVALID);
            }
            let saved: Envelope =
                serde_json::from_reader(std::io::BufReader::new(file.take(MAX + 1)))
                    .map_err(|_| INVALID)?;
            saved.validate()?;
            Some(saved)
        }
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => None,
        Err(_) => return Err(FAILURE),
    };
    let Some(value) = next else {
        return Ok(current);
    };
    value.validate()?;
    if current.as_ref() != Some(&value) {
        if current != expected {
            return Err("Library changed. Reopen before saving.");
        }
        let mut tmp = NamedTempFile::new_in(dir).map_err(|_| FAILURE)?;
        tmp.write_all(&serde_json::to_vec(&value).map_err(|_| INVALID)?)
            .map_err(|_| FAILURE)?;
        tmp.as_file().sync_all().map_err(|_| FAILURE)?;
        tmp.persist(path).map_err(|_| FAILURE)?;
    }
    File::open(dir)
        .and_then(|d| d.sync_all())
        .map_err(|_| FAILURE)?;
    Ok(Some(value))
}

#[tauri::command]
async fn vault(
    app: tauri::AppHandle,
    expected: Option<Envelope>,
    next: Option<Envelope>,
) -> Receipt {
    let dir = app.path().app_data_dir().map_err(|_| FAILURE)?;
    tauri::async_runtime::spawn_blocking(move || transact(&dir, expected, next))
        .await
        .map_err(|_| FAILURE)?
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![vault])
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
