// Always asks for the newest files, so old styles never meet new code.
// Keeps the app shell on the phone so Boot opens instantly and uses little data. Checks always go online.
const SHELL = "boot-v101";
const FILES = ["./", "index.html", "app.js", "guides-core.js", "why.js", "shelves.js", "sift.js", "sift.css", "talk.js", "talk.css", "reviews.js", "reviews.css", "intake.js", "account.js", "pass.js", "inside.js", "prices.js", "today.js", "shorts.js", "help.html", "help.js", "bought.html", "bought.js", "khata.html", "khata.js", "khata.css", "good.js", "console.js", "look.html", "look.js", "twelve.html", "twelve.js", "sale.html", "sale.js", "links.html", "makers.js", "play.js", "profile.js", "mixes.js", "shell.css", "creators.html", "creators.js", "workshops.html", "workshops.js", "creator-list.js", "shorts.json", "lens.js", "topcat.js","stories.js","stories.json", "i18n.js", "consent.js", "how.html", "config.js", "safe.js", "catalog.json", "manifest.webmanifest", "icon-192.png", "icon-512.png", "zeroing-mark.png", "apple-touch-icon.png", "fonts/anek-latin-wght.woff2", "fonts/bricolage-wght.woff2", "fonts/instrument-serif-italic.woff2", "fonts/satoshi-900.woff2", "fonts/general-sans-500.woff2", "fonts/general-sans-600.woff2", "fonts/rupee-400.woff2", "fonts/hind-400.woff2", "fonts/hind-600.woff2"];
// "no-cache" asks "has it changed?", under the very address the page used, so what the first visit has just brought is not paid for twice
const clean = (r) => (r.redirected ? new Response(r.body, { status: 200, headers: r.headers }) : r); // a page reached through a redirect can still open offline
self.addEventListener("install", (e) => e.waitUntil(caches.open(SHELL).then((c) => Promise.all(FILES.map((f) => fetch(new Request(/\.(js|css)$/.test(f) ? f + "?v=" + SHELL.replace(/\D/g, "") : f, { cache: "no-cache" })).then((r) => { if (!r.ok) throw new Error(f); return c.put(f, clean(r)); })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("boot-") && k !== SHELL).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then((r) => { if (r.status === 200 && (!u.search || /^\?v=\d+$/.test(u.search))) { const copy = clean(r.clone()); caches.open(SHELL).then((c) => c.put(u.origin + u.pathname, copy)).catch(() => {}); } return r; }) // never keep an error page, or a copy per search
    .catch(() => caches.match(u.origin + u.pathname).then((r) => r || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
