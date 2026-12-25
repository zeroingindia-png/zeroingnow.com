"""Say what you need, in a real browser: the 95 sentences against the ordinary search, then the screen itself.
   python3 tools/app-tests/need.py [port, 8901]     needs the zeroing-boot checkout beside this one (or ZBOOT=path) for the sentences"""
import json, os, pathlib, subprocess, sys, time, urllib.parse
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parents[2]; P = sys.argv[1] if len(sys.argv) > 1 else "8901"; A = f"http://127.0.0.1:{P}/app/?nointake&day=20447"
BOOT = next(d for d in [os.environ.get("ZBOOT"), R.parent / "wt-next-boot", R.parent / "zeroing-boot"] if d and (pathlib.Path(d) / "tests/fixtures/need.mjs").exists())
S = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", f"import('{BOOT}/tests/fixtures/need.mjs').then(m => console.log(JSON.stringify([...m.SENTENCES, ...m.LATER])))"]))
srv = subprocess.Popen([sys.executable, "-m", "http.server", P], cwd=R / "public", stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1); bad = []
def ok(x, why):
    if not x: bad.append(why)
q = urllib.parse.quote
JUDGE = """([w, sel]) => { const L = [...document.querySelectorAll(sel)].slice(0, 3).map((a) => ZApp.list.items.find((i) => '#/t/' + i.gid === a.getAttribute('href'))).filter(Boolean), bad = { leather: /\\bleather/i, wool: /\\b(wool|cashmere)/i, silk: /\\bsilk/i, peanut: /peanut/i, plastic: /plastic/i };
  if (w.none) return !L.length; if (w.asks && !w.on) return !!document.querySelector('.nq'); if (!L.length) return false; if (sel.startsWith('.nres') && /We don't have|Nothing like that/.test(document.querySelector('.nres .info')?.textContent || '')) return true; return L.every((i) => (!w.on || w.on.split(' ').includes(Shelves.shelfOf(i).join('/'))) && (!w.max || i.price <= w.max * 1.5) && !(w.max && L.every((x) => x.price > w.max)) && !(w.not && bad[w.not]?.test(i.name))); }"""
