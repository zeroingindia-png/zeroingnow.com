// Keeps the app and the last list on the phone, so it opens on a slow train. Always asks for the newest first.
const NAME = "zeroing-v36", B = "../boot/";
const FILES = ["./", "index.html", "app.css", "lists.js", "gallery.js", "names.js", "names.json", "promise.js", "store.js", "join.js", "app.js", "hi.js", "own.json", "abroad.json", "facts.json", "crafts.json", "ask.json", "write.js", "say.js", "need.css", B + "need.js", B + "india/find.json", B + "india/makers.json", B + "india/see.js", B + "inside.js", "manifest.webmanifest", "icon-192.png", B + "guides-core.js", B + "shelves.js", B + "why.js", B + "sift.js", B + "sift.css", B + "talk.js", B + "talk.css", B + "console.js", B + "prices.js", B + "catalog.json", B + "brands/brands.json", B + "twelve.json", B + "fonts/anek-latin-wght.woff2", B + "fonts/bricolage-wght.woff2", B + "fonts/instrument-serif-italic.woff2"];
// "no-cache" asks "has it changed?", under the very address the page used, so what the first visit has just brought is not paid for twice
const clean = (r) => (r.redirected ? new Response(r.body, { status: 200, headers: r.headers }) : r); // a page reached through a redirect can still open offline
self.addEventListener("install", (e) => e.waitUntil(Promise.all([caches.open(NAME), fetch("index.html", { cache: "no-cache" }).then((r) => r.text()).then((t) => /app\.js(\?v=[\w-]+)/.exec(t)?.[1] || "", () => "")]).then(([c, v]) => Promise.allSettled(FILES.map((f) => fetch(new Request(/\.(js|json)$|^app\.css$/.test(f) ? f + v : f, { cache: "no-cache" })).then((r) => (r.ok ? c.put(f, clean(r)) : 0))))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("zeroing-") && k !== NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return; const plain = u.origin + u.pathname;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then((r) => { if (r.ok && r.status === 200) { const copy = clean(r.clone()); e.waitUntil(caches.open(NAME).then((c) => c.put(plain, copy)).catch(() => {})); } return r; })
    .catch(() => caches.match(plain).then((r) => r || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
