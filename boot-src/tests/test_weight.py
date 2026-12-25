"""The first visit is paid for once: the part that keeps the app on the phone must not download again what the page has just brought.
   python3 tests/test_weight.py [folder to serve] [path] [most KB the keeping may add]   (the Zeroing app is checked with the same file)"""
import gzip, hashlib, http.server, pathlib, sys, threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[1] / "app").resolve(); PATH = sys.argv[2] if len(sys.argv) > 2 else "/"; MOST = int(sys.argv[3]) if len(sys.argv) > 3 else 380
LOG, KEPT = [], {}
class H(http.server.SimpleHTTPRequestHandler):  # as a real host does it: small, with a fingerprint, and "not changed" when it hasn't
    protocol_version = "HTTP/1.1"
    def __init__(self, *a): super().__init__(*a, directory=str(ROOT))
    def log_message(self, *a): pass
    def do_GET(self):
        f = pathlib.Path(self.translate_path(self.path)); f = f / "index.html" if f.is_dir() else f
        if not f.exists(): self.send_response(404); self.send_header("content-length", "0"); self.end_headers(); return
        if f not in KEPT: d = f.read_bytes(); z = f.suffix not in (".woff2", ".png", ".webp", ".jpg"); KEPT[f] = (gzip.compress(d, 6) if z else d, z, '"' + hashlib.md5(d).hexdigest() + '"')
        d, z, tag = KEPT[f]; same = self.headers.get("if-none-match") == tag; LOG.append((self.path.split("?")[0], 0 if same else len(d))); self.send_response(304 if same else 200); self.send_header("etag", tag); self.send_header("cache-control", "public, max-age=0, must-revalidate")
        if same: self.end_headers(); return
        self.send_header("content-type", self.guess_type(str(f))); self.send_header("content-length", str(len(d))); z and self.send_header("content-encoding", "gzip"); self.end_headers(); self.wfile.write(d)
s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); s.daemon_threads = True; threading.Thread(target=s.serve_forever, daemon=True).start(); U = f"http://127.0.0.1:{s.server_port}{PATH}"
def visit(p, sw):
    LOG.clear(); b = p.chromium.launch(args=["--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1"]); c = b.new_context(viewport={"width": 390, "height": 800}, is_mobile=True, service_workers=sw); g = c.new_page(); g.goto(U)
    if sw == "allow": g.evaluate("navigator.serviceWorker.ready.then(() => 1)")
    g.wait_for_timeout(5000); n = g.evaluate("caches.keys().then(async (k) => (await Promise.all(k.map(async (x) => (await (await caches.open(x)).keys()).length))).reduce((a, b) => a + b, 0))"); b.close(); return list(LOG), n
with sync_playwright() as p: (a, _), (z, kept) = visit(p, "block"), visit(p, "allow")
kb = lambda l: round(sum(x[1] for x in l) / 1024); had = {x[0] for x in a}; again = {}
for f, n in z:
    if n and f in had: again[f] = again.get(f, 0) + 1
twice = sorted(f for f, n in again.items() if n > 1); assert kept > 25, f"only {kept} files kept"
assert not twice and kb(z) - kb(a) <= MOST, f"first visit {kb(a)} KB, and keeping it adds {kb(z) - kb(a)} KB; brought twice: {twice}"
print(f"weight: ok, {kb(a)} KB to open, {kb(z) - kb(a)} KB more to keep {kept} files")
