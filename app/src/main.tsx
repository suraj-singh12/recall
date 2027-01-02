import { createRoot } from "react-dom/client";
import { App } from "./app";
import { browserAuthority } from "./browser-authority";
import "../style.css";

const authority = browserAuthority();
createRoot(document.getElementById("app")!).render(<App browser authority={authority} />);
navigator.serviceWorker?.register("./sw.js").catch(() => {
  const notice = document.getElementById("notice");
  if (notice) notice.textContent = "Offline reopening unavailable.";
});
