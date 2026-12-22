"""A shopper's own page: name, a shopping plan with picks inside the budget, saved on this phone only."""
import json, re, threading, http.server, functools, os
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(__file__), "..")); H = functools.partial(http.server.SimpleHTTPRequestHandler, directory="app"); H.log_message = lambda *a: None
s = http.server.ThreadingHTTPServer(("127.0.0.1", 8811), H); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={"width": 390, "height": 844}); sent = []
    c.route("**/*", lambda r: r.continue_() if "127.0.0.1:8811" in r.request.url else (sent.append((r.request.url, r.request.post_data or "")), r.abort())[1])
    pg = c.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.goto("http://127.0.0.1:8811/?nointake=1#more"); pg.wait_for_selector("#me [data-new]")
    pg.click("#me [data-edit]"); pg.fill("#mn", "Asha"); pg.select_option("#ms", "Rajasthan"); pg.click("#mef button[type=submit]"); assert "Namaste, Asha" in pg.inner_text("#me h1")
    pg.click("#me [data-new]"); pg.fill("#pw", "kurta"); pg.click('[data-chip=who][data-v=Mum]'); assert pg.input_value("#pw") == "kurta", "words lost on tapping a chip"
    pg.fill("#pm", "3000"); pg.fill("#pb", "2027-01-20"); pg.click('[data-chip=care][data-v=Handmade]'); pg.click("#planf button[type=submit]"); pg.wait_for_selector(".plan .pt")
    t = pg.inner_text(".plan"); assert "kurta" in t and "for Mum" in t and "days left" in t, t
    prices = [int(x.replace(",", "")) for x in re.findall(r"₹([\d,]+)", " ".join(pg.locator(".plan .pt").all_inner_texts()))]; assert prices and max(prices) <= 3000, prices
    pg.reload(); pg.wait_for_selector(".plan .pt"); assert "Asha" in pg.inner_text("#me h1")
    pg.click("[data-pa=done]"); assert "Found (1)" in pg.inner_text("#me"); pg.click("#me details.sg summary"); pg.click("[data-pa=done]"); pg.click("[data-pa=all]"); assert pg.input_value("#q") == "kurta" and pg.is_visible("#picks .item")
    assert not [x for x in sent if "Asha" in x[0] + x[1] or "Mum" in x[0] + x[1]], "a plan left the phone"
    pg.click('.tabs [data-tab=more]'); pg.click("#me [data-new]"); pg.fill("#pw", "<img src=x onerror=alert(1)>"); pg.click("#planf button[type=submit]"); assert pg.locator("#me .plan h3 img").count() == 0
    pg.click("[data-wipe]"); pg.click("[data-wipe]"); assert "Your page" in pg.inner_text("#me h1") and pg.locator(".plan").count() == 0; assert not errs, errs; b.close()
print("your page: ok")
