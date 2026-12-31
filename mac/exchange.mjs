// Pass the approved browser library module and the disposable test directory.
import fs from "node:fs";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const { append, capture, open, seal } = await import(pathToFileURL(process.argv[2]));
const dir = process.argv[3];
const { lib, keys } = await open(
  JSON.parse(fs.readFileSync(dir + "/backup.recall")), "synthetic-東京-only",
);
assert.equal(lib.events[0].target, null);
assert.equal(lib.events.length, 2);
assert.deepEqual([...Buffer.from(lib.events[1].data, "base64")], [0, 255, 42]);
const event = await capture(lib, lib.events[0].id, new TextEncoder().encode("browser append"),
  "Note", "text/plain", "Browser", "Note");
append(lib, event);
fs.writeFileSync(dir + "/browser.recall", JSON.stringify(await seal(lib, keys)), {flag:"wx"});
console.log("PASS Mac backup opened using browser library");
