// Keeps the app and the last list on the phone, so it opens on a slow train. Always asks for the newest first.
const NAME = "zeroing-v8", B = "../boot/";
const FILES = ["./", "index.html", "app.css", "lists.js", "app.js", "hi.js", "own.json", "abroad.json", "facts.json", "crafts.json", "write.js", "manifest.webmanifest", "icon-192.png", B + "guides-core.js", B + "shelves.js", B + "prices.js", B + "catalog.json", B + "brands/brands.json", B + "twelve.json", B + "fonts/anek-latin-wght.woff2", B + "fonts/bricolage-wght.woff2", B + "fonts/instrument-serif-italic.woff2"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(NAME).then((c) => Promise.allSettled(FILES.map((f) => c.add(new Request(f, { cache: "reload" }))))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("zeroing-") && k !== NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return; const plain = u.origin + u.pathname;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then((r) => { if (r.ok && r.status === 200) { const c0 = r.clone(), copy = c0.redirected ? new Response(c0.body, { status: 200, headers: c0.headers }) : c0; e.waitUntil(caches.open(NAME).then((c) => c.put(plain, copy)).catch(() => {})); } return r; })
    .catch(() => caches.match(plain).then((r) => r || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
