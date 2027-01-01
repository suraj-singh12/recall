use super::*;
use openssl::{
    hash::MessageDigest,
    pkcs5::pbkdf2_hmac,
    rand::rand_bytes,
    sha::sha256,
    symm::{decrypt_aead, encrypt_aead, Cipher},
};
use std::collections::HashMap;
use uuid::Uuid;
use zeroize::Zeroizing;

const AAD: &[u8] = b"Recall.local.v1";
const STALE: &str = "Library changed or locked. Reopen before continuing.";
type Result<T> = std::result::Result<T, &'static str>;
type Key = Zeroizing<[u8; 32]>;

#[derive(Deserialize, Serialize, PartialEq, Clone)]
#[serde(deny_unknown_fields)]
pub struct Event {
    id: String,
    account: String,
    device: String,
    target: Option<String>,
    at: String,
    day: String,
    time: String,
    name: String,
    mime: String,
    source: String,
    kind: String,
    hash: String,
    data: String,
}
#[derive(Deserialize, Serialize, Clone)]
#[serde(deny_unknown_fields)]
struct Library {
    account: String,
    device: String,
    events: Vec<Event>,
}

fn digest(bytes: &[u8]) -> String {
    sha256(bytes).iter().map(|b| format!("{b:02x}")).collect()
}

impl Library {
    fn validate(&self) -> Result<()> {
        let mut ids = HashMap::new();
        for e in &self.events {
            let data = STANDARD.decode(&e.data).map_err(|_| INVALID)?;
            let local = format!("{}T{}:00Z", e.day, e.time);
            let valid_date = |s: &str| {
                time::OffsetDateTime::parse(s, &time::format_description::well_known::Rfc3339)
                    .is_ok()
            };
            if e.account != self.account
                || e.id.is_empty()
                || ids.contains_key(&e.id)
                || !matches!(
                    e.kind.as_str(),
                    "Note" | "Link" | "File" | "Voice" | "Photo"
                )
                || e.day.len() != 10
                || e.time.len() != 5
                || !valid_date(&local)
                || !valid_date(&e.at)
                || !(1..=8 * 1024 * 1024).contains(&data.len())
                || digest(&data) != e.hash
            {
                return Err(INVALID);
            }
            if let Some(root) = &e.target {
                if ids.get(root) != Some(&Some(&e.day)) {
                    return Err(INVALID);
                }
            }
            ids.insert(&e.id, e.target.is_none().then_some(&e.day));
        }
        Ok(())
    }
    fn append(&mut self, batch: Vec<Event>) -> Result<bool> {
        if batch.is_empty() {
            return Err(INVALID);
        }
        let initial = self.events.len();
        for event in batch {
            if event.device != self.device {
                return Err(INVALID);
            }
            if let Some(prior) = self.events.iter().find(|p| p.id == event.id) {
                if prior != &event {
                    return Err("Conflicting retry.");
                }
            } else {
                self.events.push(event)
            }
        }
        self.validate()?;
        Ok(initial != self.events.len())
    }
    fn delete(&mut self, root: &str) -> Result<()> {
        if !self
            .events
            .iter()
            .any(|e| e.id == root && e.target.is_none())
        {
            return Err(INVALID);
        }
        self.events
            .retain(|e| e.id != root && e.target.as_deref() != Some(root));
        Ok(())
    }
}

fn derive(password: String, salt: &[u8]) -> Result<Key> {
    let password = Zeroizing::new(password);
    let mut key = Zeroizing::new([0; 32]);
    pbkdf2_hmac(
        password.as_bytes(),
        salt,
        600000,
        MessageDigest::sha256(),
        &mut *key,
    )
    .map_err(|_| FAILURE)?;
    Ok(key)
}

