//! Optional native window. Rust keeps the tray, shortcuts and only writer.
use crate::{log, store::*};
use std::{
    env, fs,
    io::{BufRead, BufReader, Write},
    process::{Command, Stdio},
    sync::atomic::{AtomicBool, Ordering},
    time::Instant,
};

static LIVE: AtomicBool = AtomicBool::new(false);
pub fn live() -> bool {
    LIVE.load(Ordering::Acquire)
}
pub fn selected() -> bool {
    matches!(
        env::args().nth(1).as_deref(),
        Some("--native" | "--native-resident" | "--native-narrow" | "--native-large")
    )
}

fn handle(line: &str) -> Result<String> {
    let parts = line.split_whitespace().collect::<Vec<_>>();
    match parts.as_slice() {
        ["list"] => today(),
        ["save", id, group, source] => {
            let start = Instant::now();
            if !matches!(
                *source,
                "button" | "fixture.png" | "fixture.bin" | "unicode.txt"
            ) {
                return Err("source".into());
            }
            let mut bytes = sample(source)?;
            if *source != "button" {
                let file = root().join(source);
                if file.is_symlink() || fs::metadata(&file)?.len() != bytes.len() as u64 {
                    return Err("file".into());
                }
                let actual = fs::read(file)?;
                if actual != bytes {
                    return Err("content".into());
                }
                bytes = actual;
            }
            let result = save_intent(source, &bytes, Some((id, group)), false)?;
            let intent = if *group == "new" { "new" } else { "append" };
            log(&format!(
                "native {intent} {source} {result} {}us",
                start.elapsed().as_micros()
            ));
            Ok(result)
        }
        ["cancel"] => {
            log("native cancel");
            Ok("ok".into())
        }
        _ => Err("unknown request".into()),
    }
}
pub fn show(start: Instant) -> Result<()> {
    if LIVE.swap(true, Ordering::AcqRel) {
        log("native existing view");
        return Ok(());
    }
    let path = root().parent().unwrap().join("RecallCapture.exe");
    let mut child = match Command::new(path)
        .arg(std::process::id().to_string())
        .arg(env::args().nth(1).unwrap())
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .spawn()
    {
        Ok(child) => child,
        Err(e) => {
            LIVE.store(false, Ordering::Release);
            return Err(e.into());
        }
    };
    log("native open windows=1");
    std::thread::spawn(move || {
        let mut output = child.stdin.take().unwrap();
        for line in BufReader::new(child.stdout.take().unwrap())
            .lines()
            .map_while(std::result::Result::ok)
        {
            if line == "ready" {
                log(&format!("native ready_ms={}", start.elapsed().as_millis()));
                continue;
            }
            let answer = handle(&line).unwrap_or_else(|_| "error".into());
            if writeln!(output, "{answer}").is_err() {
                break;
            }
        }
        drop(output);
        let success = child.wait().is_ok_and(|s| s.success());
        LIVE.store(false, Ordering::Release);
        log(if success {
            "native destroyed windows=0"
        } else {
            "native abnormal exit"
        });
    });
    Ok(())
}
