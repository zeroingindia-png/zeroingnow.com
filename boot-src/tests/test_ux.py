"""Boot learns from the person using it, on their device only, and counts usage coarsely. Needs run_all.sh's servers."""
import json
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:8798/index.html"
def events(pg): return pg.evaluate("window.__bootEvents")
def no_leaks(evs, words):
    blob = json.dumps(evs).lower()
    for w in words: assert w.lower() not in blob, f"leaked {w!r} in {blob}"

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 390, "height": 860})
    ctx.add_init_script("window.BOOT_ENGINE='http://127.0.0.1:8799'")
    pg = ctx.new_page(); errors = []
    pg.on("pageerror", lambda e: errors.append(str(e)))

    # 1. first visit: opens on Shop with the standard shown first, no modal sheet in the way; Check is one tap away
    pg.goto(BASE); pg.wait_for_timeout(500)
    assert pg.locator("#v-find.on").count() == 1, "first screen should be Shop"
    assert pg.is_visible(".stdl"), "the standard is shown first"
    assert pg.locator("#sheet-hello").count() == 0
    ev = events(pg)
    assert ev[0] == {"event": "app_open", "props": {"source": "web"}}, ev[:2]
    assert {"event": "tab_view", "props": {"tab": "find"}} in ev
    pg.click('.tabs [data-tab="product"]'); pg.wait_for_timeout(300)
    assert pg.is_visible("#ptry") and pg.is_visible("#purl") and pg.is_visible("#pgo"), "Check: link box, check button and a real example"

    # 2. a check: coarse events only; the hint goes; last checks appear on the home screen
    pg.fill("#purl", "https://glowco.example.in/products/glow-cream"); pg.click("#pgo")
    pg.wait_for_selector("#presult:not(.hidden)")
    ev = events(pg)
    res = [e for e in ev if e["event"] == "check_result"][-1]["props"]
    assert res["verdict"] == "not_yet" and res["error"] == "none" and res["marketplace"] is False, res
    assert any(e["event"] == "check_started" and e["props"]["source"] == "paste" for e in ev)
    assert not pg.is_visible("#hint") and not pg.is_visible("#jump")
    pg.click("#pagain"); pg.wait_for_timeout(200)
    assert pg.is_visible("#recent") and pg.locator("#recent button").count() == 1
    pg.click("#recent button"); pg.wait_for_selector("#presult:not(.hidden)")

    # 3. word tips: shown until opened twice, then gone
    pg.click('[data-pv="price"]'); tb = pg.locator('#pprice [data-tip="mrp"]')
    tb.click(); assert pg.is_visible('#pprice [data-tipfor="mrp"]'); tb.click(); tb.click()   # opened twice
    pg.click("#pagain"); pg.click("#recent button"); pg.wait_for_selector("#presult:not(.hidden)"); pg.click('[data-pv="price"]')
    assert pg.locator('#pprice [data-tip="mrp"]').count() == 0, "MRP tip should stop after two opens"
    assert pg.locator('#pprice [data-tip="lowest30"]').count() == 1

    # 4. Find: the usual category and budget are offered back, never applied silently
    pg.click('.tabs [data-tab=find]'); pg.wait_for_timeout(300)
    for _ in range(2):
        pg.click('[data-k=cat] [data-v="Clothing"]'); pg.click('[data-k=cat] [data-v=""]')
    cheap = lambda: pg.locator('.siftd input[data-u^="-"]')
    for _ in range(2):
        pg.click("[data-sift]"); pg.wait_for_selector(".siftd[open]"); cheap().check(); top = cheap().get_attribute("data-u")[1:]; pg.click("[data-done]"); pg.wait_for_timeout(150); assert pg.locator(".bsift [aria-current]").count() == 1, "the choice shows"
        pg.click(".bsift [aria-current]"); pg.wait_for_timeout(150); assert pg.locator(".bsift [aria-current]").count() == 0, "and comes off"
    assert pg.is_visible("#usual"), "usual choice should be offered"
    assert "Clothing" in pg.inner_text("#usual") and f"{int(top):,}" in pg.inner_text("#usual")
    pg.click("#usual"); pg.wait_for_timeout(200)
    assert pg.get_attribute('[data-k=cat] [data-v="Clothing"]', "aria-pressed") == "true" and pg.locator(".bsift [aria-current]").count() == 1
    pg.fill("#q", "saree handloom"); pg.wait_for_timeout(1900)
    fs = [e for e in events(pg) if e["event"] == "find_search"][-1]["props"]
    assert fs["has_query"] is True and fs["category"] == "Clothing", fs

    # 5. My brand: one task at a time
    pg.click('.tabs [data-tab=check]'); pg.wait_for_timeout(200)
    assert pg.is_visible("#atask") and not pg.is_visible("#site")
    pg.click("#bmode [data-bm=full]"); assert pg.is_visible("#site") and not pg.is_visible("#atask")
    pg.click("#bmode [data-bm=ask]"); pg.fill("#atask", "Captions for my handloom saree"); pg.click("#ago"); pg.wait_for_selector("#aout:not(.hidden)")
    assert any(e["event"] == "ask_used" for e in events(pg))

    # nothing typed or pasted ever reaches the counts
    no_leaks(events(pg), ["glowco", "http", "glow cream", "saree", "captions", "handloom"])

    # 6. habit: the most-used tab opens next time (no #hash)
    for _ in range(6): pg.click('.tabs [data-tab=find]'); pg.wait_for_timeout(40)
    pg.goto(BASE); pg.wait_for_timeout(500)
    assert pg.locator("#v-find.on").count() == 1, "should open on the tab used most"

    # 7. share sheet arrival is counted as a share; opting out stops counting
    pg.goto(BASE + "?text=" + "look%20https%3A%2F%2Fglowco.example.in%2Fp"); pg.wait_for_selector("#presult:not(.hidden)")
    assert events(pg)[0]["props"]["source"] == "share"
    pg.click('.tabs [data-tab=more]'); pg.click("#nocount")
    assert pg.evaluate("localStorage.getItem('boot:nocount')") == "1"
    assert "again" in pg.inner_text("#nocount")
    assert not errors, errors
    b.close()
print("adaptive Boot and coarse counts: ok")
