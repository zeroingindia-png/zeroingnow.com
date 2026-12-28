"""After the shop: come back, one quiet question, the thing is filled in on Boot's own page, and the days left show in the app. Never asked twice in a day, never for our own bag."""
import json, os
from playwright.sync_api import sync_playwright as P
B = os.environ.get("SITE", "http://127.0.0.1:8850/"); bad = []; ok = lambda c, w: None if c else bad.append(w)
IMG = "/home/claude/zeroing-boot/app/ph/home.webp"
with P() as p:
    b = p.chromium.launch()
    for w, hh, lang in ((390, 844, "en"), (1280, 860, "en"), (360, 640, "hi")):
        c = b.new_context(viewport={"width": w, "height": hh}, locale="en-IN", timezone_id="Asia/Kolkata", service_workers="block"); er = []
        c.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.fulfill(path=IMG) if r.request.resource_type == "image" and os.path.exists(IMG) else r.fulfill(status=200, content_type="text/html", body="<title>shop</title>") if r.request.resource_type == "document" else r.abort())
        g = c.new_page(); g.on("pageerror", lambda e, er=er: er.append(str(e))); g.goto(B + "app/?nointake"); g.evaluate("l => { localStorage.setItem('z:lang', l); localStorage.setItem('zeroing:met', '1'); }", lang)
        g.goto(B + "app/?nointake#/t/mitticool-clay-cooker-3-litres"); g.reload(); g.wait_for_selector("[data-buy]"); g.wait_for_timeout(400); ok(g.locator("#went").count() == 0, "nothing before a visit")
        with c.expect_page() as shop: g.locator(".acts [data-buy]").first.click()
        shop.value.close(); W = json.loads(g.evaluate("localStorage['zeroing:went']")); ok(W["gid"] == "mitticool-clay-cooker-3-litres", "remembers the visit")
        back = "() => { const w = JSON.parse(localStorage['zeroing:went']); w.at -= 6e4; localStorage['zeroing:went'] = JSON.stringify(w); document.dispatchEvent(new Event('visibilitychange')); }"
        g.evaluate(back); g.wait_for_selector("#went:not([hidden])"); r = g.evaluate("() => { const a = document.querySelector('#went').getBoundingClientRect(), t = document.querySelector('#tabs').getBoundingClientRect(), s = [...document.querySelectorAll('#went .btn')].map((x) => x.getBoundingClientRect().height); return { over: innerWidth < 900 && a.bottom > t.top, side: document.documentElement.scrollWidth - innerWidth, min: Math.min(...s) }; }")
        ok(not r["over"] and r["side"] <= 0 and r["min"] >= 44, f"card fits {w} {r}"); g.wait_for_timeout(300); g.screenshot(path=f"/tmp/af{w}_0.png")
        g.click('[data-went="no"]'); ok(not g.is_visible("#went"), "closes"); g.evaluate(back); g.wait_for_timeout(1100); ok(not g.is_visible("#went"), "not again the same day")
        g.goto(B + "app/?nointake#/t/mitticool-clay-cooker-3-litres"); g.reload(); g.wait_for_selector(".bk"); g.click(".bk"); g.wait_for_selector('#b-home:not([hidden])'); g.wait_for_timeout(300); ok(g.input_value("#b-n").startswith("Clay Cooker") and g.input_value("#b-s") == "MittiCool" and g.input_value("#b-p") == "1999" and g.is_visible("#b-home"), "filled in, with a way back"); ok("#" not in g.url, "nothing left in the address")
        g.evaluate("() => { const d = new Date(Date.now() + 198e5 - 5 * 864e5).toISOString().slice(0, 10); document.getElementById('b-d').value = d; }"); g.evaluate("document.getElementById('b-r').value = '7'"); g.click("#b-go"); g.wait_for_timeout(500); L = json.loads(g.evaluate("localStorage['boot:bought']")); ok(len(L) == 1 and L[0]["days"] == 7, f"kept {L}")
        g.click("#b-home"); g.wait_for_selector("#view h1"); g.wait_for_timeout(3200); t = g.inner_text("#went") if g.locator("#went").count() else ""; ok(("2 days left" in t) if lang == "en" else ("2 दिन" in t), f"says the last days: {t!r}"); g.screenshot(path=f"/tmp/af{w}_1.png")
        g.goto(B + "app/?nointake#/saved"); g.wait_for_selector(".bt"); g.locator(".bt").scroll_into_view_if_needed(); g.wait_for_timeout(200); ok("Clay Cooker" in g.inner_text(".bt") and (lang == "hi" or "2 days left" in g.inner_text(".bt")), "on the saved page"); g.screenshot(path=f"/tmp/af{w}_2.png"); ok(not er, er); c.close()
    # a thing sold in our own bag is never asked about; an empty list is an invitation
    c = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block"); c.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort()); g = c.new_page(); g.goto(B + "app/?nointake#/saved"); g.wait_for_selector(".bt .btn"); g.click(".bt .btn"); g.wait_for_selector("#b-home:not([hidden])"); ok(g.is_visible("#b-home"), "empty: the form is open"); c.close(); b.close()
print("after the shop:", bad or "ok")
