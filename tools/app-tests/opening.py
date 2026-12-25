"""A page made before midnight on 1 January, read after it. Also: the phone menu holds the keyboard, and pages with forms note no clicks by themselves. Run after build.py, app_build.mjs and page_rules.py."""
import pathlib, re, sys
from playwright.sync_api import sync_playwright
B = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8830"; PUB = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else pathlib.Path(__file__).resolve().parents[2] / "public"); bad = []; ok = lambda c, m: c or bad.append(m)
OLD, NEW = r"early look|Until then|opens its doors", r"One thing\. One name\."
with sync_playwright() as p:
    b = p.chromium.launch()
    for when, day in (("2026-12-31T18:29:50Z", False), ("2026-12-31T18:30:05Z", True), ("2027-01-09T06:00:00Z", True)):
        for w in (390, 1280):
            c = b.new_context(viewport={"width": w, "height": 800}, service_workers="block"); c.route("**/*", lambda r: r.continue_() if B in r.request.url else r.abort()); g = c.new_page(); er = []; g.on("pageerror", lambda e: er.append(str(e))); g.on("console", lambda m: "Content Security" in m.text and "script" in m.text and er.append(m.text[:160]))
            g.clock.set_fixed_time(when); g.add_init_script("window.cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())for(const s of e.sources||[])if(s.node?.closest?.('.app-door,.hf-inner,.nav'))cls+=e.value}).observe({type:'layout-shift',buffered:true})")
            g.goto(B + "/index.html"); g.wait_for_timeout(600); t = g.inner_text("body"); n = f"{when} at {w}: "
            ok(bool(re.search(OLD, t)) != day, n + "the early words"); ok(bool(re.search(NEW, t)) == day, n + "the opening words"); ok(g.locator("section#app").count() == 1, n + f"{g.locator('section#app').count()} doors"); ok(g.locator(".hf-inner .actions a").count() == 2, n + "buttons in the hero"); ok((g.locator("header .nav a[title^='Zeroing, the app']").count() == 1) == day, n + "the app in the header")
            ok(not g.evaluate("!!document.querySelector('template[data-day]')") or not day, n + "something still asleep"); ok(g.evaluate("cls") < .03, n + f"it jumps {g.evaluate('cls')}"); ok(not er, n + f"{er[:2]}"); c.close()
    # Tab stays in the open menu, and the page comes back when it shuts
    c = b.new_context(viewport={"width": 390, "height": 800}, service_workers="block"); c.route("**/*", lambda r: r.continue_() if B in r.request.url else r.abort()); g = c.new_page(); g.goto(B + "/index.html"); g.wait_for_timeout(300); g.click("#menu-open"); out = set()
    for _ in range(40): g.keyboard.press("Tab"); out.add(g.evaluate("(a => a === document.body ? 'end' : a.closest('#overlay') ? 'menu' : a.closest('main') ? 'the page behind' : a.closest('#head') ? 'the header behind' : 'end')(document.activeElement)"))
    ok(not [x for x in out if "behind" in x], f"Tab reaches {out}"); g.keyboard.press("Escape"); ok(g.evaluate("document.activeElement.id === 'menu-open' && !document.querySelector('main').inert"), "shut: back where it was")
    # what someone typed stays out of the counts
    g.goto(B + "/sell.html"); g.wait_for_timeout(400); g.fill("#mk-form [name=name]", "Blue towel"); ok("towel" in g.evaluate("document.getElementById('mk-send').href") and g.evaluate("!!document.getElementById('mk-send').closest('.ph-no-capture')"), "the email link holds words and is not marked"); c.close(); b.close()
for f in PUB.glob("*.html"):
    t = f.read_text(encoding="utf-8")
    if re.search(r'<form(?![^>]*data-form="newsletter")|<textarea', t) and "posthog.init" in t: ok("autocapture:false" in t, f"{f.name} has a form and notes clicks by itself")
    ok("url:a.href" not in t, f"{f.name} counts a whole address")
print("opening: ok" if not bad else "opening:\n  " + "\n  ".join(bad)); sys.exit(bool(bad))
