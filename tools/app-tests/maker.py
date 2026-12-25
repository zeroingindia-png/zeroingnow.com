"""A thing its maker added, in the app: who sells it and how to write to them, where the price came from, sold out, and prices that say how long we have watched."""
import datetime, json, re, sys
from playwright.sync_api import sync_playwright
U = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8830") + "/app/"; bad = []; ok = lambda c, m: c or bad.append(m); H = {"access-control-allow-origin": "*"}
cat = json.load(open("public/boot/catalog.json"))["items"]; day = lambda n: (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=5.5) - datetime.timedelta(days=n)).strftime("%Y-%m-%d"); long = lambda n: (lambda d: f"{d.day} {d:%B}")(datetime.date.fromisoformat(day(n)))
it = [i for i in cat if i.get("price") and i["brand"] == "Okhai" and not i.get("gone")][:3]; key = lambda i: re.sub(r"^https?://(www\.)?", "", i["url"].split("?")[0]).rstrip("/"); known = it[0]["brand"]
P = {"updated": day(0), "items": {key(it[0]): {"p": [[day(9), 500, 0], [day(5), 1000, 0], [day(2), 800, 0]], "c": day(0), "n": 9}, key(it[1]): {"p": [[day(40), 900, 0], [day(3), 700, 0]], "c": day(0), "n": 40}, key(it[2]): {"p": [[day(9), 500, 0], [day(4), 1000, 0]], "c": day(0), "n": 9}}}
L = {"updated": day(1), "added": day(1), "priced": day(3), "brand": "Lakshmi Weaves", "url": "https://www.instagram.com/lakshmiweaves/", "name": "Blue Towel", "price": 650, "mrp": 700, "cat": "Home", "who": "Lakshmi", "town": "Chennimalai", "of": "Cotton", "how": "Handloom", "size": "150 cm", "care": "Cold wash", "back": "Write in 7 days", "reach": "@lakshmiweaves", "from": "Erode", "country": "India", "out": False, "pics": ["https://a.in/1.jpg"]}
LIST = {"listings": [{**L, "id": "abcdefghjkmnpq"}, {**L, "id": "bbcdefghjkmnpq", "name": "Red Rug", "out": True, "reach": "a@b.in", "country": "Nepal"}, {**L, "id": "cbcdefghjkmnpq", "name": "Bag", "brand": known.upper(), "reach": "+919876543210", "url": "https://new.in/products/bag"}, {**L, "id": "dbcdefghjkmnpq", "name": "Bad", "reach": "javascript:alert(1)", "url": "https://new.in/products/bad"}]}
def go(r):
    u = r.request.url
    if "127.0.0.1" in u or "localhost" in u: return r.continue_()
    if "listings/live" in u: return r.fulfill(json=LIST, headers=H)
    if "data/prices.json" in u: return r.fulfill(json=P, headers=H)
    r.abort()
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block", timezone_id="Asia/Kolkata", locale="en-IN"); g = c.new_page(); g.on("pageerror", lambda e: bad.append(str(e))); g.route("**/*", go)
    def at(h): g.evaluate("(h) => { location.hash = h; }", h); g.wait_for_timeout(700); return g.inner_text("#view")
    g.goto(U + "#/t/by-abcdefghjkmnpq"); g.wait_for_timeout(2500); t = g.inner_text("#view .right")
    ok("Sold by Lakshmi Weaves, Erode." in t and "Write to them: @lakshmiweaves" in t, "who sells it: " + t[:500]); ok(f"Price given by the maker on {long(3)}." in t and "Price read on" not in t, "where the price came from"); ok(g.locator('.right .info a[href="https://www.instagram.com/lakshmiweaves/"]').count() == 1, "contact link"); ok("700" in t, "MRP"); ok("Country of origin" in g.inner_html("#view .tag"), "country"); ok("Sold out" not in t, "sold out by mistake")
    # two things, one Instagram link: saving one saves one
    g.click(".acts [data-save]"); at("#/t/by-bbcdefghjkmnpq"); ok(g.get_attribute(".acts [data-save]", "aria-pressed") == "false", "saving one thing saved another"); t = g.inner_text("#view .right"); ok("Sold out for now" in t, "sold out not shown"); ok(g.locator('.right .info a[href="mailto:a@b.in"]').count() == 1, "email link"); ok("Blue Towel" in at("#/saved") and "Red Rug" not in g.inner_text("#view"), "saved list")
    at("#/t/by-cbcdefghjkmnpq"); ok(g.locator('.right .info a[href^="#/m/"]').count() == 1, "a maker we know is not linked"); ok(g.locator('.right .info a[href="tel:+919876543210"]').count() == 1, "phone link"); at("#/t/by-dbcdefghjkmnpq"); ok(not g.locator(".right .info a[href^=javascript]").count() and "Write to them" not in g.inner_text("#view .right"), "a strange contact is shown")
    # prices from the daily reading
    def page(i): g.evaluate("(q) => { location.hash = '#/find?q=' + encodeURIComponent(q); }", i["name"]); g.wait_for_timeout(900); k = g.evaluate("(n) => { const a = [...document.querySelectorAll('.pc')].find((e) => e.querySelector('h3').textContent.toLowerCase().startsWith(n)); return a ? [a.querySelector('a').getAttribute('href'), a.querySelector('[data-p]').innerHTML] : null; }", re.split(r" [|·] ", i["name"])[0].lower()[:18]); return (k, at(k[0])) if k else (None, "")
    k, t = page(it[0]); ok(k and "<s>" not in k[1], f"800 is struck from 1,000 when it was 500: {k}"); ok(f"Lowest since {long(9)}: ₹500." in t and "in 30 days" not in t, "says 30 days after 9: " + t[:300]); ok("Price read on" in t, "a price we read"); ok("Sold by" not in t.split("Postage")[0], "a listing's line on a thing that has none")
    k, t = page(it[1]); ok(k and "<s>₹900</s>" in k[1], f"a real fall is not shown: {k}"); ok("lowest price in 30 days" in t, "thirty days are up"); c.close()
    # in Hindi
    c = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block", timezone_id="Asia/Kolkata"); c.add_init_script("localStorage.setItem('z:lang','hi')"); g = c.new_page(); g.on("pageerror", lambda e: bad.append(str(e))); g.route("**/*", go); g.goto(U + "#/t/by-abcdefghjkmnpq"); g.wait_for_timeout(2500); t = g.inner_text("#view .right"); ok("इन्हें लिखें" in t and "बनाने वाले ने" in t and not re.search(r"Sold by|Write to|given by|Price", t), "Hindi: " + t[:300]); c.close(); b.close()
print("maker:", "ok" if not bad else bad[:10]); sys.exit(bool(bad))
