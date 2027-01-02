import { build } from "../app/node_modules/vite/dist/node/index.js";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve("../app");
function swap(code, pattern, replacement) {
  const next = code.replace(pattern, replacement);
  if (code === next) throw Error("Shared renderer contract changed: " + pattern);
  return next;
}

// Temporary Linux-only build adapter for the pinned renderer until #29 exposes injection.
function adapt(code, id) {
  if (id === resolve(root, "style.css"))
    return code + readFileSync("webkit.css", "utf8");
  if (id === resolve(root, "library.mjs"))
    return swap(code, /async function validate[\s\S]*$/, "");
  if (id === resolve(root, "src/ui.tsx")) return swap(code, "This browser", "This device");
  if (id === resolve(root, "src/capture.tsx")) {
    code = swap(code, "Browser input", "Linux input");
    code = swap(code, 'pasted.includes(file) ? "Paste" : "Upload"', 'dropped.current.has(file) ? "Drop" : pasted.includes(file) ? "Paste" : "Picker"');
    code = swap(code, "const input = useRef", "const dropped = useRef(new WeakSet()); const input = useRef");
    code = swap(code, 'id="save"', `id="save"
      onDragOver={e => e.preventDefault()}
      onDrop={e => {
        e.preventDefault();
        if (busy || frozen) return;
        const files = Array.from(e.dataTransfer.files);
        files.forEach(file => dropped.current.add(file));
        setPasted(prev => [...prev, ...files]);
      }}`);
    code = swap(code, "limit, seal", "limit");
    code = swap(code, "commit(next, sealed,", "commit(next, attempt.current,");
    return swap(code, /sealed = await seal\(next, keys\);/g, "");
  }
  if (id === resolve(root, "src/detail.tsx")) {
    if (code.includes("const [confirming, setConfirming]"))
      return swap(code, "this browser profile", "this device");
    code = swap(code, "export function Detail({", "export function Detail({ saveOriginal, removeMemory,");
    return swap(code, /<a\s+className="secondary original-download"[\s\S]*?<\/a>/,
      `<Button icon="file" className="secondary" onClick={() => saveOriginal(e.id)}>Save original</Button>
       <button className="secondary" onClick={() => removeMemory(e.target ?? e.id)}>Delete memory</button>`);
  }
  if (id !== resolve(root, "src/app.tsx")) return;
  code = swap(code, /import \{\s+day,[\s\S]*?from "..\/library.mjs";/,
    'import { day, group, limit } from "../library.mjs";\nimport {authority} from "recall-authority";');
  code = swap(code, /store\(\)[\s\S]*?setBox\(saved\);/,
    "authority.exists().then(saved => { if (alive) { setBox(saved);");
  code = swap(code, /navigator\.serviceWorker[\s\S]*?unavailable\."\)\);/, "");
  code = swap(code, /Only in this browser[\s\S]*?everything here\./, "Stored on this device. Keep your passphrase and an encrypted backup.");
  code = swap(code, /browser\. Export regularly;[\s\S]*?your library\./, "Linux library. Export an encrypted backup regularly.");
  code = swap(code, "const message = e instanceof", `if (e?.code === "stale" || e?.code === "locked") {
          forget();
          authority.lock().catch(() => {});
          toast("Library changed. Unlock again to refresh.");
          return;
        }
        const message = e instanceof`);
  code = swap(code, "Check site permissions.", "Check library permissions.");
  if (code.includes("async function persist(")) {
    code = swap(code, /async function persist[\s\S]*?(?=async function unlock)/, "");
    code = swap(code, /remove=\{\(root\) => run[\s\S]*?(?=overview=)/, "remove={root => removeMemory(root, true)} ");
  } else {
    code = swap(code, "<Detail", "<Detail removeMemory={removeMemory} saveOriginal={id => run(() => authority.exportOriginal(keys, id))}");
  }
  code = swap(code, /async function unlock[\s\S]*?(?=function updateTheme)/, readFileSync("session.inc","utf8"));
  return swap(code, /setDialog\(null\);\s+setLib\(undefined\);\s+setKeys\(undefined\);\s+resetView\(\);\s+\}\}/,
    "forget(); run(() => authority.lock()); }}");
}

const injected = existsSync(resolve(root, "authority.d.mts"));
await build({
  root, configFile: false, base: "./",
  resolve: {alias: injected ? {
    "/src/main.tsx": resolve("native.tsx"),
    "react-dom": resolve(root, "node_modules/react-dom"),
    "react": resolve(root, "node_modules/react"),
  } : {"recall-authority": resolve("bridge.mjs")}},
  esbuild: { jsx: "automatic" },
  build: { outDir: resolve("dist"), emptyOutDir: true, target: "es2024" },
  plugins: [{
    name: "recall-native", enforce: "pre", transform: injected ? undefined : adapt,
    transformIndexHtml(html) {
      return swap(html, "connect-src 'self'", "connect-src 'self' ipc: http://ipc.localhost");
    },
    generateBundle(_, bundle) {
      const ids = [...this.getModuleIds()];
      if (injected && (!ids.includes(resolve("native.tsx")) ||
          ids.some(id => /\/src\/(browser-authority\.ts|main\.tsx)$/.test(id))))
        throw Error("Wrong desktop entrypoint");
      for (const asset of Object.values(bundle))
        if (asset.type === "chunk" && /indexedDB|serviceWorker|PBKDF2/.test(asset.code))
          throw Error("Browser storage leaked into native build");
    }
  }]
});
