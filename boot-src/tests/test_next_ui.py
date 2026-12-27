"""After a check, Boot never ends in a dead end: the same kind of thing whose page tells more, one per maker, in the Zeroing app. And every product page opens the same product there."""
import os, pathlib
from playwright.sync_api import sync_playwright

B = f"http://localhost:{os.environ.get('BOOT_PORT', '8798')}/"; APP = pathlib.Path(__file__).resolve().parents[1] / "app"
def res(url, name, brand, price, met=9): return {"url": url, "product": {"name": name, "brand": brand, "price": price}, "verdict": {"key": "unclear", "label": "", "line": ""}, "score": {}, "label": {"items": [], "licences": [], "gi": []}, "pricing": {"price": price}, "guidelines": [{"key": k, "name": k.title(), "rule": "", "why": "", "status": "missing", "evidence": [], "ask": ""} for k in ("origin", "honesty", "craft", "design", "culture", "sustainability", "price")], "questions": [{"ask": "Who made it?"}], "limits": [], "gold": {"met": met, "of": 30, "level": "little", "says": "Leaves a lot out", "checks": []}}
with sync_playwright() as p:
    b = p.chromium.launch()
    for w in (390, 1280):
        c = b.new_context(viewport={"width": w, "height": 860}, service_workers="block"); c.route("**/*", lambda r: r.continue_() if "localhost" in r.request.url else r.abort()); g = c.new_page(); er = []; g.on("pageerror", lambda e, er=er: er.append(str(e)))
        g.goto(B + "?nointake=1#product"); g.wait_for_function("window.BootCore && document.querySelector('#picks .item')")
        show = lambda *a, g=g, **k: (g.evaluate("r => renderProduct(r)", res(*a, **k)), g.wait_for_timeout(150))
        links = lambda g=g: g.evaluate("[...document.querySelectorAll('#pnext a')].map((a) => a.getAttribute('href'))")
        show("https://somewhere.example.in/p/kurta", "Block print cotton kurta", "Somewhere", 1499); l = links(); assert len(l) == 4 and all(x.startswith("../app/#/t/") for x in l[:3]) and l[3] == "../app/#/find?q=kurta", l
        assert len(set(g.locator("#pnext .nx small").all_inner_texts())) == 3, "one from each maker"; assert "Not the same product" in g.inner_text("#pnext")
        assert g.evaluate("document.documentElement.scrollWidth") <= w and all(x["height"] >= 44 for x in g.evaluate("[...document.querySelectorAll('#pnext a')].map((a) => ({ height: a.getBoundingClientRect().height }))"))
        show("https://www.mitticool.com/product/clay-cooker-3-liters?x=1", "Clay Cooker 3 L", "MittiCool", 1999); l = links(); assert l[-1] == "../app/#/t/mitticool-clay-cooker-3-litres" and l.count(l[-1]) == 1, l
        show("https://x.example.in/p/zz", "Zzyx", "X", 10); assert links() == ["../app/"], links()
        show("https://x.example.in/p/k", "Cotton kurta", "X", 900, met=30); assert "whose pages tell you more" not in g.inner_text("#pnext"), "nothing is offered as better when the page already tells everything"
        assert not er, er; c.close()
    # one language for all of Zeroing: the choice made last, anywhere, is the choice
    c = b.new_context(viewport={"width": 390, "height": 800}, service_workers="block"); c.route("**/*", lambda r: r.continue_() if "localhost" in r.request.url else r.abort()); g = c.new_page(); g.goto(B + "?nointake=1"); g.evaluate("localStorage.setItem('boot:lang', 'en'); localStorage.setItem('z:lang', 'hi')"); g.reload(); assert g.evaluate("document.documentElement.lang") == "hi", "Hindi chosen in the app holds in Boot"; c.close(); b.close()
P = [f for f in (APP / "guides").glob("*.html") if f.name != "index.html"]; miss = [f.name for f in P if "goneb" not in (t := f.read_text()) and f'zeroingnow.com/app/#/t/{f.stem}"' not in t]; assert not miss, miss[:5]
print(f"what to do next: ok, {len(P)} product pages open in the app")
