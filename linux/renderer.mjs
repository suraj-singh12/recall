import { build } from "../app/node_modules/vite/dist/node/index.js";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve("../app");
function swap(code, pattern, replacement) {
  const next = code.replace(pattern, replacement);
  if (code === next) throw Error("Shared renderer contract changed: " + pattern);
  return next;
}

await build({
  root, configFile: false, base: "./",
  esbuild: { jsx: "automatic" },
  build: { outDir: resolve("dist"), emptyOutDir: true, target: "es2024" },
  plugins: [{
    name: "recall-native",
    enforce: "pre",
    transformIndexHtml(html) {
      return swap(html, "connect-src 'self'", "connect-src 'self' ipc: http://ipc.localhost");
    },
    transform(code, id) {
      if (id === resolve(root, "library.mjs")) {
        return swap(code, /export async function store\(\) \{[\s\S]*$/, readFileSync("store.mjs", "utf8"));
      }
      if (id === resolve(root, "src/ui.tsx")) return swap(code, "This browser", "This device");
      if (id !== resolve(root, "src/app.tsx")) return;
      code = swap(code, /navigator\.serviceWorker[\s\S]*?unavailable\."\)\);/, "");
      code = swap(code, /Only in this browser[\s\S]*?everything here\./, "Stored on this device. Keep your passphrase and an encrypted backup.");
      code = swap(code, /browser\. Export regularly;[\s\S]*?your library\./, "Linux library. Export an encrypted backup regularly.");
      return swap(code, "Check site permissions.", "Check library permissions.");
    }
  }]
});
