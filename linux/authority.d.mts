import type { CaptureEvent, Envelope, Library } from "../app/library.mjs";

// Opaque revision changes after each durable mutation. No key in UI state.
export type ExportOutcome = "saved" | "cancelled" | "started";
export type AuthorityError = Error & { code: "stale" | "invalid" | "storage" | "busy" | "capacity" | "credentials" | "conflict" | "locked" };
export type Snapshot = { library: Library; revision: string };
export interface Authority {
  exists(): Promise<boolean>;
  create(password: string): Promise<Snapshot>;
  unlock(password: string): Promise<Snapshot>;
  lock(): Promise<void>;
  commit(revision: string, events: CaptureEvent[]): Promise<Snapshot>;
  deleteMemory(revision: string, root: string): Promise<Snapshot>;
  restore(revision: string | null, backup: Envelope, password: string): Promise<Snapshot>;
  exportBackup(revision: string): Promise<ExportOutcome>;
  exportOriginal(revision: string, id: string): Promise<ExportOutcome>;
  // Recheck on focus. Discard the entire view if the revision is stale.
  subscribe?(invalidate: () => void): () => void;
  current(revision: string): Promise<boolean>;
}
