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

/** @type {import("../app/authority.mjs").Authority} */
export const authority = {
  exists: () => call("exists"),
  create: password => call("create", {password}),
  unlock: password => call("unlock", {password}),
  lock: () => call("lock"),
  current: revision => call("current", {revision}),
  commit: (revision, events) => call("commit", {revision, events}),
  deleteMemory: (revision, root) => call("deleteMemory", {revision, root}),
  exportBackup: revision => call("exportBackup", {revision}),
  exportOriginal: (revision, id) => call("exportOriginal", {revision, id}),
  restore: (revision, backup, password) => call("restore", {revision, backup, password}),
};
