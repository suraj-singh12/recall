/** @template T @param {string} op @param {object} [args] @returns {Promise<T>} */
async function invoke(op, args = {}) {
  try {
    return await window.__TAURI__.core.invoke("authority", { action: { op, ...args } });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && "message" in error && typeof error.message === "string")
      throw Object.assign(Error(error.message), { code: error.code });
    throw Object.assign(Error("Native library unavailable. Reopen Recall."), { code: "storage" });
  }
}

// A focus check can arrive while the writer is replacing the previous revision.
// Let React accept the durable snapshot before checking that older revision.
/** @type {Promise<unknown>} */
let settled = Promise.resolve();
/** @template T @param {string} op @param {object} [args] @returns {Promise<T>} */
async function call(op, args = {}) {
  if (op === "current") await settled;
  /** @type {Promise<T>} */
  const result = invoke(op, args);
  if (["create", "commit", "restore", "deleteMemory"].includes(op)) {
    const afterRender = () => new Promise(resolve => setTimeout(() => resolve(undefined), 0));
    settled = result.then(afterRender, afterRender);
  }
  return result;
}

/** @typedef {import("../app/authority.mjs").Snapshot} Snapshot */
/** @typedef {import("../app/library.mjs").CaptureEvent} CaptureEvent */

// Reuse only the snapshot still owned by React. Locking or dropping the view
// must never leave another strong reference to the decrypted library here.
/** @type {WeakRef<Snapshot> | undefined} */
let previous;

/** @param {Snapshot} snapshot */
function remember(snapshot) {
  previous = new WeakRef(snapshot);
  return snapshot;
}

/** @type {import("../app/authority.mjs").Authority} */
export const authority = {
  exists: () => call("exists"),
  create: async password => remember(await call("create", {password})),
  unlock: async password => remember(await call("unlock", {password})),
  lock() {
    previous = undefined;
    return call("lock");
  },
  current: revision => call("current", {revision}),
  async commit(revision, events) {
    const base = previous?.deref();
    if (!base || base.revision !== revision)
      return remember(await call("commit", {revision, events}));
    /** @type {Snapshot | { revision: string, appended: CaptureEvent[] }} */
    const receipt = await call("commit", {revision, events, delta: true});
    if ("library" in receipt) return remember(receipt);
    return remember({
      revision: receipt.revision,
      library: {...base.library, events: base.library.events.concat(receipt.appended)},
    });
  },
  deleteMemory: async (revision, root) => remember(await call("deleteMemory", {revision, root})),
  exportBackup: revision => call("exportBackup", {revision}),
  exportOriginal: (revision, id) => call("exportOriginal", {revision, id}),
  restore: async (revision, backup, password) => remember(await call("restore", {revision, backup, password})),
};
