"""Near you, makers you follow, and what we know about a maker.   python3 tools/app-tests/near.py [port]"""
import pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parents[2]; P = sys.argv[1] if len(sys.argv) > 1 else "8903"; A = f"http://127.0.0.1:{P}/app/?nointake"
srv = subprocess.Popen([sys.executable, "-m", "http.server", P], cwd=R / "public", stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1); bad = []
def ok(x, why):
    if not x: bad.append(why)
try:
  with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block", timezone_id="Asia/Kolkata", reduced_motion="reduce"); c.route("**/*", lambda r: r.continue_() if f"127.0.0.1:{P}" in r.request.url else r.abort())
    g = c.new_page(); er = []; g.on("pageerror", lambda e: er.append(str(e))); g.goto(A); g.wait_for_selector("#near form")
    def to(u): g.evaluate("u => { location.hash = u }", u); g.wait_for_timeout(300)
    wide = lambda: g.evaluate("document.documentElement.scrollWidth <= innerWidth")
    g.locator("#near").scroll_into_view_if_needed(); g.screenshot(path="/tmp/n0.png"); g.fill("#nrd", "zzzz"); g.click("#near button"); g.wait_for_timeout(500); ok("don't know" in g.inner_text("#nrm"), "an unknown place is said")
    g.fill("#nrd", "bikaner"); g.click("#near button"); g.wait_for_timeout(600); t = g.inner_text("#view"); ok("Rangsutra" in t and "Makers in Bikaner" in t, "the district's own maker"); ok(wide(), "no sideways scroll"); g.screenshot(path="/tmp/n1.png", full_page=True)
    to("#/"); g.wait_for_timeout(400); ok("Bikaner is known for" in g.inner_text("#near"), "the first page knows"); g.locator("#near").scroll_into_view_if_needed(); g.screenshot(path="/tmp/n2.png")
    to("#/m/rangsutra"); t = g.inner_text("#view"); ok("We have read" in t and "Been to their workshop" in t, "both halves shown"); g.locator(".trust").scroll_into_view_if_needed(); g.screenshot(path="/tmp/n3.png"); g.click("[data-fol]"); ok(g.get_attribute("[data-fol]", "aria-pressed") == "true", "follow is pressed")
    to("#/following"); ok("Rangsutra" in g.inner_text("#view"), "in the list"); g.evaluate("localStorage.setItem('zeroing:makers', JSON.stringify({rangsutra: '2026-12-01'}))"); to("#/"); ok("New from makers you follow" in g.inner_text("#view"), "new things come up")
    to("#/m/indso"); ok("works with this brand" in g.inner_text(".trust") and "We have not" not in g.inner_text(".trust"), "our own link is said")
    to("#/near"); g.click("[data-nearoff]"); g.wait_for_timeout(200); g.fill("#nrd", "Nicobars"); g.click(".nearf button"); g.wait_for_timeout(400); ok("don't have a maker" in g.inner_text("#view"), "an empty district asks for one"); g.screenshot(path="/tmp/n4.png")
    g.evaluate("localStorage.setItem('z:lang','hi')"); g.reload(); g.wait_for_timeout(900); t = g.inner_text("#view"); ok("आपके" in t or "जाना जाता" in t, "Hindi"); g.screenshot(path="/tmp/n5.png"); ok(not er, str(er))
finally: srv.kill()
print("near:", "ok" if not bad else bad); sys.exit(bool(bad))
