// Synthetic shell only. No caller-supplied content, destinations or filenames.
use std::{env, fs, io::Write, path::PathBuf, time::Instant};
use tauri::Manager;
const NOTE: &[u8] = b"synthetic-01";
#[tauri::command]
fn capture() -> Result<String, String> {
    let dir = PathBuf::from(env::var_os("RECALL_FIXTURE").expect("disposable directory required"));
    assert!(dir.is_absolute() && dir.is_dir() && !dir.is_symlink());
    let path = dir.join("fixed-01");
    if !path.exists() {
        let tmp = dir.join("pending");
        let mut f = fs::File::create_new(&tmp).map_err(|e| e.to_string())?;
        f.write_all(NOTE)
            .and_then(|_| f.sync_all())
            .and_then(|_| fs::rename(tmp, &path))
            .map_err(|e| e.to_string())?;
        return Ok("Saved".into());
    }
    if path.is_symlink() || fs::read(path).map_err(|e| e.to_string())? != NOTE {
        return Err("Unexpected fixture".into());
    }
    Ok("Reopened".into())
}
#[tauri::command]
fn ready(app: tauri::AppHandle, start: tauri::State<'_, Instant>) -> String {
    println!("ready_ms={}", start.elapsed().as_millis());
    let mode = env::var("RECALL_TEST").unwrap_or_default();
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
        .run(tauri::generate_context!())
        .expect("shell");
}
