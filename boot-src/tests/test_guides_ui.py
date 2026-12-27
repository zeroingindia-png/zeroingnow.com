"""The guides in two languages: a button on every one, the Hindi asked for only by those who want it, and no shared label left in English."""
import gzip, json, os, pathlib, random, re
from playwright.sync_api import sync_playwright

B = f"http://localhost:{os.environ.get('BOOT_PORT', '8798')}/guides/"; APP = pathlib.Path(__file__).resolve().parents[1] / "app"; G = sorted(f.name for f in (APP / "guides").glob("*.html"))
C = json.loads((APP / "catalog.json").read_text())["items"]; random.seed(7); some = random.sample(G, 14)
for want in ("goneb", "ISI mark", "Who runs it, with an address", "isn't rated", "Handloom Mark", "against an MRP"): some.append(next(f for f in G if want in (APP / "guides" / f).read_text()))
assert all("lang.js" in (APP / "guides" / f).read_text() for f in G), "every guide has the button"; assert len(gzip.compress((APP / "lang.js").read_bytes())) < 1300, "and it is light"
# what may stay as it is: the shop's own words, names, addresses, units
KEEP = "script,style,h1,q,blockquote,.mn,.mb,.by,.only,.gtop span,[data-noi18n],.zmark,.mark,.langbtn,.crumb"
LEFT = """k => { const w = document.createTreeWalker(document.body, 4), o = []; let n; while (n = w.nextNode()) { const t = n.nodeValue.replace(/\\s+/g, ' ').trim(), p = n.parentElement; if (!t || p.closest(k) || !p.getClientRects().length && !p.closest('details')) continue; if (/[A-Za-z]{3}/.test(t) && !/[\\u0900-\\u097f]/.test(t)) o.push([p.tagName + (p.className ? '.' + p.className : ''), t]); } return o; }"""
with sync_playwright() as p:
    b = p.chromium.launch(); bad = []
    def ctx(w=390, hi=False):
        c = b.new_context(viewport={"width": w, "height": 780}, service_workers="block"); c.route("**/*", lambda r: r.continue_() if "localhost" in r.request.url else r.abort())
        if hi: c.add_init_script("try{localStorage.setItem('boot:lang','hi');localStorage.setItem('z:lang','hi')}catch{}")
        g = c.new_page(); g.er = []; g.got = []; g.on("pageerror", lambda e: g.er.append(str(e))); g.on("response", lambda r: g.got.append((r.status, r.url.split("?")[0]))); return c, g
    c, g = ctx(320); g.goto(B + some[0]); g.wait_for_timeout(300)
    if any("i18n.js" in u for _, u in g.got): bad.append("an English reader pays for the Hindi")
    if g.evaluate("document.documentElement.scrollWidth > innerWidth"): bad.append("too wide with the button")
    name = g.inner_text("h1"); g.click(".langbtn"); g.wait_for_selector("#langbtn"); g.wait_for_timeout(500)
    if g.inner_text("h1") != name: bad.append("the thing's own name changed")
    if "ज़रूरी बातें" not in g.inner_text("main") or g.evaluate("document.documentElement.lang") != "hi": bad.append("pressing it doesn't turn the page")
    if g.locator(".langbtn").count() != 1 or g.inner_text(".langbtn") != "English": bad.append("two buttons, or the wrong word")
    if g.evaluate("document.documentElement.scrollWidth > innerWidth"): bad.append("too wide in Hindi")
    g.goto(B + some[1]); g.wait_for_selector("#langbtn"); g.wait_for_timeout(300)
    if "ज़रूरी बातें" not in g.inner_text("main"): bad.append("the next guide forgets")
    g.click("#langbtn"); g.wait_for_load_state(); g.wait_for_timeout(300)
    if "The basics" not in g.inner_text("main"): bad.append("no way back to English")
    bad += [f"missing file {x}" for x in g.got if x[0] >= 400] + g.er; c.close()
    c, g = ctx(hi=True); why = {i["why"] for i in C if i.get("why")} | {i.get("price_note") for i in C} | {i["brand"] for i in C}; left = {}
    for f in some + ["index.html"]:
        g.goto(B + f); g.wait_for_selector("#langbtn"); g.wait_for_timeout(120)
        for tag, t in g.evaluate(LEFT, KEEP):
            if t in why or t == "MRP" or re.search(r"\.[a-z]{2,}( ↗)?$", t) or f == "index.html" and tag.startswith(("SPAN", "SMALL")): continue
            left.setdefault(f"{tag}: {t[:90]}", f)
    bad += [f"still English: {k}   ({f})" for k, f in list(left.items())[:25]] + g.er; c.close(); b.close()
assert not bad, "\n  ".join(["guides:"] + bad)
print("guides in two languages: ok,", len(some), "read")
