import type { Authority, AuthorityCode, ExportOutcome, Snapshot } from "../authority.mjs";
import type { Envelope, Keys, Library, Store } from "../library.mjs";
import {
  append, day, decode, derive, empty, open, seal, store, validateBatch, withoutMemory,
} from "../library.mjs";

function failure(code: AuthorityCode, message: string) {
  return Object.assign(new Error(message), { code });
}

const stale = () => failure("stale", "Library changed in another tab. Reload to unlock the latest version.");
type Session = { box: Envelope; keys: Keys; lib: Library };
function snapshot({ box, lib }: Session): Snapshot {
  return { library: structuredClone(lib), revision: box.iv };
}

function download(name: string, data: BlobPart): ExportOutcome {
  const url = URL.createObjectURL(new Blob([data], { type: "application/octet-stream" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return "started";
}

// Construct only in the browser entrypoint. Neither keys nor ciphertext enter React state.
export function browserAuthority(storage: Promise<Store> = store()): Authority {
  let session: Session | undefined;
  let generation = 0;
  let bus: BroadcastChannel | undefined;
  function requireSession(revision: string) {
    if (!session) throw failure("locked", "Unlock your library first.");
    if (revision !== session.box.iv) throw stale();
    return session;
  }
  async function matches(box: Envelope | undefined) {
    const db = await storage;
    const stored = await db();
    if (!box) return !stored;
    return stored?.iv === box.iv && stored.salt === box.salt &&
      stored.version === box.version && stored.cipher === box.cipher;
  }
  async function checked(revision: string) {
    const active = requireSession(revision);
    if (!(await matches(active.box).catch(() => false)) || active !== session) throw stale();
    return active;
  }
  async function decrypt(box: Envelope, password: string) {
    try {
      return await open(box, password);
    } catch {
      throw failure("credentials", "Wrong passphrase or damaged backup. Nothing changed.");
    }
  }
  async function write(
    ticket: number, previous: Session | undefined, lib: Library, keys: Keys,
  ) {
    const db = await storage;
    let box: Envelope;
    try {
      box = await seal(lib, keys);
    } catch (error) {
      if (error instanceof Error && error.message.startsWith("Local library limit"))
        throw failure("capacity", error.message);
      throw failure("storage", "Cannot encrypt library. Nothing saved.");
    }
    if (generation !== ticket || previous !== session) throw stale();
    try {
      await db(previous?.box, box);
    } catch {
      // An expected-empty profile can race too. An unreadable store proves no conflict.
      if (!(await matches(previous?.box).catch(() => true))) throw stale();
      throw failure("storage", "Storage unavailable or full. Nothing saved.");
    }
    // Notification is advisory. A completed transaction is already durable.
    try {
      if (bus) {
        bus.postMessage("changed");
      } else if (typeof BroadcastChannel === "function") {
        const hint = new BroadcastChannel("recall-local-vault");
        try {
          hint.postMessage("changed");
        } finally {
          hint.close();
        }
      }
    } catch {
      // Readers also check on focus, visibility, export and rejected writes.
    }
    if (generation !== ticket) throw failure("locked", "Library locked. Unlock to refresh.");
    session = { box, lib, keys };
    return snapshot(session);
  }
  return {
    subscribe(invalidate) {
      if (typeof BroadcastChannel !== "function") return () => {};
      let channel: BroadcastChannel;
      try {
        channel = new BroadcastChannel("recall-local-vault");
      } catch {
        return () => {};
      }
      bus = channel;
      channel.addEventListener("message", invalidate);
      return () => {
        if (bus === channel) bus = undefined;
        channel.close();
      };
    },
    async exists() {
      return !!(await (await storage)());
    },
    async create(password) {
      if (password.length < 12) throw failure("invalid", "Use at least 12 characters.");
      return write(generation, undefined, empty(), await derive(password));
    },
    async unlock(password) {
      const ticket = generation;
      const box = await (await storage)();
      if (!box) throw stale();
      const state = await decrypt(box, password);
      if (!(await matches(box)) || ticket !== generation) throw stale();
      session = { box, ...state };
      return snapshot(session);
    },
    async lock() {
      generation++;
      session = undefined;
    },
    async current(revision) {
      const active = session;
      return !!active && active.box.iv === revision && await matches(active.box) && active === session;
    },
    async commit(revision, events) {
      const active = requireSession(revision);
      const next = { ...active.lib, events: [...active.lib.events] };
      try {
        if (!events.length) throw Error();
        for (const event of structuredClone(events)) {
          if (event.device !== next.device) throw Error();
          append(next, event);
        }
        if (next.events.length !== active.lib.events.length) await validateBatch(active.lib, next.events.slice(active.lib.events.length));
      } catch (error) {
        if (error instanceof Error && error.message === "Conflicting retry.")
          throw failure("conflict", "Conflicting retry.");
        throw failure("invalid", "Invalid capture.");
      }
      if (next.events.length === active.lib.events.length)
        return snapshot(await checked(revision));
      return write(generation, active, next, active.keys);
    },
    async deleteMemory(revision, root) {
      const active = requireSession(revision);
      if (!active.lib.events.some(e => e.id === root && e.target === null))
        throw failure("invalid", "Memory not found.");
      return write(generation, active, withoutMemory(active.lib, root), active.keys);
    },
    async restore(revision, backup, password) {
      const ticket = generation;
      const previous = revision === null ? undefined : requireSession(revision);
      if (previous?.lib.events.length) throw failure("invalid", "Use a fresh profile to restore.");
      const { lib, keys } = await decrypt(structuredClone(backup), password);
      lib.device = previous?.lib.device ?? crypto.randomUUID();
      return write(ticket, previous, lib, keys);
    },
    async exportBackup(revision) {
      const { box } = await checked(revision);
      return download("Recall-" + day(new Date()) + ".recall", JSON.stringify(box));
    },
    async exportOriginal(revision, id) {
      const { lib } = await checked(revision);
      const event = lib.events.find(e => e.id === id);
      if (!event) throw failure("invalid", "Capture not found.");
      return download(event.name, decode(event.data));
    },
  };
}
