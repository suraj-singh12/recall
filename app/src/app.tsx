import { useEffect, useRef, useState } from "react";
import {
  day,
  decode,
  derive,
  empty,
  group,
  limit,
  open,
  seal,
  store,
  withoutMemory,
} from "../library.mjs";
import type {
  CaptureEvent,
  Envelope,
  Keys,
  Library,
  Store,
} from "../library.mjs";
import { Brand } from "./icons";
import { Button, Modal } from "./ui";
import { Feed, Navigation, Toolbar } from "./feed";
import type { MediaFilter, Mode, View } from "./feed";
import { Capture } from "./capture";
import { Detail } from "./detail";
const modes = ["Light", "Dark", "System"] as const;
type Appearance = (typeof modes)[number];
const preference = "recall.appearance";
const today = () => day(new Date());
type Dialog =
  | { kind: "capture" | "settings" | "restore" }
  | { kind: "detail"; items: CaptureEvent[]; index: number; overview: boolean };
function initialAppearance(): Appearance {
  try {
    const raw = localStorage.getItem(preference);
    if (modes.includes(raw as Appearance)) return raw as Appearance;
  } catch {
    /* preference is nonessential */
  }
  return "System";
}
function Gate({
  box,
  busy,
  unlock,
  restore,
}: {
  box: Envelope | undefined;
  busy: boolean;
  unlock: (pass: string, confirm: string) => void;
  restore: () => void;
}) {
  const password = useRef<HTMLInputElement>(null),
    confirm = useRef<HTMLInputElement>(null);
  useEffect(() => password.current?.focus(), []);
  return (
    <section className="gate">
      <Brand />
      <h1>{box ? "Unlock your library" : "Create a local library"}</h1>
      <p>
        Only in this browser profile. Keep your passphrase and an encrypted
        backup. Clearing site data can erase everything here.
      </p>
      <form
        id="unlock"
        onSubmit={(e) => {
          e.preventDefault();
          unlock(password.current!.value, confirm.current?.value || "");
        }}
      >
        <label>
          Passphrase
          <input
            ref={password}
            type="password"
            required
            minLength={box ? undefined : 12}
            placeholder={box ? undefined : "At least 12 characters"}
            autoComplete="off"
          />
        </label>
        {!box && (
          <label>
            Confirm passphrase
            <input ref={confirm} type="password" required autoComplete="off" />
          </label>
        )}
        <button className="primary" disabled={busy}>
          {box ? "Unlock" : "Create library"}
        </button>
      </form>
      {!box && (
        <Button className="secondary" icon="file" onClick={restore} disabled={busy}>
          Restore encrypted backup
        </Button>
      )}
    </section>
  );
}
function Restore({
  busy,
  recover,
}: {
  busy: boolean;
  recover: (file: File, password: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null),
    pass = useRef<HTMLInputElement>(null);
  return (
    <>
      <p>
        Choose an encrypted backup and enter its original passphrase. Existing
        memories are never replaced.
      </p>
      <form
        id="import"
        onSubmit={(e) => {
          e.preventDefault();
          const file = input.current?.files?.[0];
          if (file) recover(file, pass.current!.value);
        }}
      >
        <label>
          Backup
          <input ref={input} type="file" required />
        </label>
        <label>
          Backup passphrase
          <input ref={pass} type="password" autoComplete="off" required />
        </label>
        <button className="primary" disabled={busy}>
          Restore
        </button>
      </form>
    </>
  );
}
export function App() {
  const [db, setDb] = useState<Store>(),
    [box, setBox] = useState<Envelope>(),
    [lib, setLib] = useState<Library>(),
    [keys, setKeys] = useState<Keys>(),
    [startup, setStartup] = useState("Opening local library…"),
    [dialog, setDialog] = useState<Dialog | null>(null),
    [feedback, setFeedback] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [appearance, setAppearance] = useState(initialAppearance),
    [date, setDate] = useState(today),
    [media, setMedia] = useState<MediaFilter>(""),
    [query, setQuery] = useState(""),
    [section, setSection] = useState<View>("today"),
    [mode, setMode] = useState<Mode>("Glance"),
    [device, setDevice] = useState("");
  const channel = useRef<BroadcastChannel | null>(null);
  const revision = useRef<Envelope | undefined>(undefined);
  const invalid = useRef(false);
  const running = useRef(false),
    searchInput = useRef<HTMLInputElement>(null),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    store()
      .then(async (transact) => {
        const saved = await transact();
        if (alive) {
          setDb(() => transact);
          revision.current = saved;
          setBox(saved);
          setStartup("");
        }
      })
      .catch(() => {
        if (alive)
          setStartup("Local storage unavailable. Check site permissions.");
      });
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    navigator.serviceWorker
      ?.register("./sw.js")
      .catch(() => setNotice("Offline reopening unavailable."));
    return () => clearTimeout(timer.current);
  }, []);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.theme =
        appearance === "Dark" || (appearance === "System" && media.matches)
          ? "dark"
          : "light";
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [appearance]);
  function toast(message: string) {
    clearTimeout(timer.current);
    setNotice(message);
    timer.current = setTimeout(() => setNotice(""), 6500);
  }
  function run(work: () => Promise<void> | void) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setFeedback("");
    Promise.resolve()
      .then(work)
      .catch((e: unknown) => {
        const message = e instanceof Error ? e.message : String(e);
        if (dialog) setFeedback(message);
        else toast(message);
      })
      .finally(() => {
        running.current = false;
        setBusy(false);
      });
  }
  function show(next: Dialog) {
    if (running.current) return;
    setFeedback("");
    setNotice("");
    setDialog(next);
  }
  function close() {
    if (!running.current) {
      setFeedback("");
      setDialog(null);
    }
  }
  function resetView(nextDate = today()) {
    setDate(nextDate);
    setQuery("");
    setMedia("");
    setDevice("");
    setSection("today");
  }
  async function persist(sealed: Envelope) {
    if (!db || invalid.current) throw Error("Reload before saving.");
    let saved: Envelope;
    try {
      saved = await db(box, sealed);
    } catch (error) {
      // A missed notification can first surface as a rejected stale write.
      await current();
      throw error;
    }
    revision.current = saved;
    setBox(saved);
    // Only a hint, sent after transaction completion. No vault data crosses tabs.
    channel.current?.postMessage("changed");
  }
  async function current() {
    if (!db || invalid.current || revision.current !== box) return false;
    let message = "Library changed in another tab. Reload to unlock the latest version.";
    try {
      const stored = await db();
      if (revision.current !== box || invalid.current) return false;
      if (
        stored?.iv === box?.iv &&
        stored?.salt === box?.salt &&
        stored?.version === box?.version &&
        stored?.cipher === box?.cipher
      ) return true;
    } catch {
      if (revision.current !== box) return false;
      message = "Cannot verify local storage. Reload before continuing.";
    }
    invalid.current = true;
    revision.current = undefined;
    setStartup(message);
    setDialog(null);
    setKeys(undefined);
    setLib(undefined);
    setBox(undefined);
    setFeedback("");
    setNotice("");
    resetView();
    return false;
  }
  useEffect(() => {
    if (!db || invalid.current) return;
    const bus = typeof BroadcastChannel === "function"
      ? new BroadcastChannel("recall-local-vault") : null;
    channel.current = bus;
    const check = () => { void current(); };
    bus?.addEventListener("message", check);
    window.addEventListener("focus", check);
    window.addEventListener("pageshow", check);
    document.addEventListener("visibilitychange", check);
    check();
    return () => {
      channel.current = null;
      bus?.close();
      window.removeEventListener("focus", check);
      window.removeEventListener("pageshow", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [db, box]);
  async function unlock(password: string, confirm: string) {
    if (!db) return;
    if (box) {
      const result = await open(box, password);
      if (!(await current())) return;
      setLib(result.lib);
      setKeys(result.keys);
    } else {
      if (password !== confirm) throw Error("Passphrases do not match.");
      const fresh = empty(),
        secret = await derive(password);
      await persist(await seal(fresh, secret));
      setLib(fresh);
      setKeys(secret);
    }
  }
  async function recover(file: File, password: string) {
    if (!db) return;
    if (lib?.events.length) throw Error("Use a fresh profile to restore.");
    if (file.size > limit * 1.35) throw Error("Backup too large.");
    let next: Envelope;
    try {
      next = JSON.parse(await file.text()) as Envelope;
    } catch {
      throw Error("Invalid backup. Nothing changed.");
    }
    const state = await open(next, password);
    state.lib.device = lib?.device ?? crypto.randomUUID();
    await persist(await seal(state.lib, state.keys));
    setLib(state.lib);
    setKeys(state.keys);
    setDialog(null);
    resetView();
    toast("Restored on this device");
  }
  async function commit(next: Library, sealed: Envelope, first: CaptureEvent) {
    if (!db) throw Error("Local storage unavailable.");
    await persist(sealed);
    setLib(next);
    resetView(first.day);
    setDialog(null);
    toast("Saved on this device");
  }
  async function download(event?: CaptureEvent) {
    if (!box || !(await current())) return;
    const uri = URL.createObjectURL(
      new Blob([event ? decode(event.data) : JSON.stringify(box)], {
        type: "application/octet-stream",
      }),
    );
    const a = document.createElement("a");
    a.href = uri;
    a.download = event ? event.name : "Recall-" + today() + ".recall";
    a.click();
    setTimeout(() => URL.revokeObjectURL(uri), 1000);
  }
  function updateTheme(next: Appearance) {
    setAppearance(next);
    try {
      localStorage.setItem(preference, next);
    } catch {
      setFeedback("Appearance changed for this session only.");
    }
  }
  function openDetail(event: CaptureEvent) {
    if (!lib) return;
    const items = lib.events.filter(
      (e) => (!device || e.device === device) && group(e) === group(event),
    );
    show({
      kind: "detail",
      items,
      overview: !searching && mode === "Glance",
      index: items.findIndex((e) => e.id === event.id),
    });
  }
  const searching = section === "search" || query.trim() !== "";
  const title =
    dialog?.kind === "capture"
      ? "Capture"
      : dialog?.kind === "restore"
        ? "Restore encrypted backup"
        : dialog?.kind === "detail"
          ? "Memory"
          : "Settings";
  return (
    <>
      <main id="root">
        {startup ? (
          <p className="gate" role="status">
            {startup}
          </p>
        ) : lib ? (
          <>
            <Navigation
              searching={searching}
              clear={() => {
                resetView();
                document
                  .querySelector<HTMLButtonElement>("aside [data-action=today]")
                  ?.focus();
              }}
              search={() => {
                setSection("search");
                searchInput.current?.focus();
              }}
              settings={() => show({ kind: "settings" })}
            />
            <section className="workspace">
              <Toolbar
                input={searchInput}
                query={query}
                media={media}
                filter={(kind) => {
                  setMedia(kind);
                  setSection("search");
                }}
                change={(v) => {
                  setQuery(v);
                  setSection("search");
                }}
                capture={() => show({ kind: "capture" })}
              />
              <Feed
                lib={lib}
                searching={searching}
                query={query}
                media={media}
                date={date}
                device={device}
                mode={mode}
                setDate={setDate}
                setDevice={setDevice}
                setMode={setMode}
                clear={() => {
                  resetView();
                  searchInput.current?.focus();
                }}
                open={openDetail}
              />
            </section>
          </>
        ) : (
          <Gate
            box={box}
            busy={busy}
            unlock={(p, c) => run(() => unlock(p, c))}
            restore={() => show({ kind: "restore" })}
          />
        )}
      </main>
      {dialog && (
        <Modal
          title={title}
          feedback={feedback}
          busy={busy}
          close={close}
          wide={dialog.kind === "detail"}
        >
          {dialog.kind === "capture" && lib && keys ? (
            <Capture
              lib={lib}
              keys={keys}
              busy={busy}
              run={run}
              commit={commit}
            />
          ) : dialog.kind === "restore" ? (
            <Restore
              busy={busy}
              recover={(file, p) => run(() => recover(file, p))}
            />
          ) : dialog.kind === "detail" && lib ? (
            <Detail
              lib={lib}
              download={(event) => run(() => download(event))}
              items={dialog.items}
              busy={busy}
              remove={(root) => run(async () => {
                if (!db || !keys) throw Error("Local storage unavailable.");
                const next = withoutMemory(lib, root);
                await persist(await seal(next, keys));
                setLib(next);
                if (!next.events.some((item) => item.device === device)) setDevice("");
                setDialog(null);
                toast("Memory deleted from this browser");
                requestAnimationFrame(() => searchInput.current?.focus());
              })}
              overview={dialog.overview}
              index={dialog.index}
              setIndex={(index) => setDialog({ ...dialog, index })}
              close={close}
            />
          ) : dialog.kind === "settings" && lib ? (
            <>
              <section className="settings-section appearance">
                <h3 id="appearance">Appearance</h3>
                <div
                  role="group"
                  aria-labelledby="appearance"
                  className="controls"
                >
                  {modes.map((m) => (
                    <Button
                      key={m}
                      aria-pressed={appearance === m}
                      onClick={() => updateTheme(m)}
                    >
                      {m}
                    </Button>
                  ))}
                </div>
              </section>
              <section className="settings-section">
                <h3>Data &amp; privacy</h3>
                <p>
                  {lib.events.length}{" "}
                  {lib.events.length === 1 ? "capture" : "captures"} in this
                  browser. Export regularly; clearing browser data can erase
                  your library.
                </p>
                <div className="settings-actions">
                  <Button
                    icon="file"
                    className="secondary"
                    disabled={busy}
                    onClick={() => run(() => download())}
                  >
                    Export encrypted backup
                  </Button>
                  {!lib.events.length && (
                    <Button
                      className="secondary"
                      icon="file"
                      onClick={() => show({ kind: "restore" })}
                    >
                      Restore encrypted backup
                    </Button>
                  )}
                  <Button
                    disabled={busy}
                    icon="lock"
                    className="secondary"
                    onClick={() => {
                      setDialog(null);
                      setLib(undefined);
                      setKeys(undefined);
                      resetView();
                    }}
                  >
                    Lock library
                  </Button>
                </div>
              </section>
            </>
          ) : null}
        </Modal>
      )}
      <div id="notice" role="status">
        {notice}
      </div>
    </>
  );
}
