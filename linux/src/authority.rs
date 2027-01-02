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
pub(super) const STALE: &str = "Library changed or locked. Reopen before continuing.";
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
pub(super) struct Library {
    account: String,
    device: String,
    events: Vec<Event>,
}

pub(super) fn digest(bytes: &[u8]) -> String {
    use std::fmt::Write;
    let mut hex = String::with_capacity(64);
    for byte in sha256(bytes) {
        write!(hex, "{byte:02x}").unwrap();
    }
    hex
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

// Keep the key and authenticated envelope identity between commands. The
// renderer owns the view. Rust needs plaintext only during a transaction.
pub struct Session {
    key: Key,
    salt: String,
    iv: String,
    revision: String,
    empty_device: Option<String>,
}
impl Session {
    fn open(saved: Envelope, password: String) -> Result<(Self, Library)> {
        saved.validate()?;
        let salt = STANDARD.decode(&saved.salt).map_err(|_| INVALID)?;
        let mut session = Self {
            key: derive(password, &salt)?,
            salt: saved.salt.clone(),
            iv: saved.iv.clone(),
            revision: digest(saved.cipher.as_bytes()),
            empty_device: None,
        };
        let library = session.read(&saved)?;
        library.validate()?;
        session.empty_device = library.events.is_empty().then(|| library.device.clone());
        Ok((session, library))
    }

    fn matches(&self, saved: &Envelope) -> bool {
        saved.version == 1
            && self.salt == saved.salt
            && self.iv == saved.iv
            && self.revision == digest(saved.cipher.as_bytes())
    }

    // The envelope has passed validate() and either matches the previously
    // verified revision or is about to undergo full library validation in open().
    fn read(&self, saved: &Envelope) -> Result<Library> {
        let decode = |s: &str| STANDARD.decode(s).map_err(|_| INVALID);
        let cipher = decode(&saved.cipher)?;
        let (data, tag) = cipher.split_at(cipher.len() - 16);
        let bytes = Zeroizing::new(
            decrypt_aead(
                Cipher::aes_256_gcm(),
                &*self.key,
                Some(&decode(&saved.iv)?),
                AAD,
                data,
                tag,
            )
            .map_err(|_| "Wrong passphrase or damaged backup. Nothing changed.")?,
        );
        serde_json::from_slice(&bytes).map_err(|_| INVALID)
    }
    fn persist(&mut self, dir: &Path, expected: Option<Envelope>, library: &Library) -> Result<()> {
        let bytes = Zeroizing::new(serde_json::to_vec(library).map_err(|_| INVALID)?);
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
        drop(bytes);
        cipher.extend_from_slice(&tag);
        let next = Envelope {
            version: 1,
            salt: self.salt.clone(),
            iv: STANDARD.encode(iv),
            cipher: STANDARD.encode(&cipher),
        };
        drop(cipher);
        let saved = transact(dir, expected, Some(next))?.ok_or(FAILURE)?;
        self.iv = saved.iv;
        self.revision = digest(saved.cipher.as_bytes());
        self.empty_device = library.events.is_empty().then(|| library.device.clone());
        Ok(())
    }
    fn snapshot(&self, library: Library) -> Reply {
        Reply::Snapshot {
            revision: self.revision.clone(),
            library,
        }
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
        #[serde(default)]
        delta: bool,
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

// Serialize directly from the committed library. Building a second JSON tree
// for the renderer duplicates every event and its base64 original.
#[derive(Serialize)]
#[serde(untagged)]
pub(super) enum Reply {
    Snapshot {
        revision: String,
        library: Library,
    },
    Appended {
        revision: String,
        appended: Vec<Event>,
    },
    Flag(bool),
    Other(serde_json::Value),
}

pub fn execute(dir: &Path, state: &mut Option<Session>, action: Action) -> Result<Reply> {
    use Action::*;
    if matches!(action, Lock) {
        *state = None;
        return Ok(Reply::Other(serde_json::Value::Null));
    }
    let disk = transact(dir, None, None)?;
    if state
        .as_ref()
        .is_some_and(|s| !disk.as_ref().is_some_and(|saved| s.matches(saved)))
    {
        *state = None
    }
    let uuid = || Uuid::new_v4().to_string();
    let (session, library) = match action {
        Exists => return Ok(Reply::Flag(disk.is_some())),
        Current { revision } => {
            return Ok(Reply::Flag(
                state.as_ref().is_some_and(|s| s.revision == revision),
            ))
        }
        Unlock { password } => {
            *state = None;
            Session::open(disk.ok_or(STALE)?, password)?
        }
        Create { password } => {
            if disk.is_some() {
                return Err(STALE);
            }
            if password.encode_utf16().count() < 12 {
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
                salt: STANDARD.encode(salt),
                iv: String::new(),
                revision: String::new(),
                empty_device: None,
            };
            session.persist(dir, None, &library)?;
            (session, library)
        }
        Restore {
            revision,
            backup,
            password,
        } => {
            let refusal = "Restore requires an empty unlocked library or a fresh device.";
            let device = match (disk.as_ref(), state.as_ref(), revision) {
                (None, None, None) => uuid(),
                (Some(_), None, None) => return Err(STALE),
                (Some(_), Some(s), Some(r)) if s.revision == r => {
                    s.empty_device.clone().ok_or(refusal)?
                }
                _ => return Err(refusal),
            };
            let (mut session, mut library) = Session::open(backup, password)?;
            library.device = device;
            session.persist(dir, disk, &library)?;
            (session, library)
        }
        other => {
            let session = state
                .as_mut()
                .ok_or("Library locked. Unlock before continuing.")?;
            let saved = disk.ok_or(STALE)?;
            let current = &session.revision;
            return match other {
                Commit {
                    revision,
                    events,
                    delta,
                } => {
                    let mut library = session.read(&saved)?;
                    let start = library.events.len();
                    let same_base = revision == *current;
                    if library.append(events)? {
                        if !same_base {
                            return Err(STALE);
                        }
                        session.persist(dir, Some(saved), &library)?;
                    }
                    // A lost acknowledgement may be retried against an old base.
                    // That caller needs the complete committed view.
                    if delta && same_base {
                        return Ok(Reply::Appended {
                            revision: session.revision.clone(),
                            appended: library.events.split_off(start),
                        });
                    }
                    Ok(session.snapshot(library))
                }
                DeleteMemory { revision, root } if revision == *current => {
                    let mut library = session.read(&saved)?;
                    library.delete(&root)?;
                    session.persist(dir, Some(saved), &library)?;
                    Ok(session.snapshot(library))
                }
                ExportBackup { revision } if revision == *current => platform::export(
                    dir,
                    &saved,
                    "Recall.recall",
                    serde_json::to_vec(&saved).map_err(|_| INVALID)?,
                )
                .map(Reply::Other),
                ExportOriginal { revision, id } if revision == *current => {
                    let library = session.read(&saved)?;
                    let e = library.events.iter().find(|e| e.id == id).ok_or(INVALID)?;
                    platform::export(
                        dir,
                        &saved,
                        &e.name,
                        STANDARD.decode(&e.data).map_err(|_| INVALID)?,
                    )
                    .map(Reply::Other)
                }
                _ => Err(STALE),
            };
        }
    };
    let reply = session.snapshot(library);
    *state = Some(session);
    Ok(reply)
}

#[cfg(test)]
mod tests {
    use super::*;
    use Action::*;
    fn execute(
        dir: &Path,
        state: &mut Option<Session>,
        action: Action,
    ) -> Result<serde_json::Value> {
        serde_json::to_value(super::execute(dir, state, action)?).map_err(|_| FAILURE)
    }
    #[test]
    fn first_run_loser_recovers_without_overwriting() {
        let tmp = tempfile::tempdir().unwrap();
        let mut second = None;
        let dir = tmp.path();
        assert_eq!(execute(dir, &mut second, Exists).unwrap(), false);
        let create = || Create {
            password: "synthetic fixture".into(),
        };
        execute(dir, &mut None, create()).unwrap();
        let original = transact(dir, None, None).unwrap().unwrap();
        assert_eq!(execute(dir, &mut second, create()), Err(STALE));
        assert_eq!(
            execute(
                dir,
                &mut second,
                Restore {
                    revision: None,
                    backup: original.clone(),
                    password: "synthetic fixture".into()
                }
            ),
            Err(STALE)
        );
        assert_eq!(execute(dir, &mut second, Exists).unwrap(), true);
        assert_eq!(transact(dir, None, None).unwrap(), Some(original));
    }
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
            delta: true,
            revision: initial.clone(),
            events,
        };
        let receipt = run(commit(batch.clone())).unwrap();
        assert_eq!(receipt["appended"], serde_json::to_value(&batch).unwrap());
        assert!(receipt.get("library").is_none());
        let saved = run(commit(batch.clone())).unwrap();
        assert_eq!(receipt["revision"], saved["revision"]);
        let rev = saved["revision"].as_str().unwrap().to_owned();
        assert_eq!(saved, run(commit(batch.clone())).unwrap());
        let backup = transact(&dir, None, None).unwrap().unwrap();
        assert_eq!(
            platform::write_export(&dir, &backup, None, b"abc").unwrap(),
            "cancelled"
        );
        let original = tmp.path().join("original");
        assert_eq!(
            platform::write_export(&dir, &backup, Some(original.clone()), b"abc").unwrap(),
            "saved"
        );
        assert!(platform::write_export(&dir, &backup, Some(original.clone()), b"def").is_err());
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
        let mut partial = batch.clone();
        partial[0].id = "tentative".into();
        partial[1].name = "collision".into();
        assert!(run(Commit {
            delta: true,
            revision: rev.clone(),
            events: partial,
        })
        .is_err());
        // A partial batch must never reach the next authenticated snapshot.
        assert_eq!(run(commit(batch.clone())).unwrap(), saved);
        batch[0].name = "collision".into();
        assert!(run(commit(batch.clone())).is_err());
        batch[0].id = "new".into();
        assert!(run(commit(batch.clone())).is_err());
        batch[0].hash.clear();
        assert!(run(Commit {
            delta: false,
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
        assert!(
            platform::write_export(&dir, &backup, Some(tmp.path().join("stale")), b"abc").is_err()
        );
        let restored = run(restore(Some(deleted["revision"].as_str().unwrap().into()))).unwrap();
        assert_eq!(restored["library"], saved["library"]);
        assert_ne!(restored["revision"], saved["revision"]);
        let copy = execute(&tmp.path().join("fresh"), &mut None, restore(None)).unwrap();
        assert_eq!(copy["library"]["events"], saved["library"]["events"]);
        assert_ne!(copy["library"]["device"], saved["library"]["device"]);
    }
}

#[cfg(test)]
mod vectors {
    use super::*;
    #[test]
    fn reject_cross_account_or_day_without_writing() {
        let batch = || serde_json::from_str::<Vec<Event>>(include_str!("../batch.json")).unwrap();
        let library = |events| Library {
            account: "a".into(),
            device: "d".into(),
            events,
        };
        let mut events = batch();
        events[1].account = "other".into();
        assert!(library(events).validate().is_err());
        let mut events = batch();
        events[1].target = Some("missing".into());
        assert!(library(events).validate().is_err());
        let mut events = batch();
        events[1].at = "2027-01-02T00:00:00.000Z".into();
        events[1].day = "2027-01-02".into();
        events[1].time = "00:00".into();
        assert!(library(events.clone()).validate().is_err());
        events[1].target = None;
        assert!(library(events).validate().is_ok());
    }
}
