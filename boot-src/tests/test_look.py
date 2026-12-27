"""Look closer, the sale sum and the links page: they work, add up, speak Hindi and lead somewhere real."""
import json
import os
from playwright.sync_api import sync_playwright

APP = os.path.join(os.path.dirname(__file__), "..", "app")
ids = {b["id"] for b in json.load(open(os.path.join(APP, "brands", "brands.json")))["brands"]}
REC = {"items": {"shop.example.in/p/shawl": {"p": [["2026-12-01", 900, 2000], ["2026-12-20", 1000, 2000]], "n": 9, "c": "2026-12-23"}}}
with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(viewport={"width": 360, "height": 740}, service_workers="block", reduced_motion="reduce")
    c.add_init_script("try{localStorage.setItem('z:consent','no')}catch(e){}")
    pg = c.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.route(lambda u: "localhost" not in u, lambda r: r.fulfill(json=REC) if "prices.json" in r.request.url else r.abort())
    pg.goto("http://localhost:8798/look.html")
    for i in range(8):
        assert pg.locator(".opt button").count() == 3
        pg.click(f".opt button[data-a='{0 if i == 0 else 1}']" if i else ".opt button[data-a='0'] >> nth=0")
        href = pg.get_attribute(".two a", "href")
        assert href.split("/")[1][:-5] in ids, href
        assert pg.evaluate("(()=>{const r=document.querySelector('[data-next]').getBoundingClientRect(),t=document.querySelector('nav.tabs').getBoundingClientRect();return r.bottom<=t.top+1||document.documentElement.scrollHeight>innerHeight})()")
        pg.click("[data-next]")
    assert "7 of 8" in pg.inner_text("#lk"), pg.inner_text("#lk")

    pg.goto("http://localhost:8798/sale.html")
    say = lambda n, w, l: (pg.fill("#n", str(n)), pg.fill("#w", str(w)), pg.fill("#l", str(l)), pg.inner_text("#a"))[-1]
    assert "save nothing" in say(1000, 2000, 1000)
    assert "₹200" in say(1000, 2000, 1200) and "17% off" in pg.inner_text("#b")
    assert "cheaper last month, by ₹100" in say(1000, 2000, 900) and "0% off" in pg.inner_text("#b")
    assert "need last month" in say(1000, 2000, "")
    pg.fill("#u", "shop.example.in/p/shawl")
    pg.click("#go")
    pg.wait_for_selector("text=Found it")
    assert pg.input_value("#n") == "1000" and pg.input_value("#w") == "2000"
    pg.fill("#u", "https://other.example.in/x")
    pg.click("#go")
    pg.wait_for_selector("#r a.cta")
    assert "?url=https%3A%2F%2Fother" in pg.get_attribute("#r a.cta", "href")

    pg.goto("http://localhost:8798/links.html")
    for h in pg.evaluate("[...document.querySelectorAll('.lks a')].map(a=>a.getAttribute('href'))"):
        assert h.startswith(("http", "./#")) or os.path.exists(os.path.join(APP, h)), h
    assert pg.evaluate("[...document.querySelectorAll('.lks img')].every(i=>(i.loading='eager',true))")
    pg.evaluate("localStorage.setItem('boot:lang','hi');localStorage.setItem('z:lang','hi')")
    for f in ("look.html", "sale.html"):
        pg.goto("http://localhost:8798/" + f)
        if pg.locator("#langbtn").count() and not pg.evaluate("document.documentElement.classList.contains('hi')"):
            pg.click("#langbtn")
        assert any("\u0900" <= ch <= "\u097f" for ch in pg.inner_text("main")), f
    assert not errs, errs
    b.close()
for f in os.listdir(os.path.join(APP, "brands")):
    if f.endswith(".html"):
        assert "og:image" in open(os.path.join(APP, "brands", f)).read(), f
print("look, sale, links: ok")
