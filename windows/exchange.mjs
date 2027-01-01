// Run after TrialTests.exe with its synthetic output directory.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { open, seal, capture, append, decode, content } from "../app/library.mjs";

const dir = process.argv[2];
const pass = "Synthetic · नमस्ते · 123";
const box = JSON.parse(await readFile(join(dir, "native.recall"), "utf8"));
const { lib, keys } = await open(box, pass);
assert.equal(lib.events.length, 2);
const [root, binary] = lib.events;
assert.equal(root.target, null);
assert.equal(content(root), "Café 東京 🌱");
assert.equal(binary.target, root.id);
assert.deepEqual(decode(binary.data), Uint8Array.from({ length: 256 }, (_, i) => i));
assert.equal(append(lib, binary), false);
const item = await capture(lib, null, new TextEncoder().encode("From JS · 東京"),
  "Note", "text/plain", "Browser", "Note");
assert(append(lib, item));
const next = await seal(lib, keys);
assert.notEqual(next.iv, box.iv);
await writeFile(join(dir, "javascript.recall"), JSON.stringify(next), { flag: "wx" });
console.log("PASS integrated JS authenticated Windows backup, exact bytes and retry. Wrote three events.");
