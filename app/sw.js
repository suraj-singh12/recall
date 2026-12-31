const shell = [
  "./",
  "./index.html",
  "./style.css",
  "./library.mjs",
  "./order.mjs",
  "./app.mjs",
  "./icons.js",
].map((path) => new URL(path, self.registration.scope).href);
const prefix = "recall-shell-" + self.registration.scope + "-";
const version = prefix + "07";
self.oninstall = (event) =>
  event.waitUntil(
    caches
      .open(version)
      .then((cache) =>
        cache.addAll(shell.map((url) => new Request(url, { cache: "reload" }))),
      ),
  );
// Activate only after the old clients close. Never remove other apps' caches.
self.onactivate = (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== version) await caches.delete(key);
        if (key === "recall-shell-01") {
          const legacy = await caches.open(key);
          for (const url of shell) await legacy.delete(url);
          if (!(await legacy.keys()).length) await caches.delete(key);
        }
      }
    })(),
  );
self.onfetch = (event) => {
  if (event.request.method === "GET" && shell.includes(event.request.url))
    event.respondWith(
      caches
        .open(version)
        .then((cache) => cache.match(event.request))
        .then((hit) => hit || fetch(event.request)),
    );
};
