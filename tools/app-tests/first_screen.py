"""The phone's first screen: one real thing, already in our own files, one question, one answer. Needs the site on 8850."""
from playwright.sync_api import sync_playwright
import os; H=os.environ.get("AT","http://127.0.0.1:8850"); bad=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h,q in ((360,640,""),(360,664,"?lang=hi"),(320,568,""),(412,870,"")):
        c=b.new_context(viewport={"width":w,"height":h},has_touch=True,is_mobile=True,service_workers="block"); g=c.new_page(); got=[]; g.on("request",lambda r:got.append(r.url)); c.route("**/*",lambda r:r.continue_() if "127.0.0.1" in r.request.url else r.abort())
        g.goto(H+"/"+q,wait_until="load"); g.wait_for_timeout(900); box=lambda s:g.locator(s).bounding_box()
        if any(".mp4" in u for u in got): bad.append(f"{w}: a film loads on a phone")
        s=box(".hf-who summary span"); 
        if not s or s["y"]+s["height"]>h: bad.append(f"{w}x{h}: the question is below the fold")
        if not g.evaluate("document.querySelector('.hf-thing img').naturalWidth>200"): bad.append(f"{w}: no picture")
        g.tap(".hf-who summary span"); g.wait_for_timeout(600); t=box(".hf-tag"); o=box(".hf-thing")
        if not t or t["y"]<o["y"]-1: bad.append(f"{w}{q}: the answer does not fit its picture {t} {o}")
        g.tap(".hf-who summary span"); g.wait_for_timeout(300)
        if g.evaluate("document.querySelector('.hf-who').open"): bad.append(f"{w}: the cross does not close it")
        if g.evaluate("document.documentElement.scrollWidth>innerWidth"): bad.append(f"{w}: sideways scroll")
print("first screen:", bad or "ok"); raise SystemExit(bool(bad))
