import type { CaptureEvent, Envelope, Library } from "../app/library.mjs";

// Opaque revision changes after each durable mutation. No key in UI state.
export type Snapshot = { library: Library; revision: string };
export interface Authority {
  exists(): Promise<boolean>;
  create(password: string): Promise<Snapshot>;
  unlock(password: string): Promise<Snapshot>;
  lock(): Promise<void>;
  commit(revision: string, events: CaptureEvent[]): Promise<Snapshot>;
  deleteMemory(revision: string, root: string): Promise<Snapshot>;
  restore(revision: string | null, backup: Envelope, password: string): Promise<Snapshot>;
  exportBackup(revision: string): Promise<void>;
  exportOriginal(revision: string, id: string): Promise<void>;
  // Recheck on focus. Discard the entire view if the revision is stale.
  current(revision: string): Promise<boolean>;
}
