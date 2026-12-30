"""Boot must feel like an app at every width: no giant pictures, no endless pages, no sideways scroll."""
from playwright.sync_api import sync_playwright

PIC = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="2000"><rect width="1600" height="2000" fill="#b9a78f"/></svg>'
# the home shelf shows a new 12 things each day; a name on one line or two moves a row by 28 px, so home has 100 px for that (30 Dec 2026: 8,957 at 320 wide)
# every page ends with "Space for good" (app/good.js), about 450 px; the two longest lists got 200 px more for it on 24 Dec 2026
PAGES = {"?nointake=1": 8200, "?nointake=1#product": 3000, "?nointake=1#check": 4000, "?nointake=1#more": 7000, "brands/": 7000, "brands/100.html": 11200, "guides/": 7800, "guides/suta-payesh.html": 6000, "creators.html": 4000, "workshops.html": 4000, "help.html": 5200, "look.html": 1600, "sale.html": 3000, "links.html": 3600}


def answer(r):
    if r.request.resource_type == "image":
        r.fulfill(content_type="image/svg+xml", body=PIC)
    else:
        r.abort()


with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in ((320, 640), (360, 740), (390, 844), (640, 900), (820, 1180), (1024, 768), (1440, 900)):
        c = b.new_context(viewport={"width": w, "height": h}, service_workers="block")
        pg = c.new_page()
        pg.route(lambda u: "localhost" not in u, answer)
        for u, most in PAGES.items():
            pg.goto("about:blank")
            pg.goto("http://localhost:8798/" + u)
            pg.wait_for_timeout(500)
            r = pg.evaluate("({h:document.documentElement.scrollHeight,x:document.documentElement.scrollWidth-innerWidth,big:[...document.querySelectorAll('img,.hero,.ph')].filter(i=>i.offsetParent&&i.offsetHeight>(i.closest('.lk')?Math.max(330,innerHeight*.62):330)).length})")
            # in the close-up game the picture is the question, so it may be larger, but never most of the screen
            # 850: the "What do you need?" part and the label under it, on every page since 24 Dec 2026 (about 780 on the narrowest phone)
            assert r["h"] <= most + 850 and r["x"] <= 0 and not r["big"], (w, u, r)
    b.close()
print("sizes: ok")
