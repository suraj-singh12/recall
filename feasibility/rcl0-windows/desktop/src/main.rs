// Windows adaptation of PR #3. No clipboard, network or arbitrary drop content.
mod store;
use std::{env, fs, io::Write, time::Instant};
use store::*;
use tauri::{
    menu::MenuBuilder, tray::TrayIconBuilder, DragDropEvent, Manager, RunEvent, WindowEvent,
};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};
fn log(s: &str) {
    if let Ok(mut f) = fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(root().join("receipt"))
    {
        let _ = writeln!(f, "{s}");
    }
}
#[tauri::command]
fn capture() -> std::result::Result<String, String> {
    record("button").map_err(|_| "Could not save".into())
}
fn record(source: &str) -> Result<String> {
    let t = Instant::now();
    let result = save(source, &sample(source)?, false)?;
    log(&format!("{source} {result} {}us", t.elapsed().as_micros()));
    Ok(result)
}
#[tauri::command]
fn ready(start: tauri::State<'_, Instant>) -> std::result::Result<usize, String> {
    log(&format!("ready_ms={}", start.elapsed().as_millis()));
    verify().map_err(|_| "Unable to verify saved items".into())
}
#[tauri::command]
fn observed(value: String) {
    log(&value)
}
fn background(app: &tauri::AppHandle, source: &str) {
    log(&format!("{source} windows={}", app.webview_windows().len()));
    if record(source).is_err() {
        log("save failed")
    }
}
fn main() -> Result<()> {
    let start = Instant::now();
    let mut len = 0;
    let identity = unsafe {
        windows_sys::Win32::Storage::Packaging::Appx::GetCurrentPackageFullName(
            &mut len,
            std::ptr::null_mut(),
        )
    };
    if env::args().len() == 1 {
        log(&format!(
            "package_status={identity} sqlite={}",
            rusqlite::version()
        ));
    }
    match env::args().nth(1).as_deref() {
        Some("--init") => return setup(),
        Some("--clean") => return clean(),
        Some("--verify") => {
            println!("verified {}", verify()?);
            return Ok(());
        }
        Some("--batch") => {
            for i in 0..50 {
                record(["button", "fixture.png", "fixture.bin", "unicode.txt"][i % 4])?;
            }
            println!("verified {}", verify()?);
            return Ok(());
        }
        Some(s) if s.starts_with("chrome-extension://") => return host(s),
        Some("--narrow") | Some("--zoom") | None => {}
        Some(_) => return Err("unexpected argument".into()),
    }
    if !root().is_dir() {
        return Err("initialize disposable proof first".into());
    }
    env::set_var("WEBVIEW2_USER_DATA_FOLDER", root().join("webview"));
    env::set_var(
        "WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS",
        r#"--host-resolver-rules="MAP * ~NOTFOUND, EXCLUDE tauri.localhost, EXCLUDE ipc.localhost" --proxy-server=http://127.0.0.1:1 --proxy-bypass-list="tauri.localhost;ipc.localhost""#,
    );
    tauri::Builder::default()
        .manage(start)
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .setup(|app| {
            let main = tauri::WebviewWindowBuilder::from_config(app, &app.config().app.windows[0])?
                .data_directory(root().join("webview"))
                .build()?;
            match env::args().nth(1).as_deref() {
                Some("--narrow") => main.set_size(tauri::LogicalSize::new(320.0, 480.0))?,
                Some("--zoom") => main.set_zoom(1.5)?,
                _ => {}
            }
            let menu = MenuBuilder::new(app)
                .text("capture", "Capture")
                .text("quit", "Quit Recall probe")
                .build()?;
            TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .tooltip("Recall RCL0")
                .menu(&menu)
                .on_menu_event(|app, e| match e.id().as_ref() {
                    "capture" => background(app, "tray"),
                    "quit" => app.exit(0),
                    _ => {}
                })
                .build(app)?;
            log("tray registered");
            app.global_shortcut()
                .on_shortcut("Ctrl+Alt+Shift+F9", |app, _, event| {
                    if event.state == ShortcutState::Pressed {
                        background(app, "shortcut")
                    }
                })?;
            log("shortcut registered");
            Ok(())
        })
        .on_window_event(|window, e| match e {
            WindowEvent::Destroyed => log("destroyed"),
            WindowEvent::DragDrop(DragDropEvent::Drop { paths, .. }) => {
                for p in paths {
                    let result = (|| -> Result<()> {
                        if p.parent() != Some(root().as_path()) || p.is_symlink() {
                            return Err("outside".into());
                        }
                        let source = p.file_name().and_then(|s| s.to_str()).ok_or("file")?;
                        let expected = sample(source)?;
                        if fs::metadata(p)?.len() != expected.len() as u64 {
                            return Err("size".into());
                        }
                        let bytes = fs::read(p)?;
                        if bytes != expected {
                            return Err("fixture".into());
                        }
                        save(source, &bytes, false)?;
                        log(&format!("drop {source} Saved"));
                        Ok(())
                    })();
                    if let Some(w) = window.app_handle().get_webview_window("main") {
                        let _ = w.eval(if result.is_ok() {
                            "feedback('Saved')"
                        } else {
                            "feedback('Unsupported file')"
                        });
                    }
                }
            }
            _ => {}
        })
        .invoke_handler(tauri::generate_handler![ready, capture, observed])
        .build(tauri::generate_context!())?
        .run(|_, e| {
            if let RunEvent::ExitRequested {
                code: None, api, ..
            } = e
            {
                api.prevent_exit()
            }
        });
    Ok(())
}
