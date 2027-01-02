import assert from "node:assert/strict";
import test from "node:test";
import { browserAuthority } from "../src/browser-authority.ts";
import { derive, seal } from "../library.mjs";
import { saved } from "./authority-fixtures.mjs";

const pass = "synthetic-first-run";
function fixture() {
  let box, refuse = false, failRead = false;
  const storage = Promise.resolve(async (expected, next) => {
    if (next) {
      if (refuse || expected?.iv !== box?.iv || expected?.salt !== box?.salt)
        throw Error("Write refused");
      box = structuredClone(next);
    } else if (failRead) throw Error("Read unavailable");
    return structuredClone(box);
  });
  return {
    authority: () => browserAuthority(storage),
    box: () => structuredClone(box),
    refuse: (value, read = false) => { refuse = value; failRead = read; },
  };
}

test("first-run create and restore races are stale, never replace the winner", async () => {
  const backup = await seal(saved.library, await derive(pass));
  for (const operation of ["create", "restore"]) {
    const db = fixture(), first = db.authority(), stale = db.authority();
    assert.equal(await first.exists(), false);
    assert.equal(await stale.exists(), false);
    const winner = await first.create(pass), original = db.box();
    await assert.rejects(
      operation === "create" ? stale.create(pass) : stale.restore(null, backup, pass),
      { code: "stale" },
    );
    assert.deepEqual(db.box(), original);
    assert.equal(await stale.exists(), true);
    assert.deepEqual(await stale.unlock(pass), winner);
  }
});

test("first-run create and restore storage failures remain retryable storage errors", async () => {
  const backup = await seal(saved.library, await derive(pass));
  for (const operation of ["create", "restore"]) {
    for (const unavailableRead of [false, true]) {
      const db = fixture(), app = db.authority();
      const write = () => operation === "create"
        ? app.create(pass)
        : app.restore(null, backup, pass);
      db.refuse(true, unavailableRead);
      await assert.rejects(write(), { code: "storage" });
      assert.equal(db.box(), undefined);
      db.refuse(false);
      assert.equal(await app.exists(), false);
      const result = await write();
      assert.equal(result.library.events.length, operation === "create" ? 0 : 2);
      assert.deepEqual(await db.authority().unlock(pass), result);
    }
  }
});
