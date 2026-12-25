"""The seller page: the listing maker keeps a draft, nudges thin words, sends, copies, and reads in Hindi."""
import sys, urllib.parse
from playwright.sync_api import sync_playwright
B = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8830") + "/sell.html"; bad = []; ok = lambda c, m: c or bad.append(m)
with sync_playwright() as p:
    b = p.chromium.launch()
    for w in (320, 390, 820, 1280):
        c = b.new_context(viewport={"width": w, "height": 900}, service_workers="block"); g = c.new_page(); g.on("pageerror", lambda e: bad.append(f"{w} {e}")); g.goto(B); g.wait_for_selector("#mk-n"); tag = lambda: g.inner_text(".mk-tag")
        ok("0 of 11" in g.inner_text("#mk-n"), "starts empty"); g.fill("#mk-name", "Premium quality towel"); ok("material" in g.inner_text("#tip-name"), "thin word missed"); g.fill("#mk-name", "Cotton <b>towel</b>"); ok(not g.is_visible("#tip-name") and "<b>" in tag(), "clean name or html")
        g.fill("#mk-town", "India"); ok("Which town" in g.inner_text("#tip-town"), "India is not a town"); g.fill("#mk-town", "Chennimalai"); g.fill("#mk-who", "artisans"); ok(g.is_visible("#tip-who"), "artisans"); g.fill("#mk-who", "Lakshmi")
        g.fill("#mk-price", "1,25,000"); ok("₹1,25,000" in tag(), "price " + tag()[:80]); g.fill("#mk-back", "No returns"); ok(g.is_visible("#tip-back"), "no returns"); g.fill("#mk-back", "Send a photo. We replace it.")
        for k, t in (("of", "Cotton"), ("how", "Woven"), ("size", "1 m"), ("care", "Wash cold"), ("reach", "@lakshmi"), ("from", "Erode")): g.fill("#mk-" + k, t)
        ok("full label" in g.inner_text("#mk-n"), g.inner_text("#mk-n")); u = urllib.parse.unquote(g.get_attribute("#mk-send", "href")); ok(u.startswith("mailto:") and "Lakshmi" in u and "Wash cold" in u, "mail")
        g.set_input_files("#mk-pic", "public/media/closer-loom.webp"); g.wait_for_timeout(1500); ok(g.evaluate("document.querySelector('#mk-im img')?.naturalWidth>0"), "picture")
        g.reload(); g.wait_for_timeout(300); ok(g.input_value("#mk-who") == "Lakshmi", "draft lost"); g.click("#mk-new"); ok(g.input_value("#mk-who") == "" and g.inner_text("#mk-new") == "Undo", "start another"); g.click("#mk-new"); ok(g.input_value("#mk-who") == "Lakshmi", "undo")
        g.goto(B + "#returns"); g.reload(); g.wait_for_timeout(300); ok(g.evaluate("document.getElementById('returns').open"), "lesson link"); ok(g.evaluate("document.documentElement.scrollWidth-innerWidth") <= 0, f"{w} sideways")
        g.screenshot(path=f"/tmp/sell-{w}.png", full_page=True); c.close()
    c = b.new_context(viewport={"width": 390, "height": 900}, service_workers="block"); g = c.new_page(); g.goto(B + "?lang=hi"); g.evaluate("localStorage.setItem('zeroing-lang','hi')"); g.wait_for_timeout(500)
    if g.get_attribute("html", "lang") != "hi": g.locator("button:has-text('हिंदी'), a:has-text('हिंदी')").first.click(); g.wait_for_timeout(700)
    left = g.evaluate("""()=>{const o=[];const w=document.createTreeWalker(document.querySelector('main'),4);while(w.nextNode()){const t=w.currentNode.textContent.trim();if(/[a-z]{3}/i.test(t)&&!/[\\u0900-\\u097f]/.test(t)&&t!=='Zeroing'&&w.currentNode.parentElement.checkVisibility?.())o.push(t.slice(0,70))}return o}""")
    ok(g.get_attribute("html", "lang") == "hi", "no Hindi"); print("left in English:", left[:30]); b.close()
print("\n".join(dict.fromkeys(bad)) or "sell: ok"); sys.exit(bool(bad))
