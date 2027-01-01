// Generate encrypted synthetic fixtures with the integrated browser implementation.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { append, capture, derive, empty, open, seal, decode } from '../../app/library.mjs';

const out = process.argv[2];
if (!out || process.argv.length !== 3) throw Error('Usage: node generate.mjs NEW_OUTPUT_DIRECTORY');
const password = 'Recall synthetic conformance only';
const MiB = 1024 * 1024;
const library = empty();
const note = await capture(library, null, new TextEncoder().encode('Café 東京'),
  'note.txt', 'text/plain', 'Synthetic qualification', 'Note');
assert(append(library, note));
const bytes = Uint8Array.from({ length: 3 * MiB }, (_, i) => i % 251);
const oversized = await capture(library, note.id, bytes,
  'large.bin', 'application/octet-stream', 'Synthetic qualification', 'File');
const small = await capture(library, note.id, bytes.slice(0, 4096),
  'small.bin', 'application/octet-stream', 'Synthetic qualification', 'File');
for (const event of [oversized, small]) {
  // Capture calls can straddle local midnight: preserve a valid same-day fixture.
  event.day = note.day;
  event.at = note.at;
  event.time = note.time;
}
const fixtures = {};
for (const [name, event] of [['oversized', oversized], ['compatible', small]]) {
  const copy = structuredClone(library);
  assert(append(copy, event));
  assert.equal(append(copy, structuredClone(event)), false);
  assert.throws(() => append(copy, { ...event, name: 'conflict.bin' }));
  const size = Buffer.byteLength(JSON.stringify(copy));
  assert(size < 6 * MiB, 'Fixture must isolate per-original limit');
  const box = await seal(copy, await derive(password));
  const wire = JSON.stringify(box);
  assert(Buffer.byteLength(wire) < 10 * MiB, 'Fixture must fit Android envelope');
  const restored = (await open(JSON.parse(wire), password)).lib;
  assert.deepEqual(restored, copy);
  assert.deepEqual(decode(restored.events[1].data), bytes.slice(0, event === oversized ? 3 * MiB : 4096));
  fixtures[name] = wire;
  console.log(`PASS browser v1 ${name}: original ${decode(event.data).length}, payload ${size}, envelope ${Buffer.byteLength(wire)} bytes; exact roundtrip and retry`);
}
await mkdir(out, { mode: 0o700 }); // Refuse an existing directory; never overwrite a backup.
for (const [name, wire] of Object.entries(fixtures)) {
  await writeFile(join(out, `${name}.enc`), wire, { flag: 'wx', mode: 0o600 });
}
