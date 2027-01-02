import { createRoot } from "react-dom/client";
import { App } from "../app/src/app";
import type { Authority } from "../app/authority.mjs";
import { authority } from "./bridge.mjs";
import "../app/style.css";
import "./webkit.css";

// Only this trusted entrypoint selects native IPC. Never import browser-authority.
const native: Authority = authority;
createRoot(document.getElementById("app")!).render(<App authority={native} />);

window.addEventListener("keydown", (event) => {
  if (event.ctrlKey && event.shiftKey && event.code === "KeyN" &&
      !event.repeat && !document.querySelector('[role="dialog"],dialog[open]')) {
    const capture = document.querySelector<HTMLButtonElement>("button.capture-button");
    if (capture && !capture.disabled) {
      event.preventDefault();
      capture.click();
    }
  }
});
