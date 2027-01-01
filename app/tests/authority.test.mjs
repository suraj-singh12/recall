import assert from "node:assert/strict";
import test from "node:test";
import { browserAuthority } from "../src/browser-authority.ts";
import { derive, open, seal } from "../library.mjs";
import { before, batch, saved, deleted } from "./authority-fixtures.mjs";

const pass = "synthetic-only";
test("shared fixture, atomic retry, stale writer, deletion, restart and recovery", async () => {
  let box = await seal(before.library, await derive(pass));
  let refuse = false;
  const storage = Promise.resolve(async (expected, next) => {
    if (next) {
      if (refuse || expected?.iv !== box?.iv) throw Error("Write refused");
      box = structuredClone(next);
    }
    return structuredClone(box);
  });
  const app = browserAuthority(storage);
  assert(await app.exists());
  await assert.rejects(app.unlock("wrong"), { code: "credentials" });
  const initial = await app.unlock(pass);
  assert.deepEqual(initial.library, before.library);
  initial.library.events.push(batch[0]); // Renderer cannot mutate the authority.
  const rev = initial.revision;
  for (const patch of [
    { account: "other" }, { device: "other" }, { target: "missing" },
    { day: "2027-01-02" }, { data: "YQ==" }, { hash: "bad" },
  ]) {
    await assert.rejects(app.commit(rev, [batch[0], { ...batch[1], ...patch }]), { code: "invalid" });
    assert(await app.current(rev));
  }
  refuse = true;
  await assert.rejects(app.commit(rev, batch), { code: "storage" });
  assert.deepEqual((await open(box, pass)).lib, before.library);
  refuse = false;
  const post = BroadcastChannel.prototype.postMessage;
  let result;
  try {
    BroadcastChannel.prototype.postMessage = () => { throw Error("Signal failed"); };
    result = await app.commit(rev, batch);
  } finally {
    BroadcastChannel.prototype.postMessage = post;
  }
  assert.deepEqual(result.library, saved.library);
  assert.notEqual(result.revision, rev);
  const backup = structuredClone(box);
  assert.deepEqual(await app.commit(result.revision, batch), result);
  assert.deepEqual(box, backup);
  await assert.rejects(app.commit(result.revision, [{ ...batch[0], name: "changed" }]),
    { code: "conflict" });
  await assert.rejects(app.commit(rev, batch), { code: "stale" });
  await assert.rejects(app.restore(result.revision, backup, pass), { code: "invalid" });
  const other = browserAuthority(storage);
  const second = await other.unlock(pass);
  await assert.rejects(app.deleteMemory(result.revision, "child"), { code: "invalid" });
  const cleared = await app.deleteMemory(result.revision, "root");
  assert.deepEqual(cleared.library, deleted.library);
  assert.equal(await other.current(second.revision), false);
  await assert.rejects(other.exportBackup(second.revision), { code: "stale" });
  await assert.rejects(other.exportOriginal(second.revision, "root"), { code: "stale" });
  await assert.rejects(other.deleteMemory(second.revision, "root"), { code: "stale" });
  await app.lock();
  await assert.rejects(app.commit(cleared.revision, batch), { code: "locked" });
  const restart = browserAuthority(storage);
  assert.deepEqual(await restart.unlock(pass), cleared);
  const restored = await restart.restore(cleared.revision, backup, pass);
  assert.deepEqual(restored.library, saved.library);
  assert.deepEqual((await open(box, pass)).lib, saved.library);
});