pub struct Session {
    key: Key,
    saved: Envelope,
    library: Library,
}
impl Session {
    fn open(saved: Envelope, password: String) -> Result<Self> {
        saved.validate()?;
        let decode = |s: &str| STANDARD.decode(s).map_err(|_| INVALID);
        let key = derive(password, &decode(&saved.salt)?)?;
        let cipher = decode(&saved.cipher)?;
        let (data, tag) = cipher.split_at(cipher.len() - 16);
        let bytes = Zeroizing::new(
            decrypt_aead(
                Cipher::aes_256_gcm(),
                &*key,
                Some(&decode(&saved.iv)?),
                AAD,
                data,
                tag,
            )
            .map_err(|_| "Wrong passphrase or damaged backup. Nothing changed.")?,
        );
        let library: Library = serde_json::from_slice(&bytes).map_err(|_| INVALID)?;
        library.validate()?;
        Ok(Self {
            key,
            saved,
            library,
        })
    }
    fn save(&mut self, dir: &Path, expected: Option<Envelope>, library: Library) -> Result<()> {
        let bytes = Zeroizing::new(serde_json::to_vec(&library).map_err(|_| INVALID)?);
        if bytes.len() > 32 * 1024 * 1024 {
            return Err("Library full. Export a backup.");
        }
        let mut iv = [0; 12];
        rand_bytes(&mut iv).map_err(|_| FAILURE)?;
        let mut tag = [0; 16];
        let mut cipher = encrypt_aead(
            Cipher::aes_256_gcm(),
            &*self.key,
            Some(&iv),
            AAD,
            &bytes,
            &mut tag,
        )
        .map_err(|_| FAILURE)?;
        cipher.extend_from_slice(&tag);
        let next = Envelope {
            version: 1,
            salt: self.saved.salt.clone(),
            iv: STANDARD.encode(iv),
            cipher: STANDARD.encode(cipher),
        };
        transact(dir, expected, Some(next.clone()))?;
        self.saved = next;
        self.library = library;
        Ok(())
    }
    fn revision(&self) -> String {
        digest(self.saved.cipher.as_bytes())
    }
    fn snapshot(&self) -> serde_json::Value {
        serde_json::json!({"revision":self.revision(),"library":self.library})
    }
}

#[derive(Deserialize)]
#[serde(tag = "op", rename_all = "camelCase")]
pub enum Action {
    Exists,
    Create {
        password: String,
    },
    Unlock {
        password: String,
    },
    Lock,
    Current {
        revision: String,
    },
    Commit {
        revision: String,
        events: Vec<Event>,
    },
    DeleteMemory {
        revision: String,
        root: String,
    },
    Restore {
        revision: Option<String>,
        backup: Envelope,
        password: String,
    },
    ExportBackup {
        revision: String,
    },
    ExportOriginal {
        revision: String,
        id: String,
    },
}

pub fn execute(
    dir: &Path,
    state: &mut Option<Session>,
    action: Action,
) -> Result<serde_json::Value> {
    use Action::*;
    if matches!(action, Lock) {
        *state = None;
        return Ok(serde_json::Value::Null);
    }
    let disk = transact(dir, None, None)?;
    if state
        .as_ref()
        .is_some_and(|s| Some(&s.saved) != disk.as_ref())
    {
        *state = None
    }
    let uuid = || Uuid::new_v4().to_string();
    match action {
        Exists => return Ok(disk.is_some().into()),
        Current { revision } => {
            return Ok(state
                .as_ref()
                .is_some_and(|s| s.revision() == revision)
                .into())
        }
        Unlock { password } => {
            *state = None;
            *state = Some(Session::open(disk.ok_or(STALE)?, password)?)
        }
        Create { password } => {
            if disk.is_some() || password.encode_utf16().count() < 12 {
                return Err(INVALID);
            }
            let mut salt = [0; 16];
            rand_bytes(&mut salt).map_err(|_| FAILURE)?;
            let library = Library {
                account: uuid(),
                device: uuid(),
                events: vec![],
            };
            let mut session = Session {
                key: derive(password, &salt)?,
                library: library.clone(),
                saved: Envelope {
                    version: 1,
                    salt: STANDARD.encode(salt),
                    iv: String::new(),
                    cipher: String::new(),
                },
            };
            session.save(dir, None, library)?;
            *state = Some(session)
        }
        Restore {
            revision,
            backup,
            password,
        } => {
            let device = match (disk.as_ref(), state.as_ref(), revision) {
                (None, None, None) => uuid(),
                (Some(_), Some(s), Some(r)) if s.revision() == r && s.library.events.is_empty() => {
                    s.library.device.clone()
                }
                _ => return Err("Restore requires an empty unlocked library or a fresh device."),
            };
            let mut session = Session::open(backup, password)?;
            let mut library = session.library.clone();
            library.device = device;
            session.save(dir, disk, library)?;
            *state = Some(session)
        }
        other => {
            let session = state.as_mut().ok_or(STALE)?;
            let mut library = session.library.clone();
            let current = session.revision();
            match other {
                Commit { revision, events } => {
                    if !library.append(events)? {
                        return Ok(session.snapshot());
                    }
                    if revision != current {
                        return Err(STALE);
                    }
                }
                DeleteMemory { revision, root } if revision == current => library.delete(&root)?,
                ExportBackup { revision } if revision == current => {
                    return export(
                        dir,
                        &session.saved,
                        "Recall.recall",
                        serde_json::to_vec(&session.saved).map_err(|_| INVALID)?,
                    )
                }
                ExportOriginal { revision, id } if revision == current => {
                    let e = library.events.iter().find(|e| e.id == id).ok_or(INVALID)?;
                    return export(
                        dir,
                        &session.saved,
                        &e.name,
                        STANDARD.decode(&e.data).map_err(|_| INVALID)?,
                    );
                }
                _ => return Err(STALE),
            }
            session.save(dir, disk, library)?;
        }
    }
    Ok(state.as_ref().ok_or(STALE)?.snapshot())
}