try:
  with sync_playwright() as p:
    b = p.chromium.launch()
    def page(w=390, h=844, init="", **o):
        c = b.new_context(viewport={"width": w, "height": h}, service_workers="block", timezone_id="Asia/Kolkata", reduced_motion="reduce", **o); c.route("**/*", lambda r: r.continue_() if f"127.0.0.1:{P}" in r.request.url else r.abort())
        if init: c.add_init_script(init)
        g = c.new_page(); g.er = []; g.on("pageerror", lambda e: g.er.append(str(e))); g.goto(A + "#/need"); g.wait_for_selector("#nt"); return c, g
    def to(g, u): g.evaluate("u => { location.hash = u }", u); g.wait_for_timeout(120)
    c, g = page(); new = old = 0; miss = []; to(g, "#/need?q=tea"); g.wait_for_selector(".nres")
    for t, w in S:
        to(g, "#/need?q=" + q(t)); a = g.evaluate(JUDGE, [w, ".nres .trio h3 a"]); to(g, "#/find?q=" + q(t)); o = g.evaluate(JUDGE, [w, "#view .grid .pc > a"]); new += a; old += o
        if not a: miss.append(t)
    print(f"{len(S)} sentences. Say what you need: {new}. The ordinary search: {old}."); ok(new == len(S), f"not right: {miss}"); ok(new > old, "no better than the search")
    # typing, chips, the question, a remembered district, the words for an assistant
    to(g, "#/need"); g.fill("#nt", "wedding gift for my sister from our own district under 2,000"); g.press("#nt", "Enter"); g.wait_for_selector(".nres"); ok(g.locator(".nres .trio li").count() == 3, "three things"); ok(g.locator(".nq #nd").count() == 1, "asks the district")
    g.fill("#nd", "zzzz"); g.click(".nq button"); ok("don't know" in g.inner_text("#ndm"), "says when a place isn't known"); g.fill("#nd", "Kutch"); g.click(".nq button"); g.wait_for_timeout(200); ok("From Kutch" in g.inner_text(".nchs"), "the district becomes a part"); ok("Kutch" in g.inner_text(".nres"), "and is answered")
    ok(g.evaluate("localStorage.getItem('zeroing:home')") == '"gujarat/kutch"', "the district is kept on the phone"); g.select_option("#n-u", "5000"); g.wait_for_timeout(200); ok("₹5,000" in g.inner_text(".nchs"), "the budget can be changed"); g.select_option("#n-w", "-"); g.wait_for_timeout(200); ok("sister" not in g.inner_text(".nchs"), "a part can be taken off")
    t = g.text_content(".nbr pre"); ok("What I need: wedding gift" in t and "Maker's page: https://" in t and "Use only" in t, "the words for an assistant"); to(g, "#/need?q=mere+zile+ka+kuch"); ok(g.locator(".nq").count() == 0 and "Kutch" in g.inner_text(".nchs"), "the district is remembered")
    to(g, "#/need?q=" + q("छाता चाहिए")); ok("don't have" in g.inner_text(".nres"), "says so when we don't have it"); g.click("[data-tell=missing]"); ok(g.input_value("#tl") == "छाता चाहिए", "the wish is carried into the form"); g.keyboard.press("Escape")
    to(g, "#/need?q=" + q("snacks for my son, he is allergic to peanuts")); ok("can't promise" in g.inner_text(".nres"), "an allergy is not promised away"); to(g, "#/need?q=" + q('<img src=x onerror=alert(1)> gift')); ok(g.locator("#view img[src=x]").count() == 0, "nothing typed becomes page code")
    a1 = [x.get_attribute("href") for x in g.query_selector_all(".nres h3 a")]; g.click("text=Show me others"); g.wait_for_timeout(200); a2 = [x.get_attribute("href") for x in g.query_selector_all(".nres h3 a")]; ok(a2 and not set(a1) & set(a2), "others are others")
    to(g, "#/"); ok(g.locator(".nfront a").count() == 1, "a door on the front page"); to(g, "#/find?q=a+gift+for+my+mother"); ok(g.locator("a[href^='#/need?q=']").count() == 1, "a door from a long search"); ok(not g.er, f"errors: {g.er}"); c.close()
    # speaking: a pretend listener stands in for the browser's own
    c, g = page(init="window.SpeechRecognition = window.webkitSpeechRecognition = class { start() { setTimeout(() => { this.onresult({ results: [[{ transcript: 'dadi ke liye chai' }]] }); this.onend(); }, 50); } stop() {} }"); g.click("[data-mic]"); g.wait_for_selector(".nres"); ok("dadi" in g.input_value("#nt") and g.locator(".nres li").count() == 3, "speaking works"); c.close()
    axe = pathlib.Path(BOOT) / "tests/axe.min.js"
    for name, w, h0, o in [("small", 320, 640, {}), ("small Hindi", 320, 640, {"init": "localStorage.setItem('z:lang','hi')"}), ("dark", 390, 844, {"color_scheme": "dark"}), ("wide", 1280, 800, {}), ("big text", 390, 844, {"init": "addEventListener('DOMContentLoaded',()=>document.documentElement.style.fontSize='200%')"})]:
        c, g = page(w, h0, **o)
        for u in ["#/need", "#/need?q=" + q("wedding gift for my sister from Kutch, no leather, under 2000 by 14 February"), "#/need?q=" + q("mere zile ka kuch"), "#/need?q=umbrella"]:
            to(g, u); g.wait_for_timeout(300); d = g.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth"); ok(d <= 1, f"{name} {u}: wider than the screen by {d}")
            s = g.evaluate("[...document.querySelectorAll('#view button, #view a, #view .nch')].filter(e => e.getClientRects().length && !e.closest('h3,.im,[aria-hidden]') && e.getBoundingClientRect().height < 40).map(e => e.textContent.trim())"); ok(not s, f"{name} {u}: small to tap {s[:3]}"); ok(not g.evaluate("/undefined|null|NaN|\\{[a-z]\\}/.test(document.querySelector('#view').innerText)"), f"{name} {u}: code showing")
            if "Hindi" in name: ok(not g.evaluate("[...document.querySelectorAll('#view p, #view h2, #view button, #view label')].map(e => e.innerText).filter(t => /(the|page|your|What|maker) /.test(t) && !/“/.test(t)).slice(0,3)"), f"{name} {u}: English left " + str(g.evaluate("[...document.querySelectorAll('#view p, #view h2, #view button, #view label')].map(e => e.innerText).filter(t => /(the|page|your|What|maker) /.test(t)).slice(0,3)")))
            if axe.exists(): g.evaluate(axe.read_text()); v = g.evaluate("axe.run('#view', { runOnly: ['wcag2a','wcag2aa','wcag21aa','wcag22aa'] }).then(r => r.violations.map(v => v.id + ': ' + v.nodes[0].html.slice(0, 120)))"); ok(not v, f"{name} {u}: {v}")
        ok(not g.er, f"{name}: {g.er}"); c.close()
    b.close()
finally: srv.terminate()
print("say what you need:", "ok" if not bad else "to fix"); [print("  -", x) for x in bad]; sys.exit(bool(bad))
