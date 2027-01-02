export type Kind = "Note" | "Link" | "Photo" | "File" | "Voice";
export interface CaptureEvent {
  id: string;
  account: string;
  device: string;
  target: string | null;
  at: string;
  day: string;
  time: string;
  name: string;
  mime: string;
  source: string;
  kind: Kind;
  hash: string;
  data: string;
}
export interface Library {
  account: string;
  device: string;
  events: CaptureEvent[];
}
export interface Envelope {
  version: number;
  salt: string;
  iv: string;
  cipher: string;
}
export interface Keys {
  salt: string;
  key: CryptoKey;
}
export interface Store {
  (): Promise<Envelope | undefined>;
  (expected: Envelope | undefined, next: Envelope): Promise<Envelope>;
}
export const limit: number;
export function empty(): Library;
export function day(d: Date): string;
export function capture(
  library: Library,
  target: string | null,
  bytes: Uint8Array,
  name: string,
  mime: string,
  source: string,
  kind: Kind,
  now?: Date,
): Promise<CaptureEvent>;
export function append(library: Library, event: CaptureEvent): boolean;
export function withoutMemory(lib: Library, root: string): Library;
export function group(event: CaptureEvent): string;
export function content(event: CaptureEvent): string;
export function exactQuery(query: string): (event: CaptureEvent, deviceLabel?: string) => boolean;
export function matches(event: CaptureEvent, query: string): boolean;
export function decode(data: string): Uint8Array<ArrayBuffer>;
export function derive(password: string, salt?: string): Promise<Keys>;
export function seal(library: Library, keys: Keys): Promise<Envelope>;
export function open(
  box: Envelope,
  password: string,
): Promise<{ lib: Library; keys: Keys }>;
export function store(): Promise<Store>;
export function validateBatch(prior: Library, events: CaptureEvent[]): Promise<void>;
