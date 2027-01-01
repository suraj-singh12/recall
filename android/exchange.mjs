// Dedicated synthetic emulator only. No secrets, fixtures or APKs leave the workspace.
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { append, capture, derive, empty, open, seal } from "../app/library.mjs";

const app = "org.recall.local";
function adb(args, input) {
  return execFileSync("adb", ["-e", ...args], { input, maxBuffer: 16 * 1024 ** 2 });
}
assert.equal(adb(["shell", "getprop", "ro.kernel.qemu"]).toString().trim(), "1");
function put(name, input) {
  adb(["shell", "-T", "run-as", app, "sh", "-c", "'cat > files/" + name + "'"], input);
}
function run(mode) {
  const output = adb(["shell", "am", "instrument", "-w", "-e", "mode", mode,
    "-e", "class", app + ".RecoveryTest#exchange",
    app + ".test/androidx.test.runner.AndroidJUnitRunner"]).toString();
  assert.match(output, mode === "interrupt" ? /Process crashed/ : /OK \(1 test\)/);
}
const password = "é東京" + crypto.randomUUID();
const lib = empty();
const text = new TextEncoder().encode("École Καλημέρα");
const root = await capture(lib, null, text, "note.txt", "text/plain", "Browser input", "Note");
append(lib, root);
const binary = new Uint8Array(1100000);
for (let i = 0; i < binary.length; i++) binary[i] = i % 256;
append(lib, await capture(lib, root.id, binary, "fixture.bin", "application/octet-stream", "Upload", "File"));
const box = await seal(lib, await derive(password));
adb(["shell", "run-as", app, "mkdir", "-p", "files"]);
try {
  put("test-password", password);
  put("input.enc", JSON.stringify(box));
  run("interrupt");
  run("import");
  const exported = adb(["exec-out", "run-as", app, "cat", "files/output.enc"]);
  const restored = (await open(JSON.parse(exported), password)).lib;
  assert.equal(restored.account, lib.account);
  assert.notEqual(restored.device, lib.device);
  assert.deepEqual(restored.events.slice(0, 2), lib.events);
  assert.equal(restored.events.length, 3);
  assert.equal(restored.events[2].device, restored.device);
  assert.equal(Buffer.from(restored.events[2].data, "base64").toString(), "Android résumé");
  console.log("PASS: v1 app → Android → app, interrupted restore, binary fidelity, Unicode, retry");
} finally {
  adb(["shell", "run-as", app, "rm", "-f", ...["test-password", "input.enc", "output.enc",
    "before", "in-transaction"].map(name => "files/" + name)]);
}
