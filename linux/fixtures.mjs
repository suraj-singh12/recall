// Synthetic renderer fixture. The same IDs and bytes are reused on retry.
export const library = { account: "a", device: "d", events: [] };
import batch from "./batch.json" with { type: "json" };
export { batch };
export const before = { library, revision: "r1" };
export const saved = { library: { ...library, events: batch }, revision: "r2" };
export const deleted = { library, revision: "r3" };
