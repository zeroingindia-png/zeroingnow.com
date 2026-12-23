"""Twelve things money can't hurry: every piece has a name, a source and a picture, in both languages, on any screen."""
import json
import os
from playwright.sync_api import sync_playwright

APP = os.path.join(os.path.dirname(__file__), "..", "app")
D = json.load(open(os.path.join(APP, "twelve.json"), encoding="utf-8"))["items"]
assert len(D) == 12 and len({x["id"] for x in D}) == 12
for x in D:
    assert all(len(x[k]) == 2 and all(x[k]) for k in ("t", "n", "w", "p", "h", "s", "f")), x["id"]
    assert x["src"] and all(u.startswith("https://") and "\\" not in u for _, u in x["src"]), x["id"]
    assert all(os.path.exists(os.path.join(APP, "art", f"t-{x['id']}{s}.webp")) for s in ("", "-s")), x["id"]
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h, lang in ((320, 640, "en"), (390, 844, "hi"), (1280, 860, "en")):
        c = b.new_context(viewport={"width": w, "height": h}, service_workers="block", reduced_motion="reduce")
        c.add_init_script(f"try{{localStorage.setItem('z:consent','no');localStorage.setItem('boot:lang','{lang}')}}catch(e){{}}")
        pg = c.new_page()
        errs = []
        pg.on("pageerror", lambda e, errs=errs: errs.append(str(e)))
        pg.goto("http://localhost:8798/twelve.html")
        pg.wait_for_timeout(200)
        t = pg.inner_text("main")
        i = 1 if lang == "hi" else 0
        for x in D:
            assert x["w"][i] in t and x["t"][i] in t and x["w"][1 - i] not in t, (lang, x["id"])
        assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), w
        assert pg.evaluate("[...document.querySelectorAll('.ix a')].every(a=>document.querySelector(a.hash)&&a.getBoundingClientRect().height>=44)")
        assert not errs, errs
        json.loads(pg.text_content("script[type='application/ld+json']"))
    b.close()
print("twelve: ok")
