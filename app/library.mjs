const utf = new TextEncoder();
export const limit = 32 * 1024 * 1024;
export const encode = (bytes) => bytes.toBase64();
export const decode = (data) =>
  Uint8Array.fromBase64(data, { lastChunkHandling: "strict" });
export const digest = async (bytes) =>
  new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)).toHex();
const random = (size) => crypto.getRandomValues(new Uint8Array(size));
const id = () => crypto.randomUUID();
export const day = (d) =>
  new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
export const empty = () => ({ account: id(), device: id(), events: [] });
function check(ok) {
  if (!ok) throw Error("Invalid library or capture.");
}
export async function capture(
  library,
  target,
  bytes,
  name,
  mime,
  source,
  kind,
  now = new Date(),
) {
  check(bytes.length > 0 && bytes.length <= 8 * 1024 * 1024);
  return {
    id: id(),
    account: library.account,
    device: library.device,
    target,
    at: now.toISOString(),
    day: day(now),
    time: now.toTimeString().slice(0, 5),
    name,
    mime,
    source,
    kind,
    hash: await digest(bytes),
    data: encode(bytes),
  };
}
export function append(lib, event) {
  check(lib.account === event.account);
  const prior = lib.events.find((e) => e.id === event.id);
  if (prior) {
    if (JSON.stringify(prior) !== JSON.stringify(event))
      throw Error("Conflicting retry.");
    return false;
  }
  if (event.target !== null)
    check(
      lib.events.some(
        (e) =>
          e.id === event.target && e.target === null && e.day === event.day,
      ),
    );
  lib.events.push(event);
  return true;
}
export const group = (event) => event.target ?? event.id;
// Remove the root and all its children together, regardless of view filters.
export function withoutMemory(lib, root) {
  check(lib.events.some((e) => e.id === root && e.target === null));
  return { ...lib, events: lib.events.filter((e) => group(e) !== root) };
}
export const content = (e) =>
  ["Note", "Link"].includes(e.kind)
    ? new TextDecoder().decode(decode(e.data))
    : e.name;
const normalize = (value) => value.normalize().toLowerCase();
export function exactQuery(query) {
  const terms = [...new Set(normalize(query).trim().split(/\s+/u).filter(Boolean))];
  // Terms may span visible fields, but never leak across captures in one memory.
  return (event, deviceLabel = "") => {
    if (!terms.length) return true;
    const metadata = normalize([
      event.day, event.time, event.kind, event.source, event.device, deviceLabel,
      event.name, event.mime,
    ].join(" "));
    let body;
    return terms.every(term => {
      if (metadata.includes(term)) return true;
      if (event.kind !== "Note" && event.kind !== "Link") return false;
      body ??= normalize(content(event));
      return body.includes(term);
    });
  };
}
export function matches(event, query) {
  return exactQuery(query)(event);
}
async function validate(lib) {
  check(
    typeof lib.account === "string" &&
      typeof lib.device === "string" &&
      Array.isArray(lib.events),
  );
  await validateBatch({ ...lib, events: [] }, lib.events);
}
export async function validateBatch(prior, events) {
  const copy = { ...prior, events: [...prior.events] };
  for (const e of events) {
    check(
      [
        "id",
        "device",
        "at",
        "day",
        "time",
        "name",
        "mime",
        "source",
        "hash",
        "data",
      ].every((k) => typeof e[k] === "string"),
    );
    check(
      ["Photo", "Voice", "File", "Note", "Link"].includes(e.kind) &&
        /^\d{4}-\d\d-\d\d$/.test(e.day) &&
        /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e.time) &&
        Number.isFinite(Date.parse(e.at)),
    );
    const bytes = decode(e.data);
    check(bytes.length > 0 && bytes.length <= 8 * 1024 * 1024);
    check((await digest(bytes)) === e.hash && append(copy, e));
  }
}
export async function derive(password, salt = encode(random(16))) {
  check(decode(salt).length === 16);
  const base = await crypto.subtle.importKey(
    "raw",
    utf.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: decode(salt), iterations: 600000 },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
  return { salt, key };
}
function params(iv) {
  return { name: "AES-GCM", iv, additionalData: utf.encode("Recall.local.v1") };
}
export async function seal(lib, { key, salt }) {
  const data = utf.encode(JSON.stringify(lib));
  if (data.length > limit)
    throw Error("Local library limit reached. Export a backup. Nothing saved.");
  const iv = random(12);
  const cipher = await crypto.subtle.encrypt(params(iv), key, data);
  return {
    version: 1,
    salt,
    iv: encode(iv),
    cipher: encode(new Uint8Array(cipher)),
  };
}
export async function open(box, password) {
  try {
    check(
      box.version === 1 &&
        decode(box.iv).length === 12 &&
        box.cipher.length < limit * 1.34,
    );
    const keys = await derive(password, box.salt);
    const plain = await crypto.subtle.decrypt(
      params(decode(box.iv)),
      keys.key,
      decode(box.cipher),
    );
    const lib = JSON.parse(new TextDecoder().decode(plain));
    await validate(lib);
    return { lib, keys };
  } catch {
    throw Error("Wrong passphrase or damaged backup. Nothing changed.");
  }
}
export async function store() {
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open("recall-local", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("vault");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  // Compare and swap inside the same serialized transaction. Only completion is a receipt.
  return function transact(expected, next) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction("vault", next ? "readwrite" : "readonly", {
        durability: "strict",
      });
      const vault = tx.objectStore("vault");
      const req = vault.get(1);
      tx.oncomplete = () => resolve(next ?? req.result);
      let stale = false;
      tx.onabort = () =>
        reject(
          Error(
            !stale
              ? "Storage unavailable or full. Nothing saved."
              : "Library changed in another tab. Reload before saving.",
          ),
        );
      req.onsuccess = () => {
        if (!next) return;
        if (
          req.result?.iv !== expected?.iv ||
          req.result?.salt !== expected?.salt
        ) {
          stale = true;
          tx.abort();
          return;
        }
        try {
          vault.put(next, 1);
        } catch {
          tx.abort();
        }
      };
    });
  };
}
