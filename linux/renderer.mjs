import { build } from "../app/node_modules/vite/dist/node/index.js";
import { resolve } from "node:path";

const root = resolve("../app");
function swap(code, pattern, replacement) {
  const next = code.replace(pattern, replacement);
  if (code === next) throw Error("Shared renderer contract changed: " + pattern);
  return next;
}

await build({
  root, configFile: false, base: "./",
  resolve: {alias: {
    "/src/main.tsx": resolve("native.tsx"),
    "react-dom": resolve(root, "node_modules/react-dom"),
    "react": resolve(root, "node_modules/react"),
  }},
  esbuild: { jsx: "automatic" },
  build: { outDir: resolve("dist"), emptyOutDir: true, target: "es2024" },
  plugins: [{
    name: "recall-native", enforce: "pre",
    transformIndexHtml(html) {
      return swap(html, "connect-src 'self'", "connect-src 'self' ipc: http://ipc.localhost");
    },
    generateBundle(_, bundle) {
      const ids = [...this.getModuleIds()];
      if (!ids.includes(resolve("native.tsx")) ||
          ids.some(id => /\/src\/(browser-authority\.ts|main\.tsx)$/.test(id)))
        throw Error("Wrong desktop entrypoint");
      for (const asset of Object.values(bundle))
        if (asset.type === "chunk" && /indexedDB|serviceWorker|PBKDF2/.test(asset.code))
          throw Error("Browser storage leaked into native build");
    }
  }]
});
