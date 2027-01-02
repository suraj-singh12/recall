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

test("focus during a write checks the old revision only after the caller accepts the receipt", async () => {
  const { promise, resolve } = Promise.withResolvers();
  let revision = before.revision;
  const focusChecks = [];
  globalThis.window = { __TAURI__: { core: { invoke(_, {action}) {
    if (action.op === "commit") return promise;
    assert.equal(action.op, "current");
    focusChecks.push(revision);
    return action.revision === saved.revision;
  } } } };
  try {
    const save = authority.commit(revision, batch).then(next => { revision = next.revision; });
    const focus = authority.current(revision);
    await new Promise(done => setTimeout(done, 10));
    assert.deepEqual(focusChecks, []);
    resolve(saved);
    await save;
    assert.equal(await focus, false);
    assert.deepEqual(focusChecks, [saved.revision]);
    assert.equal(await authority.current(revision), true);
  } finally {
    delete globalThis.window;
  }
});
