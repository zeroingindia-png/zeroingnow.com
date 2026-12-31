"""Search the way a shopper types: the kind of thing, the budget, the material, the colour; Hindi; and an honest line when nothing is exactly that.
   Run with public/ served on port 8830:  python3 tools/app-tests/ask.py"""
import re, sys, urllib.parse
from playwright.sync_api import sync_playwright
B = "http://localhost:8830/app/"; bad = []; ok = lambda c, m: c or bad.append(m); NOTE = "come closest"
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={"width": 360, "height": 760}, service_workers="block", timezone_id="Asia/Kolkata"); c.route("**/*", lambda r: r.continue_() if "localhost:8830" in r.request.url else r.abort()); g = c.new_page(); g.on("pageerror", lambda e: bad.append(str(e))); g.goto(B); g.wait_for_selector(".today")
    def look(q, more=""):
        g.evaluate("u=>{location.hash=u}", "#/find?q=" + urllib.parse.quote(q) + more); g.wait_for_timeout(120)
        while g.locator("[data-act=more]").count() and g.locator(".grid .pc").count() < 120: g.click("[data-act=more]"); g.wait_for_timeout(40)
        return g.evaluate("()=>({n:[...document.querySelectorAll('section:first-child .grid .pc')].map(e=>{const i=ZApp.list.id[e.querySelector('a').getAttribute('href').slice(4)];return {name:i.name,sh:Shelves.shelfOf(i)[1],p:ZApp.cost(i),b:i.brand}}),info:[...document.querySelectorAll('.info')].map(x=>x.innerText).join(' '),empty:!!document.querySelector('.empty')})")
    for q in ["cotton sari under 3000", "cotton saree under ₹3,000", "सूती साड़ी 3000 से कम", "cotton sari 3000 tak", "सूती साड़ी 3000 तक"]:
        r = look(q); n = [x["name"] for x in r["n"]]; ok(n and all(x["sh"] == "sarees" and x["p"] <= 3000 for x in r["n"]) and any("Coastal Marigold" in x for x in n) and any("Sakura Canopy" in x for x in n), f"{q}: {n}")
    r = look("", ""); g.evaluate("location.hash='#/find?d=clothes&k=sarees&m=cotton&u=3000'"); g.wait_for_timeout(200); ok(g.locator(".grid .pc").count() == 2 and "Nothing at" not in g.inner_text("#view"), "shelf, cotton, under 3000")
    for q, sh in [("red saree", "sarees"), ("लाल साड़ी", "sarees"), ("bag under 500", "bags"), ("cotton kurta", None), ("silk saree", "sarees"), ("tea", "tea")]:
        r = look(q); ok(r["n"] and (not sh or all(x["sh"] == sh for x in r["n"])), f"{q}: {[(x['name'], x['sh']) for x in r['n'] if x['sh'] != sh][:4]}")
    ok(NOTE not in look("red saree")["info"] and look("red saree")["n"], "red sarees are there")
    r = look("jeans"); ok(NOTE in r["info"], "jeans, said plainly"); ok(NOTE not in look("footwear")["info"], "footwear is a shelf"); r = look("rakhi"); ok("made only for this day" in r["info"], "rakhi, said plainly")
    for q in ["jhumke", "खादी", "झुमके"]: ok(look(q)["n"], f"{q}: nothing")
    r = look("3000"); ok(r["n"] and all(x["p"] <= 3000 for x in r["n"]), "a bare budget"); ok(look("<b>x</b>")["empty"], "nonsense shows everything"); ok(look("garbage bag")["n"] and all("arbage" in x["name"] for x in look("garbage bag")["n"]), "garbage bag"); ok(len(look("suta saree")["n"]) > 5 and all(x["b"] == "Suta" for x in look("suta saree")["n"]), "a maker's sarees")
    for q in ["order status", "return", "refund"]: look(q); ok(g.locator('#view a[href="#/orders"], #view a[href*="returns"]').count() >= 1, f"{q}: no way to help")
    lo = [x["p"] for x in look("jeans", "&s=low")["n"]]; ok(lo == sorted(lo), "sort still works beside a note")
print("\n".join(bad) or "asking: ok"); sys.exit(bool(bad))
