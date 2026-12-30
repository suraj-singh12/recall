// Windows adaptation of PR #3. No clipboard, network or arbitrary drop content.
mod native;
mod store;
use std::{env, fs, io::Write, sync::Mutex, time::Instant};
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
fn ready(start: tauri::State<'_, Mutex<Instant>>) -> std::result::Result<usize, String> {
    log(&format!(
        "ready_ms={}",
        start.lock().unwrap().elapsed().as_millis()
    ));
    verify().map_err(|_| "Unable to verify saved items".into())
}
#[tauri::command]
fn observed(value: String) {
    log(&value)
}
fn background(app: &tauri::AppHandle, source: &str) {
    log(&format!(
        "{source} windows={}",
        app.webview_windows().len() + usize::from(native::live())
    ));
    if record(source).is_err() {
        log("save failed")
    }
}
#[tauri::command]
fn cancel(window: tauri::WebviewWindow) -> std::result::Result<(), String> {
    log("cancel");
    window.close().map_err(|_| "Could not close".into())
}

// The resident tray requires no hidden window or running WebView.
// UI creation runs on the event loop, serializing repeated requests.
fn open_today(app: &tauri::AppHandle, reopen: bool) -> Result<()> {
    if native::selected() {
        return native::show(if reopen {
            Instant::now()
        } else {
            *app.state::<Mutex<Instant>>().lock().unwrap()
        });
    }
    if let Some(window) = app.get_webview_window("main") {
        window.set_focus()?;
        log("focused existing view");
        return Ok(());
    }
    if reopen {
        *app.state::<Mutex<Instant>>().lock().unwrap() = Instant::now();
    }
    let main = tauri::WebviewWindowBuilder::from_config(app, &app.config().app.windows[0])?
        .data_directory(root().join("webview"))
        .build()?;
    match env::args().nth(1).as_deref() {
        Some("--narrow") => main.set_size(tauri::LogicalSize::new(320.0, 480.0))?,
        Some("--zoom") => main.set_zoom(1.5)?,
        _ => {}
    }
    log(&format!(
        "open windows={}",
        app.webview_windows().len() + usize::from(native::live())
    ));
    Ok(())
}
fn request_today(app: &tauri::AppHandle) {
    let handle = app.clone();
    if app
        .run_on_main_thread(move || {
            if open_today(&handle, true).is_err() {
                log("open failed")
            }
        })
        .is_err()
    {
        log("schedule failed")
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
    if env::args().len() == 1 || native::selected() {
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
        Some("--native-list") => {
            println!("{}", today()?);
            return Ok(());
        }
        Some(_) if native::selected() => {}
        Some("--batch") => {
            for i in 0..50 {
                record(["button", "fixture.png", "fixture.bin", "unicode.txt"][i % 4])?;
            }
            println!("verified {}", verify()?);
            return Ok(());
        }
        Some(s) if s.starts_with("chrome-extension://") => return host(s),
        Some("--narrow") | Some("--zoom") | Some("--resident") | None => {}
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
        .manage(Mutex::new(start))
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .setup(|app| {
            if !matches!(
                env::args().nth(1).as_deref(),
                Some("--resident" | "--native-resident")
            ) {
                open_today(app.handle(), false)?;
            } else {
                log("resident windows=0");
            }
            let menu = MenuBuilder::new(app)
                .text("capture", "Capture")
                .text("today", "Today")
                .text("quit", "Quit Recall probe")
                .build()?;
            TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .tooltip("Recall RCL0")
                .menu(&menu)
                .on_menu_event(|app, e| match e.id().as_ref() {
                    "capture" => background(app, "tray"),
                    "today" => request_today(app),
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
            app.global_shortcut()
                .on_shortcut("Ctrl+Alt+Shift+F10", |app, _, event| {
                    if event.state == ShortcutState::Pressed {
                        request_today(app)
                    }
                })?;
            log("shortcut registered");
            Ok(())
        })
        .on_window_event(|window, e| match e {
            WindowEvent::Destroyed => {
                log("destroyed");
                let app = window.app_handle().clone();
                let handle = app.clone();
                let _ = app.run_on_main_thread(move || {
                    log(&format!(
                        "resident windows={}",
                        handle.webview_windows().len()
                    ))
                });
            }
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
        .invoke_handler(tauri::generate_handler![ready, capture, observed, cancel])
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
