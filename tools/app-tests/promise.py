# The promise card: write, type or start from an idea; add a picture (portrait, wide, huge, broken); name, paper, shape; share; months; remove; Hindi; small phones.
import sys, io, json
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
def pic(w, h, fmt="JPEG"):
    i = Image.new("RGB", (w, h), "#7d95a8"); d = ImageDraw.Draw(i); r = min(w, h) // 5; d.rectangle((0, h*.6, w, h), fill="#b98d5a"); d.ellipse((w/2-r, h*.35-r, w/2+r, h*.35+r), fill="#e0b48c"); b = io.BytesIO(); i.save(b, fmt); return b.getvalue()
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/promise"; bad = []
ok = lambda c, m: bad.append(m) if not c else None
with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, hgt, hi) in [(390, 844, 0), (320, 568, 0), (390, 844, 1), (1280, 800, 0)]:
        n = f"{w}{'hi' if hi else ''}"; c = b.new_context(viewport={"width": w, "height": hgt}, has_touch=w < 900, service_workers="block", accept_downloads=True, timezone_id="Asia/Kolkata"); g = c.new_page(); g.on("pageerror", lambda e: bad.append(f"{n} {e}"))
        sent = []; g.on("request", lambda r: sent.append(r) if r.method != "GET" else None)
        g.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
        if hi: g.add_init_script("localStorage.setItem('z:lang', JSON.stringify('hi')); localStorage.setItem('z:lang','hi')")
        g.goto("http://127.0.0.1:8830/app/#/promise"); g.wait_for_selector("#ink"); g.wait_for_timeout(700)
        ov = lambda: g.evaluate("document.documentElement.scrollWidth - innerWidth"); ok(ov() <= 0, f"{n} sideways write")
        g.screenshot(path=f"{OUT}-{n}-1.png")
        bar = g.locator("[data-p=keep]").bounding_box(); tb = g.locator(".tabs").bounding_box(); ok(w > 899 or hgt < 640 or bar["y"] + bar["height"] <= tb["y"] + 1, f"{n} main button hidden")
        g.click("[data-p=keep]"); ok(g.locator("#card").count() == 0, f"{n} kept nothing")
        g.locator("#ink").scroll_into_view_if_needed(); k = g.locator("#ink").bounding_box(); g.mouse.move(k["x"]+60, k["y"]+40); g.mouse.down(); [g.mouse.move(k["x"]+60+i*4, k["y"]+40+(i % 9)*5) for i in range(30)]; g.mouse.up()
        if w == 390 and not hi:
            g.click("[data-p=keep]"); g.wait_for_selector("#card"); g.wait_for_timeout(500); g.locator("#card").screenshot(path=f"{OUT}-hand.png"); g.click("[data-p=edit]"); g.wait_for_selector("#ink"); g.wait_for_timeout(300)
        g.click("[data-how=idea]"); a = g.inner_text(".idl"); g.click("[data-p=more]"); ok(a != g.inner_text(".idl"), f"{n} same ideas"); g.screenshot(path=f"{OUT}-{n}-2.png")
        g.locator("[data-idea]").nth(1).click(); sel = g.evaluate("(()=>{const t=document.getElementById('wt');return t.value.slice(t.selectionStart,t.selectionEnd)})()"); ok(sel and "{" not in sel, f"{n} idea not marked: {sel}")
        g.keyboard.type("पुराना दोस्त" if hi else "my old friend"); txt = g.input_value("#wt"); g.click("[data-p=keep]"); g.wait_for_selector("#card"); g.wait_for_timeout(500)
        ok(json.loads(g.evaluate("localStorage.getItem('zeroing:promise')"))["text"] == txt, f"{n} words lost"); g.screenshot(path=f"{OUT}-{n}-3.png")
        for nm, data in [("tall", pic(900, 1600)), ("wide", pic(3000, 1200)), ("huge", pic(7000, 5000)), ("tiny", pic(40, 60)), ("png", pic(800, 800, "PNG"))]:
            g.set_input_files("#pf", {"name": nm, "mimeType": "image/jpeg", "buffer": data}); g.wait_for_selector("[data-p=nopic]", timeout=15000); g.wait_for_timeout(900)
            if w == 390: g.locator("#card").screenshot(path=f"{OUT}-{n}-{nm}.png")
        was = g.evaluate("localStorage.getItem('zeroing:promisepic').length"); g.set_input_files("#pf", {"name": "x.jpg", "mimeType": "image/jpeg", "buffer": b"not a picture"}); g.wait_for_timeout(500); ok(g.evaluate("localStorage.getItem('zeroing:promisepic').length") == was, f"{n} broken picture replaced a good one")
        g.fill("[data-f=name]", "Meera Subramaniam-Venkatesan"); g.fill("[data-f=place]", "Thiruvananthapuram"); g.click("[data-paper='1']"); g.click("[data-o=lay][data-v=on]"); g.wait_for_timeout(200)
        for post in ("false", "true"):
            g.click(f"[data-o=post][data-v={post}]"); g.wait_for_timeout(200)
            with g.expect_download() as dl: g.click("[data-p=share]")
            dl.value.save_as(f"{OUT}-{n}-{post}.jpg"); im = Image.open(f"{OUT}-{n}-{post}.jpg"); ok(im.size == (1080, 1350 if post == "true" else 1920), f"{n} size {im.size}"); ok(b"Exif" not in open(f"{OUT}-{n}-{post}.jpg", "rb").read(4000), "exif left")
        g.click("[data-o=lay][data-v=behind]"); before = g.evaluate("localStorage.getItem('zeroing:promise')"); g.locator("#card").scroll_into_view_if_needed(); k = g.locator("#card").bounding_box(); g.mouse.move(k["x"]+80, k["y"]+60); g.mouse.down(); g.mouse.move(k["x"]+40, k["y"]+30, steps=5); g.mouse.up(); ok(before != g.evaluate("localStorage.getItem('zeroing:promise')"), f"{n} drag did nothing")
        ok(ov() <= 0, f"{n} sideways card"); g.screenshot(path=f"{OUT}-{n}-4.png", full_page=True)
        ok(g.locator("[data-mon]:not([disabled])").count() in range(0, 13), "months")
        g.reload(); g.wait_for_selector("#card"); g.wait_for_timeout(700); ok(g.input_value("[data-f=name]") == "Meera Subramaniam-Venkatesan" and g.locator("[data-p=nopic]").count() == 1, f"{n} not remembered")
        g.click("[data-p=gone]"); g.click("[data-p=gone]"); g.wait_for_selector("#ink"); ok(not json.loads(g.evaluate("localStorage.getItem('zeroing:promisepic')") or '""'), f"{n} picture left behind")
        ok(not [r for r in sent if "127.0.0.1" in r.url], f"{n} something was sent"); ok(not [r for r in sent if len(r.post_data or "") > 4000], f"{n} large upload")
        c.close()
    # January: months can be marked
    c = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block"); g = c.new_page(); g.clock.set_fixed_time("2027-03-10T06:00:00Z"); g.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
    g.add_init_script("localStorage.getItem('zeroing:promise')||localStorage.setItem('zeroing:promise', JSON.stringify({y:2027,d:'2026-12-24',s:[],text:'I will mend my old kurta.'}))"); g.goto("http://127.0.0.1:8830/app/#/promise"); g.wait_for_selector("[data-mon]"); ok(g.locator("[data-mon]:not([disabled])").count() == 3, "march should open 3 months"); g.click("[data-mon='2027-02']"); ok("1" in g.inner_text(".mon p"), "month not marked"); ok(g.get_attribute("[data-mon='2027-02']", "aria-pressed") == "true", "month not pressed")
print("\n".join(bad) or "promise: ok"); sys.exit(bool(bad))
