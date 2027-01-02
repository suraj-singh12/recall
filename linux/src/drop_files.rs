use super::*;
use std::os::unix::fs::OpenOptionsExt;
use std::{
    io::Read,
    path::PathBuf,
    sync::Mutex,
    time::{Duration, Instant},
};

#[derive(Default)]
pub struct Pending(Mutex<Option<(Instant, Vec<PathBuf>)>>);

impl Pending {
    pub fn offer(&self, paths: &[PathBuf]) {
        if let Ok(mut pending) = self.0.lock() {
            *pending = Some((Instant::now(), paths.to_vec()));
        }
    }
    fn take(&self) -> Result<Vec<PathBuf>, ()> {
        let (when, paths) = self.0.lock().map_err(|_| ())?.take().ok_or(())?;
        if when.elapsed() > Duration::from_secs(3) {
            return Err(());
        }
        Ok(paths)
    }
}

#[derive(Serialize)]
pub struct Attachment {
    name: String,
    mime: String,
    hash: String,
    data: String,
}

fn read_files(paths: Vec<PathBuf>) -> Result<Vec<Attachment>, ()> {
    let mut remaining = 32 * 1024 * 1024;
    paths
        .into_iter()
        .map(|path| {
            if !path.is_absolute() || !fs::symlink_metadata(&path).map_err(|_| ())?.is_file() {
                return Err(());
            }
            let file = OpenOptions::new()
                .read(true)
                .custom_flags(libc::O_NOFOLLOW | libc::O_NONBLOCK)
                .open(&path)
                .map_err(|_| ())?;
            if !file.metadata().map_err(|_| ())?.is_file() {
                return Err(());
            }
            let limit = remaining.min(8 * 1024 * 1024);
            let mut bytes = Vec::new();
            file.take(limit + 1)
                .read_to_end(&mut bytes)
                .map_err(|_| ())?;
            if bytes.is_empty() || bytes.len() as u64 > limit {
                return Err(());
            }
            remaining -= bytes.len() as u64;
            let name = path
                .file_name()
                .and_then(|s| s.to_str())
                .ok_or(())?
                .to_owned();
            let (kind, _) = gtk::gio::content_type_guess(Some(&path), Some(bytes.as_slice()));
            let mime = gtk::gio::content_type_get_mime_type(&kind)
                .map(|s| s.to_string())
                .unwrap_or_else(|| "application/octet-stream".into());
            Ok(Attachment {
                name,
                mime,
                hash: authority::digest(&bytes),
                data: STANDARD.encode(bytes),
            })
        })
        .collect()
}

#[tauri::command]
pub async fn take_drop(app: tauri::AppHandle) -> Result<Vec<Attachment>, ()> {
    let paths = app.state::<Pending>().take()?;
    tauri::async_runtime::spawn_blocking(move || read_files(paths))
        .await
        .map_err(|_| ())?
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn one_shot_selection_rejects_non_files_and_oversize() {
        let tmp = tempfile::tempdir().unwrap();
        let file = tmp.path().join("small.png");
        fs::write(&file, include_bytes!("../icons/icon.png")).unwrap();
        let pending = Pending::default();
        pending.offer(std::slice::from_ref(&file));
        let items = read_files(pending.take().unwrap()).unwrap();
        assert_eq!(items[0].mime, "image/png");
        assert_eq!(
            STANDARD.decode(&items[0].data).unwrap(),
            include_bytes!("../icons/icon.png")
        );
        assert!(pending.take().is_err());
        let link = tmp.path().join("link");
        std::os::unix::fs::symlink(&file, &link).unwrap();
        assert!(read_files(vec![link]).is_err());
        assert!(read_files(vec![tmp.path().to_owned()]).is_err());
        File::create(&file).unwrap().set_len(8388609).unwrap();
        assert!(read_files(vec![file]).is_err());
    }
}
