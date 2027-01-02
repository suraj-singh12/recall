import { test } from "node:test";
import assert from "node:assert/strict";
import { authority } from "../bridge.mjs";
import { batch, before, saved } from "../fixtures.mjs";

test("native IPC retains the exact retry and never falls back", async () => {
  await assert.rejects(authority.exists(), { code: "storage" });
  const calls = [];
  globalThis.window = { __TAURI__: { core: { invoke(command, { action }) {
    assert.equal(command, "authority");
    calls.push(structuredClone(action));
    if (calls.length === 1) throw { code: "busy", message: "Retry." };
    if (action.op === "commit") return saved;
    if (action.op === "exportBackup") return "cancelled";
    throw new Error("private diagnostic");
  } } } };
  try {
    const commit = () => authority.commit(before.revision, batch);
    await assert.rejects(commit(), { code: "busy" });
    assert.deepEqual(await commit(), saved);
    assert.deepEqual(calls[0], { op: "commit", revision: before.revision, events: batch });
    assert.deepEqual(calls[1], calls[0]);
    assert.equal(await authority.exportBackup(saved.revision), "cancelled");
    await assert.rejects(authority.lock(), { code: "storage", message: "Native library unavailable. Reopen Recall." });
  } finally {
    delete globalThis.window;
  }
});
