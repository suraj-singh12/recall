import type { CaptureEvent } from "./library.mjs";
export function orderEvents(
  events: CaptureEvent[],
  searching: boolean,
): CaptureEvent[];
export function captureTime(event: CaptureEvent, searching: boolean): string;
export function groupTime(events: CaptureEvent[], searching: boolean): string;
