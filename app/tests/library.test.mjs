import test from "node:test";
import assert from "node:assert/strict";
import {
  empty,
  withoutMemory,
  append,
  capture,
  derive,
  seal,
  open,
  matches,
  limit,
} from "../library.mjs";
const make = (l, target = null) =>
  capture(
    l,
    target,
    new TextEncoder().encode("Café 東京"),
    "note.txt",
    "text/plain",
    "Browser input",
    "Note",
  );
test("exact retries are idempotent, deliberate saves distinct and target immutable", async () => {
  const l = empty(),
    first = await make(l);
  assert(append(l, first));
  assert.equal(append(l, structuredClone(first)), false);
  const second = await make(l, first.id);
  assert(append(l, second));
  assert.throws(() => append(l, { ...second, target: null }));
  assert.throws(() => append(empty(), first));
  assert.throws(() =>
    append(l, { ...second, id: "changed", day: "2020-01-02" }),
  );
  assert.throws(() =>
    append(l, { ...first, id: "changed", target: "missing" }),
  );
  assert.equal(l.events.length, 2);
  assert(matches(first, "CAFE\u0301"));
  assert(matches(first, first.day));
});
test("new nonce per snapshot, original digest verified even with valid encryption", async () => {
  const l = empty(),
    keys = await derive("synthetic");
  append(l, await make(l));
  const a = await seal(l, keys),
    b = await seal(l, keys);
  assert.notEqual(a.iv, b.iv);
  assert.deepEqual((await open(a, "synthetic")).lib, l);
  l.events[0].hash = "wrong";
  await assert.rejects(open(await seal(l, keys), "synthetic"));
});
test("refuse oversized writes", async () => {
  const l = empty();
  await assert.rejects(capture(l, null, new Uint8Array(8388609)));
  await assert.rejects(
    seal({ ...l, events: ["a".repeat(limit)] }, await derive("synthetic")),
    /limit/,
  );
});
test("invalid display times and empty originals are refused during recovery", async () => {
  const l = empty(),
    keys = await derive("synthetic");
  const item = await make(l);
  append(l, item);
  for (const time of ["24:00", "10:99", "<img>"]) {
    item.time = time;
    await assert.rejects(open(await seal(l, keys), "synthetic"));
  }
  item.time = "00:00";
  item.data = "";
  item.hash = await (await import("../library.mjs")).digest(new Uint8Array());
  await assert.rejects(open(await seal(l, keys), "synthetic"));
});

test("memory deletion preserves unrelated originals and old backup", async () => {
  const l = empty(), keys = await derive("synthetic");
  const root = await make(l), keep = await make(l);
  const child = await make(l, root.id);
  for (const event of [root, keep, child]) append(l, event);
  const backup = await seal(l, keys);
  assert.throws(() => withoutMemory(l, child.id));
  const next = withoutMemory(l, root.id);
  assert.throws(() => withoutMemory(next, root.id));
  assert.equal(l.events.length, 3);
  const restored = await open(await seal(next, keys), "synthetic");
  assert.deepEqual(restored.lib.events, [keep]);
  assert.deepEqual((await open(backup, "synthetic")).lib, l);
  assert.deepEqual(withoutMemory(next, keep.id).events, []);
});

test("exact tokens combine source, day, time and text within one capture", async () => {
  const item = await make(empty());
  assert(matches(item, `  input  ${item.day} 東京 CAFE\u0301  ${item.time} `));
  assert(matches(item, "text/plain note.txt"));
  assert(!matches(item, "東京 missing"));
  assert(!matches(item, "2026-02-31"));
  assert(matches(item, " "));
});
