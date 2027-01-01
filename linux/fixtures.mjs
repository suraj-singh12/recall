// Synthetic renderer fixture. The same IDs and bytes are reused on retry.
export const library = { account: "a", device: "d", events: [] };
const note = {
  id: "root", account: "a", device: "d", target: null,
  at: "2027-01-01T10:00:00.000Z", day: "2027-01-01", time: "10:00",
  name: "Note", mime: "text/plain", source: "Typed", kind: "Note",
  hash: "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  data: "YWJj",
};
export const batch = [note, { ...note, id: "child", target: "root" }];
export const before = { library, revision: "r1" };
export const saved = { library: { ...library, events: batch }, revision: "r2" };
export const deleted = { library, revision: "r3" };
