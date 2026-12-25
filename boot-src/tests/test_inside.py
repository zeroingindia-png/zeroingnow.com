"""Installed as an app, our own pages open over it with a Back button and never show the browser's bar. In a tab, links stay links. Needs SITE, a built copy of the website with Boot in it."""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
root = os.environ.get("SITE", "")
if not root: print("inside: skipped, no website copy here"); sys.exit(0)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p):
        q = super().translate_path(p); return q if os.path.exists(q) else q + ".html" if os.path.exists(q + ".html") else q
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8881), functools.partial(H, directory=root)); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = "http://127.0.0.1:8881"
with sync_playwright() as p:
    b = p.chromium.launch()
    for start, link, home in (("/boot/", "legal", "/boot/"), ("/app/", "../legal.html", "/app/"), ("/boot/", "../app/", "/boot/")):
        for app in (True, False):
            c = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block"); c.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
            if app: c.add_init_script("window.ZNative={drops:()=>Promise.resolve(false)}")
            g = c.new_page(); errs = []; g.on("pageerror", lambda e: errs.append(str(e))); g.goto(B + start); g.wait_for_timeout(1500); was = g.url  # noqa: B023
            href = link if link.startswith("..") else "https://zeroingnow.com/" + link
            g.evaluate("(h)=>{const a=document.createElement('a');a.href=h;a.textContent='x';a.id='tt';a.style.cssText='position:fixed;top:0;left:0;z-index:99999;padding:20px;background:#fff';document.body.append(a)}", href)
            g.click("#tt"); g.wait_for_timeout(1500)
            if not app: assert g.locator("dialog.over").count() == 0; c.close(); continue
            assert g.locator("dialog.over[open]").count() == 1, (start, link); f = g.frames[-1]; f.wait_for_load_state(); assert f.locator("h1").first.inner_text(), "the page is really there"; assert home in g.url
            if link == "legal": g.screenshot(path="/tmp/inside.png")
            g.click("dialog.over .x"); g.wait_for_timeout(500); assert g.locator("dialog.over").count() == 0 and g.url == was, (g.url, was)
            g.click("#tt"); g.wait_for_timeout(900); g.go_back(); g.wait_for_timeout(700); assert g.locator("dialog.over").count() == 0 and g.url == was, ("back", g.url)
            g.click("#tt"); g.wait_for_timeout(1200); g.frames[-1].evaluate(f"location.href='{home}'"); g.wait_for_timeout(1800); assert g.locator("dialog.over").count() == 0 and home in g.url, "a link home goes home"
            assert not errs, errs; c.close()
    b.close()
print("inside: ok")
