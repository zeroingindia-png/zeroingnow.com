"""Boot must feel like an app at every width: no giant pictures, no endless pages, no sideways scroll."""
from playwright.sync_api import sync_playwright

PIC = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="2000"><rect width="1600" height="2000" fill="#b9a78f"/></svg>'
PAGES = {"?nointake=1": 7000, "brands/": 6000, "brands/100.html": 11000, "guides/": 6000, "guides/suta-payesh.html": 6000, "creators.html": 4000, "workshops.html": 4000}


def answer(r):
    if r.request.resource_type == "image":
        r.fulfill(content_type="image/svg+xml", body=PIC)
    else:
        r.abort()


with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in ((390, 844), (640, 900), (820, 1180), (1024, 768), (1440, 900)):
        c = b.new_context(viewport={"width": w, "height": h}, service_workers="block")
        pg = c.new_page()
        pg.route(lambda u: "localhost" not in u, answer)
        for u, most in PAGES.items():
            pg.goto("http://localhost:8798/" + u)
            pg.wait_for_timeout(500)
            r = pg.evaluate("({h:document.documentElement.scrollHeight,x:document.documentElement.scrollWidth-innerWidth,big:[...document.querySelectorAll('img,.hero,.ph')].filter(i=>i.offsetParent&&i.offsetHeight>330).length})")
            assert r["h"] <= most and r["x"] <= 0 and not r["big"], (w, u, r)
    b.close()
print("sizes: ok")
