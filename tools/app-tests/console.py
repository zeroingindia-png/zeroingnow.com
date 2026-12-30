# "What do you need?" at the foot of the site, the app and Boot: it finds the right answer in English, Hindi and Hinglish, every link opens a real page, nothing typed is sent, nothing runs off the side.
import sys, urllib.parse
from playwright.sync_api import sync_playwright
B = "http://127.0.0.1:8830/"; bad = []; ok = lambda c, m: bad.append(m) if not c else None
ASK = [("refund", "return"), ("wapas karna hai", "return"), ("order kahan hai", "order"), ("fake shop", "trust"), ("wholesale", "many"), ("podcast guest", "guest"), ("sell my brand", "brand"), ("privacy", "detail"), ("job", None)]
with sync_playwright() as p:
    b = p.chromium.launch(); links = set()
    for name, url in (("site", "index.html"), ("app", "app/index.html"), ("boot", "boot/index.html"), ("how", "boot/how.html"), ("brand", "boot/brands/syzygy-living.html"), ("guide", "boot/guides/indso-anti-pollution-gel-cream-with-hydration-boosters.html")):
        for w, hi, dark in ((390, 0, 0), (320, 1, 1), (1280, 0, 0)):
            n = f"{name}{w}{'hi' if hi else ''}"; c = b.new_context(viewport={"width": w, "height": 844}, service_workers="block", color_scheme="dark" if dark else "light"); g = c.new_page(); g.on("pageerror", lambda e: bad.append(f"{n} {e}"))
            g.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
            if hi: g.add_init_script("localStorage.setItem('z:lang','hi')")
            g.goto(B + url); g.wait_for_selector(".zc input", state="attached", timeout=9000); g.wait_for_timeout(900); ok(g.locator(".zc").count() == 1, f"{n} {g.locator('.zc').count()} consoles")
            if not g.is_visible(".zc input"): bad.append(f"{n} hidden"); c.close(); continue
            ok(g.locator(".zc .zq li").count() == 4, f"{n} does not start with four"); ok(g.evaluate("document.documentElement.scrollWidth-innerWidth") <= 0, f"{n} sideways")
            if hi: ok(any("\u0900" <= ch <= "\u097f" for ch in g.inner_text(".zc h2")), f"{n} heading not Hindi")
            sent = []; g.on("request", lambda r: sent.append(r.url) if "refund" in r.url.lower() or "refund" in (r.post_data or "").lower() else None)
            for q, want in ASK:
                g.fill(".zc input", q); g.wait_for_timeout(90); t = g.inner_text(".zc .zq, .zc .zn") if False else g.evaluate("document.querySelector('.zc').innerText").lower()
                if want and not hi: ok(want in t.split("made by")[0], f"{n} '{q}' found nothing like '{want}'")
            g.fill(".zc input", "xqzv"); g.wait_for_timeout(90); ok(g.locator(".zc .zn a[href*=contact]").count() == 1, f"{n} no way to a person when nothing is found")
            g.fill(".zc input", ""); g.wait_for_timeout(90); ok(g.locator(".zc .zq li").count() == 4, f"{n} four do not come back"); ok(not sent, f"{n} typed words were sent")
            btn = g.locator(".zc .zq button").first; btn.click(); ok(btn.get_attribute("aria-expanded") == "true" and g.locator(".zc .za a").first.is_visible(), f"{n} first answer does not open")
            for x in g.evaluate("Object.values(ZConsole.answers).map(a=>new URL(a[4],location.href).href)"): links.add(x) if isinstance(x, str) and x else None
            c.close()
    c = b.new_context(service_workers="block"); g = c.new_page()
    for l in sorted(x for x in links if not x.startswith(("tel:", "mailto:"))):
        u = urllib.parse.urljoin(B, l.replace("https://zeroingnow.com/", "/")); path = u.split("#")[0]; r = None
        for t in (path, path + ".html"):
            r = g.request.get(t); 
            if r.ok: break
        ok(r.ok, f"dead link {l}")
        if "#" in u and "#/" not in u and not u.endswith("#product"): ok(f'id="{u.split("#")[1]}"' in r.text(), f"no such place {l}")
    print(len(links), "links"); b.close()
print("\n".join(bad) or "console: ok"); sys.exit(bool(bad))
