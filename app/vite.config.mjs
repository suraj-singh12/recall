import { defineConfig } from "vite";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
export default defineConfig({
  base: "./",
  esbuild: { jsx: "automatic" },
  build: { target: "es2024", sourcemap: false },
  plugins: [
    {
      name: "recall-offline-shell",
      apply: "build",
      generateBundle(_options, bundle) {
        const files = Object.keys(bundle)
          .filter((name) => !name.endsWith(".map"))
          .sort();
        const hash = createHash("sha256").update(
          readFileSync(new URL("./index.html", import.meta.url)),
        );
        for (const name of files) {
          const asset = bundle[name];
          hash
            .update(name)
            .update(asset.type === "chunk" ? asset.code : asset.source);
        }
        const version = "08-" + hash.digest("hex").slice(0, 12);
        const shell = [
          ...new Set([
            "./",
            "./index.html",
            ...files.map((name) => "./" + name),
          ]),
        ];
        this.emitFile({
          type: "asset",
          fileName: "sw.js",
          source: `const shell = ${JSON.stringify(shell)}.map(path => new URL(path, self.registration.scope).href);
const prefix = "recall-shell-" + self.registration.scope + "-";
const version = prefix + ${JSON.stringify(version)};
self.oninstall = event => event.waitUntil(caches.open(version).then(cache => cache.addAll(shell.map(url => new Request(url,{cache:"reload"})))));
self.onactivate = event => event.waitUntil((async()=>{for(const key of await caches.keys()){if(key.startsWith(prefix)&&key!==version)await caches.delete(key);if(key==="recall-shell-01"){const legacy=await caches.open(key);for(const path of ["./","./index.html","./style.css","./library.mjs","./order.mjs","./app.mjs","./icons.js"])await legacy.delete(new URL(path,self.registration.scope).href);if(!(await legacy.keys()).length)await caches.delete(key);}}})());
self.onfetch = event => {if(event.request.method==="GET"&&shell.includes(event.request.url))event.respondWith(caches.open(version).then(cache=>cache.match(event.request)).then(hit=>hit||fetch(event.request)));};`,
        });
      },
    },
  ],
});
