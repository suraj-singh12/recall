//! Debian adapter: advisory writer lock, fsync/rename and GTK save picker.
use super::*;
use std::io::{Read, Write};
use std::os::unix::fs::{DirBuilderExt, OpenOptionsExt};
use tempfile::NamedTempFile;
// On GPU-less X11, compositing otherwise loads a second software renderer.
// Respect explicit WebKit configuration and leave hardware desktops alone.
pub(super) fn configure_graphics() {
    if !Path::new("/dev/dri").exists()
        && std::env::var_os("DISPLAY").is_some()
        && std::env::var_os("WAYLAND_DISPLAY").is_none()
        && std::env::var_os("WEBKIT_DISABLE_COMPOSITING_MODE").is_none()
        && std::env::var_os("WEBKIT_FORCE_COMPOSITING_MODE").is_none()
    {
        std::env::set_var("WEBKIT_DISABLE_COMPOSITING_MODE", "1");
    }
}

pub(super) fn run(builder: tauri::Builder<tauri::Wry>) {
    use gtk::{gio, prelude::*};

    let capture = std::env::args_os()
        .nth(1)
        .is_some_and(|arg| arg == "--capture");
    let builder = if capture {
        builder.plugin(
            tauri::plugin::Builder::<tauri::Wry>::new("launch-capture")
                .js_init_script("window.__RECALL_CAPTURE_ON_LAUNCH__ = true;")
                .build(),
        )
    } else {
        builder
    };
    let app = builder
        .build(tauri::generate_context!())
        .expect("Cannot start Recall");

    // A desktop-defined shortcut targets the first running window via the
    // session bus. No keyboard grab, background listener or file arguments.
    let shortcut = gio::Application::new(
        Some("org.recall.linux.Capture"),
        gio::ApplicationFlags::empty(),
    );
    if shortcut.register(None::<&gio::Cancellable>).is_ok() {
        if capture && shortcut.is_remote() {
            shortcut.activate();
            if let Some(bus) = shortcut.dbus_connection() {
                let _ = bus.flush_sync(None::<&gio::Cancellable>);
            }
            return;
        }
        let handle = app.handle().clone();
        shortcut.connect_activate(move |_| {
            if let Some(view) = handle.get_webview_window("main") {
                let _ = view.unminimize();
                let _ = view.show();
                if let Ok(window) = view.gtk_window() {
                    // A D-Bus activation has no GTK input timestamp. Request focus
                    // with the X server clock, leaving the final decision to the WM.
                    if let Some(x11) = window
                        .window()
                        .and_then(|w| w.downcast::<gdkx11::X11Window>().ok())
                    {
                        window.present_with_time(gdkx11::x11_get_server_time(&x11));
                    } else {
                        window.present();
                    }
                }
                let _ = view.eval("window.dispatchEvent(new Event('recall-capture'))");
            }
        });
    }
    app.run(|_, _| {});
}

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
        #[cfg(test)]
        if FAIL_BEFORE_RENAME.get() {
            return Err(FAILURE);
        }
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

#[cfg(test)]
thread_local! {
    static FAIL_BEFORE_RENAME: std::cell::Cell<bool> = const { std::cell::Cell::new(false) };
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::os::unix::fs::PermissionsExt;

    #[test]
    fn failed_replace_and_retry() {
        let tmp = tempfile::tempdir().unwrap();
        let dir = tmp.path().join("vault");
        let sample = |n| {
            Some(Envelope {
                version: 1,
                salt: STANDARD.encode([0; 16]),
                iv: STANDARD.encode([n; 12]),
                cipher: STANDARD.encode([n; 18]),
            })
        };
        transact(&dir, None, sample(1)).unwrap();
        let path = dir.join("library.recall");
        let bytes = fs::read(&path).unwrap();
        assert_eq!(fs::metadata(&path).unwrap().permissions().mode() & 0o077, 0);
        FAIL_BEFORE_RENAME.set(true);
        assert_eq!(transact(&dir, sample(1), sample(2)), Err(FAILURE));
        FAIL_BEFORE_RENAME.set(false);
        assert_eq!(fs::read(&path).unwrap(), bytes);
        assert_eq!(fs::read_dir(&dir).unwrap().count(), 2);
        assert_eq!(transact(&dir, sample(1), sample(2)), Ok(sample(2)));
        assert_eq!(transact(&dir, None, None), Ok(sample(2)));
    }

    #[test]
    fn denied_directory_cannot_create_a_library() {
        if running_as_root() {
            return;
        }
        let dir = tempfile::tempdir().unwrap();
        fs::set_permissions(dir.path(), fs::Permissions::from_mode(0o500)).unwrap();
        let result = transact(dir.path(), None, None);
        fs::set_permissions(dir.path(), fs::Permissions::from_mode(0o700)).unwrap();
        assert_eq!(result, Err(FAILURE));
        assert_eq!(fs::read_dir(dir.path()).unwrap().count(), 0);
    }
    fn running_as_root() -> bool {
        std::process::Command::new("id")
            .arg("-u")
            .output()
            .unwrap()
            .stdout
            == b"0\n"
    }
}

// GTK and the IPC worker share the glibc heap. Return free pages after large
// temporary buffers have been dropped. This does not reclaim live WebKit pages.
pub(super) fn release_unused_pages() {
    #[cfg(target_env = "gnu")]
    // SAFETY: malloc_trim is thread-safe, takes no pointers and accepts zero padding.
    unsafe {
        libc::malloc_trim(0);
    }
}
