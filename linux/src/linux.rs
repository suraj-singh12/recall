//! Debian adapter: advisory writer lock, fsync/rename and GTK save picker.
use super::*;
use std::io::{Read, Write};
use std::os::unix::fs::{DirBuilderExt, OpenOptionsExt};
use tempfile::NamedTempFile;
pub(super) fn transact(dir: &Path, expected: Option<Envelope>, next: Option<Envelope>) -> Receipt {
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

pub(super) fn export(
    dir: &Path,
    saved: &Envelope,
    name: &str,
    bytes: Vec<u8>,
) -> Result<serde_json::Value, &'static str> {
    use gtk::{prelude::*, ResponseType};
    let filename = Path::new(name)
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("Original")
        .to_string();
    let (tx, rx) = std::sync::mpsc::channel();
    gtk::glib::MainContext::default().invoke(move || {
        let dialog = gtk::FileChooserDialog::new(
            Some("Save a copy"),
            None::<&gtk::Window>,
            gtk::FileChooserAction::Save,
        );
        dialog.add_buttons(&[
            ("Cancel", ResponseType::Cancel),
            ("Save", ResponseType::Accept),
        ]);
        dialog.set_current_name(&filename);
        dialog.set_modal(true);
        let path = if dialog.run() == ResponseType::Accept {
            dialog.filename()
        } else {
            None
        };
        dialog.close();
        let _ = tx.send(path);
    });
    write_export(dir, saved, rx.recv().map_err(|_| FAILURE)?, &bytes)
}

pub(super) fn write_export(
    dir: &Path,
    saved: &Envelope,
    path: Option<std::path::PathBuf>,
    bytes: &[u8],
) -> Result<serde_json::Value, &'static str> {
    let Some(dest) = path else {
        return Ok("cancelled".into());
    };
    let lock = OpenOptions::new()
        .write(true)
        .open(dir.join("writer.lock"))
        .map_err(|_| FAILURE)?;
    lock.try_lock_exclusive()
        .map_err(|_| "Library busy. Retry.")?;
    let disk: Envelope =
        serde_json::from_slice(&fs::read(dir.join("library.recall")).map_err(|_| FAILURE)?)
            .map_err(|_| INVALID)?;
    if &disk != saved {
        return Err(authority::STALE);
    }
    let parent = dest.parent().ok_or(FAILURE)?;
    if parent
        .canonicalize()
        .map_err(|_| FAILURE)?
        .starts_with(dir.canonicalize().map_err(|_| FAILURE)?)
    {
        return Err("Choose a location outside the library.");
    }
    let mut tmp = NamedTempFile::new_in(dest.parent().ok_or(FAILURE)?).map_err(|_| FAILURE)?;
    tmp.write_all(bytes).map_err(|_| FAILURE)?;
    tmp.as_file().sync_all().map_err(|_| FAILURE)?;
    tmp.persist_noclobber(&dest)
        .map_err(|_| "Cannot save here. Choose a new filename.")?;
    File::open(parent)
        .and_then(|d| d.sync_all())
        .map_err(|_| FAILURE)?;
    Ok("saved".into())
}
