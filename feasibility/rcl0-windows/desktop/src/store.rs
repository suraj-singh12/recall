use aes_gcm::{
    aead::{Aead, AeadCore, OsRng, Payload},
    Aes256Gcm, KeyInit, Nonce,
};
use rusqlite::{params, Connection, OptionalExtension};
use std::{
    fs,
    io::{Read, Write},
    path::PathBuf,
};
use windows_sys::Win32::Security::Credentials::*;

pub type Result<T> = std::result::Result<T, Box<dyn std::error::Error>>;
pub fn root() -> PathBuf {
    std::env::current_exe()
        .unwrap()
        .parent()
        .unwrap()
        .join("fixture")
}
fn target() -> Result<Vec<u16>> {
    let id = fs::read_to_string(root().join("id"))?;
    if id.len() != 32 || !id.bytes().all(|b| b.is_ascii_hexdigit()) {
        return Err("invalid fixture".into());
    }
    Ok(format!("Recall-RCL0-{id}\0").encode_utf16().collect())
}
fn key() -> Result<Vec<u8>> {
    let mut p = std::ptr::null_mut();
    // CredRead owns this allocation until CredFree. Copy only a 256-bit fixture key.
    unsafe {
        if CredReadW(target()?.as_ptr(), CRED_TYPE_GENERIC, 0, &mut p) == 0 {
            return Err(std::io::Error::last_os_error().into());
        }
        let bytes = if (*p).CredentialBlobSize == 32 {
            std::slice::from_raw_parts((*p).CredentialBlob, 32).to_vec()
        } else {
            vec![]
        };
        CredFree(p.cast());
        if bytes.len() != 32 {
            return Err("wrong key size".into());
        }
        Ok(bytes)
    }
}
pub fn setup() -> Result<()> {
    fs::create_dir(root())?;
    let random = Aes256Gcm::generate_key(OsRng);
    fs::write(
        root().join("id"),
        format!("{:032x}", u128::from_le_bytes(random[..16].try_into()?)),
    )?;
    let mut t = target()?;
    let mut k = Aes256Gcm::generate_key(OsRng);
    let c = CREDENTIALW {
        Type: CRED_TYPE_GENERIC,
        TargetName: t.as_mut_ptr(),
        CredentialBlobSize: 32,
        CredentialBlob: k.as_mut_ptr(),
        Persist: CRED_PERSIST_LOCAL_MACHINE,
        ..Default::default()
    };
    // Random per-installation target, never enumerate credentials.
    if unsafe { CredWriteW(&c, 0) } == 0 {
        return Err(std::io::Error::last_os_error().into());
    }
    if k.as_slice() != key()? {
        return Err("credential mismatch".into());
    }
    Ok(())
}
pub fn clean() -> Result<()> {
    let t = target()?;
    if unsafe { CredDeleteW(t.as_ptr(), CRED_TYPE_GENERIC, 0) } == 0 {
        return Err(std::io::Error::last_os_error().into());
    }
    if key().is_ok() || std::io::Error::last_os_error().raw_os_error() != Some(1168) {
        return Err("verify deletion".into());
    }
    Ok(())
}
pub fn db() -> Result<Connection> {
    let db = Connection::open(root().join("events.db"))?;
    db.execute_batch("PRAGMA synchronous=FULL;CREATE TABLE IF NOT EXISTS events(id TEXT PRIMARY KEY,route TEXT NOT NULL,box BLOB NOT NULL,pending INTEGER NOT NULL)")?;
    Ok(db)
}
pub fn save(source: &str, data: &[u8], fixed: bool) -> Result<String> {
    save_intent(source, data, None, fixed)
}
fn valid_id(id: &str) -> bool {
    id.len() == 32 && id.bytes().all(|v| v.is_ascii_hexdigit())
}
pub fn save_intent(
    source: &str,
    data: &[u8],
    intent: Option<(&str, &str)>,
    fixed: bool,
) -> Result<String> {
    let mut db = db()?;
    let tx = db.transaction_with_behavior(rusqlite::TransactionBehavior::Immediate)?;
    let id = if let Some((id, _)) = intent {
        if !valid_id(id) {
            return Err("id".into());
        }
        id.to_owned()
    } else if fixed {
        "synthetic-01".to_owned()
    } else {
        tx.query_row("SELECT lower(hex(randomblob(16)))", [], |r| r.get(0))?
    };
    let route = if let Some((_, target)) = intent {
        let day: String = tx.query_row("SELECT date('now','localtime')", [], |r| r.get(0))?;
        let group = if target == "new" {
            id.as_str()
        } else {
            if !valid_id(target) || target == id {
                return Err("target".into());
            }
            let (route, b): (String, Vec<u8>) =
                tx.query_row("SELECT route,box FROM events WHERE id=?", [target], |r| {
                    Ok((r.get(0)?, r.get(1)?))
                })?;
            open(&Aes256Gcm::new_from_slice(&key()?).unwrap(), &route, &b)?;
            let meta: serde_json::Value = serde_json::from_str(&route)?;
            if meta != serde_json::json!([2, target, "fixture", "native", meta[4], target, day]) {
                return Err("not a current root".into());
            }
            target
        };
        serde_json::json!([2, id, "fixture", "native", source, group, day]).to_string()
    } else {
        serde_json::json!([1, id, "fixture", "native", source]).to_string()
    };
    let cipher = Aes256Gcm::new_from_slice(&key()?).unwrap();
    let prior: Option<(String, Vec<u8>)> = tx
        .query_row("SELECT route,box FROM events WHERE id=?", [&id], |r| {
            Ok((r.get(0)?, r.get(1)?))
        })
        .optional()?;
    if let Some((old, b)) = prior {
        if old != route || open(&cipher, &route, &b)? != data {
            return Err("conflict".into());
        }
        return Ok("Reopened".into());
    }
    let nonce = Aes256Gcm::generate_nonce(OsRng);
    let mut b = nonce.to_vec();
    b.extend(
        cipher
            .encrypt(
                &nonce,
                Payload {
                    msg: data,
                    aad: route.as_bytes(),
                },
            )
            .map_err(|_| "seal")?,
    );
    tx.execute("INSERT INTO events VALUES(?,?,?,1)", params![id, route, b])?;
    tx.commit()?;
    Ok("Saved".into())
}
fn open(cipher: &Aes256Gcm, route: &str, b: &[u8]) -> Result<Vec<u8>> {
    if b.len() < 28 {
        return Err("short".into());
    }
    cipher
        .decrypt(
            Nonce::from_slice(&b[..12]),
            Payload {
                msg: &b[12..],
                aad: route.as_bytes(),
            },
        )
        .map_err(|_| "authentication".into())
}
pub fn verify() -> Result<usize> {
    let cipher = Aes256Gcm::new_from_slice(&key()?).unwrap();
    let db = db()?;
    let mut stmt = db.prepare("SELECT id,route,box FROM events")?;
    let mut rows = stmt.query([])?;
    let mut count = 0;
    while let Some(r) = rows.next()? {
        let route: String = r.get(1)?;
        let meta: serde_json::Value = serde_json::from_str(&route)?;
        let source = meta[4].as_str().ok_or("source")?;
        let id: String = r.get(0)?;
        if meta[0] == 2 {
            let group = meta[5].as_str().ok_or("group")?;
            if !valid_id(group)
                || !valid_id(&id)
                || meta != serde_json::json!([2, id, "fixture", "native", source, group, meta[6]])
            {
                return Err("route".into());
            }
            let parent: String =
                db.query_row("SELECT route FROM events WHERE id=?", [group], |row| {
                    row.get(0)
                })?;
            let root: serde_json::Value = serde_json::from_str(&parent)?;
            if root != serde_json::json!([2, group, "fixture", "native", root[4], group, meta[6]]) {
                return Err("wrong parent".into());
            }
        } else if meta != serde_json::json!([1, id, "fixture", "native", source]) {
            return Err("identity".into());
        }
        let mut b: Vec<u8> = r.get(2)?;
        let data = open(&cipher, &route, &b)?;
        if data != sample(source)? {
            return Err("fidelity".into());
        }
        assert!(open(&cipher, &(route + "x"), &b).is_err());
        b[12] ^= 1;
        assert!(open(&cipher, &meta.to_string(), &b).is_err());
        println!("{source} {} bytes", data.len());
        count += 1;
    }
    Ok(count)
}
pub fn sample(source: &str) -> Result<Vec<u8>> {
    Ok(match source {
        "tray" | "shortcut" | "edge" => b"synthetic-01".to_vec(),
        "button" | "unicode.txt" => "नमस्ते · café · 東京 🌱".as_bytes().to_vec(),
        "fixture.png" => include_bytes!("../icons/icon.png").to_vec(),
        "fixture.bin" => (0..=255).collect(),
        _ => return Err("unknown fixture".into()),
    })
}
pub fn host(origin: &str) -> Result<()> {
    if !origin.starts_with("chrome-extension://")
        || origin != fs::read_to_string(root().join("origin"))?
    {
        return Err("origin".into());
    }
    let mut input = std::io::stdin().lock();
    let mut prefix = [0; 4];
    input.read_exact(&mut prefix)?;
    let n = u32::from_le_bytes(prefix);
    if n > 65536 {
        return Err("limit".into());
    }
    let mut body = vec![0; n as usize];
    input.read_exact(&mut body)?;
    let mut e: serde_json::Value = serde_json::from_slice(&body)?;
    if e != serde_json::json!({"id":"synthetic-01","account":"fixture","destination":"native"}) {
        return Err("route".into());
    }
    if save("edge", &sample("edge")?, true)? == "Saved" {
        return Ok(());
    } // lose first ACK
    e["committed"] = true.into();
    let bytes = e.to_string();
    let mut out = std::io::stdout().lock();
    out.write_all(&(bytes.len() as u32).to_le_bytes())?;
    out.write_all(bytes.as_bytes())?;
    Ok(())
}

// Native groups are deliberately limited to this synthetic account and local day.
pub fn today() -> Result<String> {
    let count = verify()?;
    let db = db()?;
    let mut stmt = db.prepare(
        "SELECT json_extract(route,'$[5]'),count(*) FROM events
    WHERE json_extract(route,'$[0]')=2 AND json_extract(route,'$[6]')=date('now','localtime')
    GROUP BY json_extract(route,'$[5]') ORDER BY min(rowid)",
    )?;
    let groups = stmt
        .query_map([], |r| {
            Ok(format!(
                "{}:{}",
                r.get::<_, String>(0)?,
                r.get::<_, usize>(1)?
            ))
        })?
        .collect::<rusqlite::Result<Vec<_>>>()?;
    Ok(format!("{} {}", count, groups.join(" ")))
}
