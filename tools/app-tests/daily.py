"""Guess the district, and the record of a thing.   python3 tools/app-tests/daily.py [port]"""
import json, pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parents[2]; P = sys.argv[1] if len(sys.argv) > 1 else "8904"; A = f"http://127.0.0.1:{P}/app/?nointake"
srv = subprocess.Popen([sys.executable, "-m", "http.server", P], cwd=R / "public", stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1); bad = []
def ok(x, why):
    if not x: bad.append(why)
F = {(x[0], x[1]) for x in json.loads((R / "public/boot/india/find.json").read_text())}; D = json.loads((R / "public/app/daily.json").read_text())["days"]
ok(len(D) == 31 and all(len(d) == 5 for d in D), "31 days of five"); ok(all(tuple(i.split("/")) in F for d in D for q in d for i in [q["a"], *q["w"]]), "every district is on the map"); ok(all(len({q["a"], *q["w"]}) == 4 for d in D for q in d), "four different choices")
try:
  with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={"width": 360, "height": 780}, service_workers="block", timezone_id="Asia/Kolkata", reduced_motion="reduce"); c.route("**/*", lambda r: r.continue_() if f"127.0.0.1:{P}" in r.request.url else r.abort())
    g = c.new_page(); er = []; g.on("pageerror", lambda e: er.append(str(e))); g.goto(A + "#/daily"); g.wait_for_selector("[data-dg]"); wide = lambda: g.evaluate("document.documentElement.scrollWidth <= innerWidth")
    g.screenshot(path="/tmp/d0.png")
    for k in range(5):
        ok(g.locator("[data-dg]").count() == 4, f"four choices, {k}"); g.locator("[data-dg]").nth(k % 4).click(); ok(g.locator("[data-dg].ok").count() == 1, "the answer is shown"); ok(wide(), "no sideways scroll")
        if k == 1: g.screenshot(path="/tmp/d1.png"); g.reload(); g.wait_for_selector("[data-dg]"); ok("3 of 5" in g.inner_text("#view"), "carries on after a reload")
        else: g.click("[data-dnext]")
    t = g.inner_text("#view"); ok("You got" in t and "tomorrow" in t, "the end"); g.screenshot(path="/tmp/d2.png"); g.evaluate("location.hash='#/'"); g.wait_for_timeout(400); ok("See today's answers" in g.inner_text(".dcard"), "the first page knows")
    for i in ["rangsutra-gurez-indigo-wool-phiren", "indso-orange-gel-with-advanced-vitamin-c"]:
        g.evaluate("i => { const x = ZApp.list.items.find(y => y.gid === i) || ZApp.list.items.find(y => y.brand === (i.startsWith('indso') ? 'Indso' : 'Rangsutra')); location.hash = '#/t/' + x.gid }", i); g.wait_for_timeout(400); ok(g.locator('a[href^="#/record/"]').count() >= 1, "a way in from the thing"); g.locator('a[href^="#/record/"]').first.click(); g.wait_for_timeout(400); t = g.inner_text("#view"); ok("Where this came from" in t and "Last read" in t and "undefined" not in t and "[object" not in t, "the record is whole: " + i); ok(wide(), "record fits"); g.screenshot(path=f"/tmp/r-{i[:4]}.png", full_page=True)
    n = g.evaluate("""async () => { let bad = []; for (const i of ZApp.list.items.filter((_, k) => k % 9 === 0)) { location.hash = '#/record/' + i.gid; await new Promise(r => setTimeout(r, 12)); const t = document.querySelector('#view').innerText; if (/undefined|NaN|\\[object|Invalid/.test(t) || !/Where this came from/.test(t)) bad.push(i.gid) } return bad }"""); ok(not n, f"records that read badly: {n[:5]}")
    g.evaluate("localStorage.setItem('z:lang','hi')"); g.evaluate("location.hash='#/daily'"); g.reload(); g.wait_for_timeout(900); ok("आपने 5 में से" in g.inner_text("#view"), "Hindi"); ok(not er, str(er))
finally: srv.kill()
print("daily and record:", "ok" if not bad else bad); sys.exit(bool(bad))
