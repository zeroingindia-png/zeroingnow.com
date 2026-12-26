"""The Zeroing app, tried by many different visitors and on many kinds of screen. Run after tools/app_build.mjs.
   python3 tools/app-tests/run.py [how many]     needs: pip install playwright, and a server for public/ on port 8830 (started here if missing)"""
import json, os, pathlib, subprocess, sys, time, urllib.request
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]; PUBLIC = ROOT / "public"; URL = "http://127.0.0.1:8830/app/"; N = int(sys.argv[1]) if len(sys.argv) > 1 else 2000
srv = None
try: urllib.request.urlopen(URL, timeout=2)
except Exception: srv = subprocess.Popen([sys.executable, "-m", "http.server", "8830"], cwd=PUBLIC, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
bad = []
def quiet(c):  # no shop pictures and no engine in a test: the drawn stand-ins and a pretend answer are enough
    c.route("**/*", lambda r: r.continue_() if r.request.url.startswith("http://127.0.0.1:8830/") else r.fulfill(status=200, content_type="application/json", body='{"counted":true,"n":7}') if "/api/want" in r.request.url else r.abort())
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(bypass_csp=True, viewport={"width": 390, "height": 844}, timezone_id="Asia/Kolkata", service_workers="block", reduced_motion="reduce"); quiet(c); pg = c.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.goto(URL + "?nointake"); pg.wait_for_function("window.ZApp && ZApp.list")
    links = [f.stem for f in (PUBLIC / "app" / "t").glob("*.html")]; pg.evaluate((ROOT / "tools/app-tests/people.js").read_text() + "; window.crowd = crowd;"); t = time.time(); pg.set_default_timeout(1200000)
    r = pg.evaluate("([n, l]) => crowd(n, new Set(l))", [N, links]); print(f"{N} visitors in {time.time() - t:.0f} s"); print("  ".join(f"{k}: {v[0]} fine, {v[1]} not" for k, v in r["tally"].items())); print("steps:", json.dumps(r["steps"]))
    for f in r["faults"][:40]: print(f"  {f['n']:>4} × {f['what']}   e.g. {f['eg']}")
    bad += r["faults"]; bad += errs; print("page errors:", errs[:5]); c.close()
    # the same pages on many screens
    PAGES = ["#/", "#/find", "#/find?q=sari", "#/find?q=zzzz", "#/t/kumbhi-kagaz-water-hyacinth-journal", "#/t/indso-calm-skin-duo-white-tea-gel-ashwagandha-gel", "#/store", "#/bag", "#/orders", "#/shop", "#/find?d=home&k=rugs", "#/craft", "#/craft/ajrakh", "#/time", "#/promise", "#/makers", "#/m/kumbhi-kagaz", "#/m/anahad-foundation", "#/from/Assam", "#/saved", "#/slow", "#/slow/kani", "#/how", "#/nowhere"]
    def screens(name, w, h, js="", **o):
        init = o.pop("init", ""); c = b.new_context(bypass_csp=True, viewport={"width": w, "height": h}, service_workers="block", **o); quiet(c)
        if init: c.add_init_script(init)
        pg = c.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e))); pg.goto(URL + "?nointake"); pg.wait_for_function("window.ZApp && ZApp.list")
        if js: pg.evaluate(js)
        for u in PAGES:
            pg.evaluate("u => { history.replaceState({k: 'x'}, '', u); ZApp.draw(); const t = document.querySelector('button[data-turn]'); }", u); pg.wait_for_timeout(30)
            for turned in (0, 1):
                if turned:
                    if not pg.evaluate("() => { const t = document.querySelector('button[data-turn]'); t?.click(); return !!t; }"): break
                    pg.wait_for_timeout(30)
                x = pg.evaluate("""() => { const W = document.documentElement.clientWidth, o = []; if (document.documentElement.scrollWidth > W + 1) o.push('page wider than the screen by ' + (document.documentElement.scrollWidth - W)); const inRail = (e) => e.closest('.rail,.chips,.gal,.thumbs'); for (const e of document.querySelectorAll('#view a, #view button, #view h1, #view h2, #view h3, #view dd, #view p, .top a, .top input, .top select, .tabs a')) { if (inRail(e) || e.closest('[inert]') || e.closest('.sr') || !e.getClientRects().length) continue; const r = e.getBoundingClientRect(); if (r.width && (r.right > W + 2 || r.left < -2)) o.push('off the edge: ' + e.tagName + ' ' + e.textContent.trim().slice(0, 40)); if (/^(A|BUTTON|SELECT|INPUT)$/.test(e.tagName) && !e.closest('p,dd,h3,dt,.pc,span') && r.height && r.height < 40) o.push('small to tap: ' + e.textContent.trim().slice(0, 40) + ' ' + Math.round(r.height)); } return o.slice(0, 4); }""")
                for i in x: bad.append(f"{name} {u}{' (turned)' if turned else ''}: {i}")
        for e in er: bad.append(f"{name}: {e}")
        c.close()
    hi = "localStorage.setItem('z:lang','hi')"
    for s in [("small phone", 320, 568), ("phone", 390, 844), ("wide phone", 430, 932), ("tablet", 768, 1024), ("laptop", 1280, 800), ("big screen", 1920, 1080), ("phone sideways", 740, 360)]: screens(*s)
    screens("phone, big text", 390, 844, "document.documentElement.style.fontSize = '200%'"); screens("small phone, big text", 320, 568, "document.documentElement.style.fontSize = '160%'"); screens("laptop, big text", 1280, 800, "document.documentElement.style.fontSize = '200%'")
    screens("phone in Hindi", 360, 740, init=hi); screens("laptop in Hindi", 1280, 800, init=hi); screens("phone in the dark, Singapore", 390, 844, color_scheme="dark", timezone_id="Asia/Singapore"); screens("Jakarta", 360, 780, timezone_id="Asia/Jakarta"); screens("saving switched off", 390, 844, init="Object.defineProperty(window, 'localStorage', { get() { throw new Error('no'); } })")
    # no internet after the first visit; no list at all; a very slow start
    c = b.new_context(bypass_csp=True, viewport={"width": 390, "height": 844}); pg = c.new_page(); pg.goto(URL + "?nointake"); pg.wait_for_function("window.ZApp && ZApp.list"); pg.evaluate("navigator.serviceWorker.ready.then(() => 1)"); pg.wait_for_timeout(2500); c.set_offline(True); pg.goto(URL + "#/find?q=tea"); pg.reload(); pg.wait_for_timeout(1500)
    if not pg.evaluate("document.querySelectorAll('.grid .pc').length"): bad.append("offline after a first visit: nothing shows")
    c.close(); c = b.new_context(bypass_csp=True, viewport={"width": 390, "height": 844}, service_workers="block"); c.route("**/catalog.json*", lambda r: r.abort()); pg = c.new_page(); pg.goto(URL); pg.wait_for_timeout(1200)
    if "didn't load" not in pg.inner_text("#view"): bad.append("no list: no plain message")
    c.unroute("**/catalog.json*"); pg.click("[data-act=again]"); pg.wait_for_timeout(1500)
    if not pg.query_selector(".today"): bad.append("no list: trying again does not work")
    c.close(); b.close()
if srv: srv.terminate()
w = [x for x in bad if isinstance(x, str)]; print(f"\nscreens and bad days: {len(w)} to fix"); [print("  -", x) for x in w[:40]]
sys.exit(1 if bad else 0)
