# On from a thing: every kind of product offers three different things to go to next, they open, and you never land where you already are. Twelve steps in a row, English and Hindi.
import sys
from playwright.sync_api import sync_playwright
bad = []; ok = lambda c, m: bad.append(m) if not c else None
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, hi in ((390, 0), (320, 1), (1280, 0)):
        c = b.new_context(viewport={"width": w, "height": 844}, service_workers="block"); g = c.new_page(); g.on("pageerror", lambda e: bad.append(str(e)[:200])); g.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
        if hi: g.add_init_script("localStorage.setItem('z:lang','hi')")
        g.goto("http://127.0.0.1:8830/app/#/t/indso-turmeric-milk-gel-with-saffron-and-honey"); g.wait_for_selector(".onw a"); been = set()
        for n in range(12):
            at = g.url.split("#/t/")[1]; been.add(at); to = g.evaluate("[...document.querySelectorAll('.onw a')].map(a=>a.getAttribute('href').split('/t/')[1])")
            ok(len(to) == 3 and len(set(to)) == 3, f"{w} {at}: {len(set(to))} ways on"); ok(at not in to, f"{w} {at} leads to itself"); ok(g.evaluate("document.documentElement.scrollWidth-innerWidth") <= 0, f"{w} {at} sideways")
            if hi: ok("Something else" not in g.inner_text(".onw"), "not Hindi")
            g.locator(".onw a").nth(n % 3).click(); g.wait_for_function("a=>!location.hash.endsWith('/'+a)", arg=at); g.wait_for_selector(".onw a"); g.wait_for_timeout(120); ok(g.evaluate("scrollY") < 60, f"{w} opens half way down")
        ok(len(been) >= 11, f"{w} went round in circles: {len(been)} of 12"); ok(sum(1 for x in g.evaluate("window.__zeroing") if x[0] == "onward") == 12, "steps not counted"); c.close()
    b.close()
print("\n".join(bad) or "onward: ok"); sys.exit(bool(bad))
