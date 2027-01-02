import { decode } from "../app/library.mjs";
import { createRoot } from "react-dom/client";
import { App } from "../app/src/app";
import type { Authority } from "../app/authority.mjs";
import { authority } from "./bridge.mjs";
import "../app/style.css";
import "./webkit.css";

// Only this trusted entrypoint selects native IPC. Never import browser-authority.
// WebKit can recreate File wrappers when assigning input.files. Bind provenance
// to this input, position and content digest, never just a filename.
const dropped = new WeakMap<HTMLInputElement, Map<number, string>>();
const native: Authority = {
  ...authority,
  commit(revision, events) {
    // Shared Capture emits picker events in FileList order before pasted items.
    const input = document.querySelector<HTMLInputElement>('form#save input[type="file"]');
    const hashes = input && dropped.get(input);
    let index = 0;
    return authority.commit(revision, events.map(event => {
      if (event.source !== "Upload") return event;
      return hashes?.get(index++) === event.hash
        ? { ...event, source: "Drop" } : event;
    }));
  },
};
createRoot(document.getElementById("app")!).render(<App authority={native} />);

function openCapture() {
  if (document.querySelector('[role="dialog"],dialog[open]')) return false;
  const capture = document.querySelector<HTMLButtonElement>("button.capture-button");
  if (!capture || capture.disabled) return false;
  capture.click();
  return true;
}

window.addEventListener("keydown", (event) => {
  if (event.ctrlKey && event.shiftKey && event.code === "KeyN" &&
      !event.repeat && openCapture()) event.preventDefault();
});

// A cold launch must wait for explicit authentication. A recovered draft
// or another open dialog takes priority over the requested new capture.
const afterUnlock = new MutationObserver(() => {
  if (!document.querySelector("button.capture-button")) return;
  afterUnlock.disconnect();
  // Wait for the shared unlock transaction to release its busy guard.
  requestAnimationFrame(openCapture);
});
function requestCapture() {
  if (document.querySelector("button.capture-button")) openCapture();
  else afterUnlock.observe(document.getElementById("app")!, {childList: true, subtree: true});
}
window.addEventListener("recall-capture", requestCapture);
if (window.__RECALL_CAPTURE_ON_LAUNCH__) requestCapture();

// Tauri holds the dropped paths. Only an open, editable capture can claim
// the one-shot selection. No path is supplied by the renderer.
type DroppedFile = { name: string; mime: string; data: string; hash: string };
window.addEventListener("recall-drop", async () => {
  const input = document.querySelector<HTMLInputElement>('form#save input[type="file"]');
  if (!input || input.disabled) return;
  try {
    const files = await window.__TAURI__.core.invoke<DroppedFile[]>("take_drop", {});
    if (!input.isConnected || input.disabled) return;
    const combined = new DataTransfer();
    for (const file of Array.from(input.files ?? [])) combined.items.add(file);
    const hashes = dropped.get(input) ?? new Map<number, string>();
    for (const {name, mime, data, hash} of files) {
      const file = new File([decode(data)], name, {type: mime});
      hashes.set(combined.items.length, hash);
      combined.items.add(file);
    }
    input.files = combined.files;
    if (!dropped.has(input)) {
      input.addEventListener("change", () => hashes.clear());
    }
    dropped.set(input, hashes);
  } catch {
    if (input.isConnected) window.alert("Could not attach the drop. Choose readable local files up to 8 MiB each.");
  }
});
