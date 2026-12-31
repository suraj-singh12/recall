const shell = [
  "./",
  "./index.html",
  "./style.css",
  "./library.mjs",
  "./app.mjs",
  "./icons.js",
].map((path) => new URL(path, self.registration.scope).href);
const version = "recall-shell-01";
self.oninstall = (event) =>
  event.waitUntil(caches.open(version).then((cache) => cache.addAll(shell)));
self.onfetch = (event) => {
  if (event.request.method === "GET" && shell.includes(event.request.url))
    event.respondWith(
      caches
        .open(version)
        .then((cache) => cache.match(event.request))
        .then((hit) => hit || fetch(event.request)),
    );
};
