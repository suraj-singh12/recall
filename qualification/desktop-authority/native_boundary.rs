//! Synthetic native-domain boundary experiment. This is NOT Tauri IPC or a production vault.
//! No file/network paths, secrets, model calls or renderer-side database.

use std::sync::Mutex;

const MAX_SYNTHETIC_NOTE: usize = 4096;

#[derive(Clone, Debug, PartialEq, Eq)]
struct Scope {
    account: String,
    device: String,
}
#[derive(Clone, Debug, PartialEq, Eq)]
struct Capture {
    id: String,
    day: String,
    target: Option<String>,
    text: String,
}
#[derive(Clone, Debug, PartialEq, Eq)]
enum Request {
    ReadDay { day: String },
    Save(Capture),
}
#[derive(Debug, PartialEq, Eq)]
enum Reply {
    Day(Vec<Capture>),
    Saved { id: String, replay: bool },
}
#[derive(Debug, PartialEq, Eq)]
enum Refusal {
    Locked,
    WrongScope,
    InvalidInput,
    WrongDestination,
    ConflictingRetry,
    Unavailable,
}

// The synthetic owner has ONE state. A candidate Tauri/window adapter would hold
// an opaque native-owned handle, not duplicate this data or own a storage engine.
// A trusted shell adapter must derive Scope, never trust a renderer claim.
struct NativeState {
    unlocked: bool,
    scope: Scope,
    records: Vec<Capture>,
}
struct NativeAuthority(Mutex<NativeState>);

impl NativeAuthority {
    fn synthetic(scope: Scope) -> Self {
        Self(Mutex::new(NativeState { unlocked: true, scope, records: Vec::new() }))
    }

    // Trusted native lifecycle only; not exposed in the renderer command vocabulary.
    fn lock(&self) -> Result<(), Refusal> {
        let mut state = self.0.lock().map_err(|_| Refusal::Unavailable)?;
        state.unlocked = false;
        Ok(())
    }

    fn dispatch(&self, scope: &Scope, request: Request) -> Result<Reply, Refusal> {
        let mut state = self.0.lock().map_err(|_| Refusal::Unavailable)?;
        if !state.unlocked { return Err(Refusal::Locked); }
        if &state.scope != scope { return Err(Refusal::WrongScope); }
        match request {
            Request::ReadDay { day } => {
                if !shape_day(&day) { return Err(Refusal::InvalidInput); }
                Ok(Reply::Day(state.records.iter().filter(|r| r.day == day).cloned().collect()))
            }
            Request::Save(event) => {
                if event.id.is_empty() || event.id.len() > 80 || !shape_day(&event.day)
                    || event.text.trim().is_empty() || event.text.len() > MAX_SYNTHETIC_NOTE {
                    return Err(Refusal::InvalidInput);
                }
                if let Some(prior) = state.records.iter().find(|r| r.id == event.id) {
                    if prior != &event { return Err(Refusal::ConflictingRetry); }
                    return Ok(Reply::Saved { id: event.id, replay: true });
                }
                if let Some(target) = event.target.as_ref() {
                    if !state.records.iter().any(|r| &r.id == target && r.day == event.day && r.target.is_none()) {
                        return Err(Refusal::WrongDestination);
                    }
                }
                let id = event.id.clone();
                // This receipt is in-memory only: a real native vault must finish
                // its durable commit first. No persistence claim for this fixture.
                state.records.push(event);
                Ok(Reply::Saved { id, replay: false })
            }
        }
    }
}

// Deliberately only checks fixture formatting; production date validation belongs
// to the shared existing domain contract, not this architecture experiment.
fn shape_day(value: &str) -> bool {
    value.len() == 10 && value.bytes().enumerate().all(|(i, b)|
        if i == 4 || i == 7 { b == b'-' } else { b.is_ascii_digit() })
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::{sync::Arc, thread};

    fn scope(account: &str, device: &str) -> Scope {
        Scope { account: account.into(), device: device.into() }
    }
    fn event(id: &str, target: Option<&str>) -> Capture {
        Capture { id: id.into(), day: "2026-12-31".into(), target: target.map(str::to_owned),
                  text: "Synthetic memory 東京".into() }
    }
    fn read(host: &NativeAuthority, s: &Scope) -> Result<Reply, Refusal> {
        host.dispatch(s, Request::ReadDay { day: "2026-12-31".into() })
    }

    #[test]
    fn two_surfaces_share_one_locked_authority_and_exact_retry() {
        let s = scope("fixture", "desktop");
        let host = Arc::new(NativeAuthority::synthetic(s.clone()));
        let root = event("root", None);
        let mut workers = Vec::new();
        for _ in 0..2 {
            let (host, s, root) = (Arc::clone(&host), s.clone(), root.clone());
            workers.push(thread::spawn(move || host.dispatch(&s, Request::Save(root)).unwrap()));
        }
        let replies: Vec<_> = workers.into_iter().map(|w| w.join().unwrap()).collect();
        assert!(replies.contains(&Reply::Saved { id: "root".into(), replay: false }));
        assert!(replies.contains(&Reply::Saved { id: "root".into(), replay: true }));
        assert_eq!(read(&host, &s), Ok(Reply::Day(vec![root.clone()])));
        let child = event("append", Some("root"));
        assert_eq!(host.dispatch(&s, Request::Save(child.clone())),
                   Ok(Reply::Saved { id: "append".into(), replay: false }));
        assert_eq!(read(&host, &s), Ok(Reply::Day(vec![root, child])));
        host.lock().unwrap();
        assert_eq!(read(&host, &s), Err(Refusal::Locked));
    }

    #[test]
    fn mismatched_scope_and_conflicting_or_invalid_capture_never_mutate() {
        let s = scope("fixture", "desktop");
        let host = NativeAuthority::synthetic(s.clone());
        let root = event("root", None);
        assert_eq!(host.dispatch(&scope("other", "desktop"), Request::Save(root.clone())), Err(Refusal::WrongScope));
        assert_eq!(read(&host, &scope("fixture", "other")), Err(Refusal::WrongScope));
        assert_eq!(host.dispatch(&s, Request::Save(event("orphan", Some("absent")))), Err(Refusal::WrongDestination));
        assert_eq!(host.dispatch(&s, Request::Save(root.clone())), Ok(Reply::Saved { id: "root".into(), replay: false }));
        let mut changed = root.clone();
        changed.text = "Another synthetic value".into();
        assert_eq!(host.dispatch(&s, Request::Save(changed)), Err(Refusal::ConflictingRetry));
        let mut oversized = event("oversized", None);
        oversized.text = "x".repeat(MAX_SYNTHETIC_NOTE + 1);
        assert_eq!(host.dispatch(&s, Request::Save(oversized)), Err(Refusal::InvalidInput));
        let mut stale = event("stale", Some("root"));
        stale.day = "2027-01-01".into();
        assert_eq!(host.dispatch(&s, Request::Save(stale)), Err(Refusal::WrongDestination));
        assert_eq!(read(&host, &s), Ok(Reply::Day(vec![root])));
    }
}