fn export(dir: &Path, saved: &Envelope, name: &str, bytes: Vec<u8>) -> Result<serde_json::Value> {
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

fn write_export(
    dir: &Path,
    saved: &Envelope,
    path: Option<std::path::PathBuf>,
    bytes: &[u8],
) -> Result<serde_json::Value> {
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
        return Err(STALE);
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
    tmp.write_all(&bytes).map_err(|_| FAILURE)?;
    tmp.as_file().sync_all().map_err(|_| FAILURE)?;
    tmp.persist_noclobber(&dest)
        .map_err(|_| "Cannot save here. Choose a new filename.")?;
    File::open(parent)
        .and_then(|d| d.sync_all())
        .map_err(|_| FAILURE)?;
    Ok("saved".into())
}

#[cfg(test)]
mod tests {
    use super::*;
    use Action::*;
    #[test]
    fn shared_contract() {
        let tmp = tempfile::tempdir().unwrap();
        let dir = tmp.path().join("vault");
        let password = || "synthetic fixture".to_owned();
        let mut state = None;
        let mut run = |action| execute(&dir, &mut state, action);
        let first = run(Create {
            password: password(),
        })
        .unwrap();
        let initial = first["revision"].as_str().unwrap().to_string();
        let mut batch: Vec<Event> = serde_json::from_str(include_str!("../batch.json")).unwrap();
        for e in &mut batch {
            e.account = first["library"]["account"].as_str().unwrap().to_string();
            e.device = first["library"]["device"].as_str().unwrap().to_string();
        }
        let commit = |events| Commit {
            revision: initial.clone(),
            events,
        };
        let saved = run(commit(batch.clone())).unwrap();
        let rev = saved["revision"].as_str().unwrap().to_owned();
        assert_eq!(saved, run(commit(batch.clone())).unwrap());
        let backup = transact(&dir, None, None).unwrap().unwrap();
        assert_eq!(
            write_export(&dir, &backup, None, b"abc").unwrap(),
            "cancelled"
        );
        let original = tmp.path().join("original");
        assert_eq!(
            write_export(&dir, &backup, Some(original.clone()), b"abc").unwrap(),
            "saved"
        );
        assert!(write_export(&dir, &backup, Some(original.clone()), b"def").is_err());
        assert_eq!(fs::read(original).unwrap(), b"abc");
        assert!(run(ExportBackup {
            revision: initial.clone()
        })
        .is_err());
        let restore = |revision| Restore {
            revision,
            backup: backup.clone(),
            password: password(),
        };
        assert!(run(restore(Some(rev.clone()))).is_err());
        batch[0].name = "collision".into();
        assert!(run(commit(batch.clone())).is_err());
        batch[0].id = "new".into();
        assert!(run(commit(batch.clone())).is_err());
        batch[0].hash.clear();
        assert!(run(Commit {
            revision: rev.clone(),
            events: batch
        })
        .is_err());
        assert_eq!(transact(&dir, None, None).unwrap(), Some(backup.clone()));
        run(Lock).unwrap();
        assert_eq!(
            run(Current {
                revision: rev.clone()
            })
            .unwrap(),
            false
        );
        assert!(run(Unlock {
            password: "invalid".into()
        })
        .is_err());
        assert_eq!(
            run(Unlock {
                password: password()
            })
            .unwrap(),
            saved
        );
        assert!(run(DeleteMemory {
            revision: rev.clone(),
            root: "child".into()
        })
        .is_err());
        let deleted = run(DeleteMemory {
            revision: rev,
            root: "root".into(),
        })
        .unwrap();
        assert_eq!(deleted["library"]["events"], serde_json::json!([]));
        assert!(write_export(&dir, &backup, Some(tmp.path().join("stale")), b"abc").is_err());
        let restored = run(restore(Some(deleted["revision"].as_str().unwrap().into()))).unwrap();
        assert_eq!(restored["library"], saved["library"]);
        assert_ne!(restored["revision"], saved["revision"]);
        let copy = execute(&tmp.path().join("fresh"), &mut None, restore(None)).unwrap();
        assert_eq!(copy["library"]["events"], saved["library"]["events"]);
        assert_ne!(copy["library"]["device"], saved["library"]["device"]);
    }
}
