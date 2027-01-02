import { feedbackFor, InputError } from "./feedback";
import { useEffect, useRef, useState } from "react";
import { day, group, limit } from "../library.mjs";
import type { CaptureEvent, Envelope } from "../library.mjs";
import type { Authority, Snapshot } from "../authority.mjs";
import { Brand } from "./icons";
import { BrowserContext, Button, Modal } from "./ui";
import { Feed, Navigation, Toolbar } from "./feed";
import type { MediaFilter, Mode, View } from "./feed";
import { Capture, type Draft } from "./capture";
import { Detail } from "./detail";
const modes = ["Light", "Dark", "System"] as const;
type Appearance = (typeof modes)[number];
const preference = "recall.appearance";
const today = () => day(new Date());
type Dialog =
  | { kind: "settings" | "restore" }
  | { kind: "capture"; target?: string; files?: File[]; droppedText?: string; resumed?: Draft }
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
  paused,
  box,
  busy,
  unlock,
  restore,
}: {
  paused: boolean;
  box: boolean;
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
      {paused ? (
        <p role="status">
          Library changed in another tab. Unlock this library to review your draft.
          Reloading or closing this tab discards it. Unfinished recordings cannot be recovered.
        </p>
      ) : (
        <p>
          Only on this device. Keep your passphrase and an encrypted
          backup. Clearing local data can erase everything here.
        </p>
      )}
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
export function App({ authority, browser = false }: {
  authority: Authority;
  browser?: boolean;
}) {
  const [exists, setExists] = useState(false),
    [snapshot, setSnapshot] = useState<Snapshot>(),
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
  const lib = snapshot?.library;
  const revision = useRef<string | undefined>(undefined);
  const invalid = useRef(false);
  const pause = useRef<(() => Draft | null) | null>(null);
  const [paused, setPaused] = useState<Draft | null>(null);
  const writing = useRef(false);
  const [checkEpoch, setCheckEpoch] = useState(0);
  const running = useRef(false),
    searchInput = useRef<HTMLInputElement>(null),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    authority.exists()
      .then((present) => {
        if (alive) {
          setExists(present);
          setStartup("");
        }
      })
      .catch(() => {
        if (alive) setStartup("Local storage unavailable. Check site permissions.");
      });
    return () => {
      alive = false;
      clearTimeout(timer.current);
    };
  }, [authority]);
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
      .catch(async (e: unknown) => {
        if (dialog?.kind === "capture" && e && typeof e === "object" &&
            "code" in e && e.code === "conflict") {
          invalidate(feedbackFor(e));
          return;
        }
        if (e && typeof e === "object" && "code" in e &&
            (e.code === "stale" || e.code === "locked")) {
          if (e.code === "stale" && !exists && !snapshot) {
            try {
              const present = await authority.exists();
              setExists(present);
              setDialog(null);
              toast(present
                ? "A library was created in another tab. Unlock it to continue. Nothing was replaced."
                : "Library changed. Try again.");
            } catch {
              const message = feedbackFor({ code: "storage" });
              if (dialog) setFeedback(message);
              else toast(message);
            }
            return;
          }
          invalidate(feedbackFor(e));
          return;
        }
        const message = feedbackFor(e);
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
  function accept(next: Snapshot) {
    if (invalid.current) return;
    revision.current = next.revision;
    setSnapshot(next);
    setExists(true);
  }
  // Focus or a native notification may arrive after the durable write but
  // before its receipt. Recheck against the returned revision, even on failure.
  async function mutate(work: () => Promise<Snapshot>) {
    const expected = snapshot?.revision;
    if (invalid.current || revision.current !== expected)
      throw new InputError("Unlock the current library before saving.");
    writing.current = true;
    try {
      const next = await work();
      accept(next);
      return next;
    } finally {
      writing.current = false;
      setCheckEpoch(value => value + 1);
    }
  }
  async function lock(resume = false) {
    revision.current = undefined;
    setDialog(null);
    setSnapshot(undefined);
    setFeedback("");
    setNotice("");
    resetView();
    try {
      await authority.lock();
      if (resume) setStartup("");
    } catch {
      invalid.current = true;
      setStartup("Could not confirm lock. Close and reopen Recall.");
    }
  }
  function invalidate(message: string) {
    if (invalid.current) return;
    invalid.current = true;
    const draft = pause.current?.() ?? null;
    setPaused(draft);
    setStartup(message);
    void lock(!!draft);
  }
  useEffect(() => {
    if (!snapshot) return;
    const expected = snapshot.revision;
    const check = async () => {
      if (writing.current) return;
      try {
        const valid = await authority.current(expected);
        if (!writing.current && revision.current === expected && !valid)
          invalidate("Library changed in another tab. Reload to unlock the latest version.");
      } catch {
        if (!writing.current && revision.current === expected)
          invalidate("Cannot verify local storage. Reload before continuing.");
      }
    };
    const unsubscribe = authority.subscribe?.(check);
    window.addEventListener("focus", check);
    window.addEventListener("pageshow", check);
    document.addEventListener("visibilitychange", check);
    void check();
    return () => {
      unsubscribe?.();
      window.removeEventListener("focus", check);
      window.removeEventListener("pageshow", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [authority, snapshot, checkEpoch]);
  async function unlock(password: string, confirm: string) {
    if (!exists && password !== confirm) throw new InputError("Passphrases do not match.");
    if (paused) invalid.current = false;
    const next = await (exists ? authority.unlock(password) : authority.create(password));
    accept(next);
    if (paused) {
      setPaused(null);
      if (paused.account === next.library.account) {
        const saved = new Map(next.library.events.map(event => [event.id, event.hash]));
        const found = paused.pending.filter(event => saved.has(event.id));
        if (found.length && found.length === paused.pending.length &&
            found.every(event => saved.get(event.id) === event.hash)) {
          toast("Already saved on this device");
        } else {
          setDialog({ kind: "capture", resumed: paused });
          if (found.length) setFeedback("Conflicting save. Check the existing captures before saving again.");
        }
      } else {
        toast("This is a different library. The paused draft was discarded.");
      }
    }
  }
  async function recover(file: File, password: string) {
    if (lib?.events.length) throw new InputError("Use a fresh profile to restore.");
    if (file.size > limit * 1.35) throw new InputError("Backup too large.");
    let next: Envelope;
    try {
      next = JSON.parse(await file.text()) as Envelope;
    } catch {
      throw new InputError("Invalid backup. Nothing changed.");
    }
    if (snapshot) await mutate(() => authority.restore(snapshot.revision, next, password));
    else accept(await authority.restore(null, next, password));
    setDialog(null);
    resetView();
    toast("Restored on this device");
  }
  async function commit(events: CaptureEvent[]) {
    if (!snapshot) throw new InputError("Unlock your library first.");
    await mutate(() => authority.commit(snapshot.revision, events));
    resetView(events[0]!.day);
    setDialog(null);
    toast("Saved on this device");
  }
  async function download(event?: CaptureEvent) {
    if (!snapshot) return;
    if (!(await authority.current(snapshot.revision).catch(() => false))) {
      invalidate("Library changed in another tab. Reload to unlock the latest version.");
      return;
    }
    const result = event
      ? await authority.exportOriginal(snapshot.revision, event.id)
      : await authority.exportBackup(snapshot.revision);
    if (result === "saved") toast("Export saved");
    if (result === "cancelled") toast("Export cancelled");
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
    <BrowserContext value={browser}>
      <main
        id="root"
        onDragOver={(event) => {
          const types = event.dataTransfer.types;
          if (types.includes("Files") || types.includes("text/uri-list") ||
              (types.includes("text/plain") && !(event.target instanceof HTMLInputElement))) {
            event.preventDefault();
            event.dataTransfer.dropEffect = lib && !busy ? "copy" : "none";
          }
        }}
        onDrop={(event) => {
          const transfer = event.dataTransfer;
          const files = Array.from(transfer.files);
          if (!files.length && event.target instanceof HTMLInputElement) return;
          event.preventDefault();
          if (!lib || dialog || busy) return;
          if (files.length) {
            show({ kind: "capture", files });
          } else {
            const link = transfer.getData("text/uri-list").split(/\r?\n/)
              .find(line => /^https?:\/\//i.test(line));
            const droppedText = link || transfer.getData("text/plain");
            if (droppedText.trim()) show({ kind: "capture", droppedText });
          }
        }}
      >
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
            key={exists ? "unlock" : "create"}
            paused={!!paused}
            box={exists}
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
          {dialog.kind === "capture" && lib ? (
            <Capture
              pause={pause}
              resumed={dialog.resumed}
              destination={dialog.target ?? ""}
              dropped={dialog.files ?? []}
              droppedText={dialog.droppedText ?? ""}
              lib={lib}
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
              appendTo={(target) => show({ kind: "capture", target })}
              lib={lib}
              download={(event) => run(() => download(event))}
              items={dialog.items}
              busy={busy}
              remove={(root) => run(async () => {
                if (!snapshot) return;
                const next = await mutate(() => authority.deleteMemory(snapshot.revision, root));
                if (!next.library.events.some((item) => item.device === device)) setDevice("");
                setDialog(null);
                toast("Memory deleted from this local library");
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
                  {lib.events.length === 1 ? "capture" : "captures"} on this
                  device. Export regularly. Clearing local data can erase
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
                    onClick={() => run(lock)}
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
    </BrowserContext>
  );
}
