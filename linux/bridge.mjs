async function call(op, args = {}) {
  try {
    return await window.__TAURI__.core.invoke("authority", { action: { op, ...args } });
  } catch (error) {
    throw Object.assign(Error(error.message ?? String(error)), { code: error.code ?? "storage" });
  }
}

/** @type {import("./authority.mjs").Authority} */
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
