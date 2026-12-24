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
            with g.expect_download() as dl: g.click(".pbar [data-p=save]")
            g.wait_for_selector("#sheet img.done"); ok(g.evaluate("document.querySelector('#sheet img.done').naturalWidth") == 1080, f"{n} saved picture not shown"); g.screenshot(path=f"{OUT}-{n}-5.png"); g.click("#sheet [data-act=close]")
            dl.value.save_as(f"{OUT}-{n}-{post}.jpg"); im = Image.open(f"{OUT}-{n}-{post}.jpg"); ok(im.size == (1080, 1350 if post == "true" else 1920), f"{n} size {im.size}"); ok(b"Exif" not in open(f"{OUT}-{n}-{post}.jpg", "rb").read(4000), "exif left")
        g.click("[data-o=lay][data-v=behind]"); before = g.evaluate("localStorage.getItem('zeroing:promise')"); g.locator("#card").scroll_into_view_if_needed(); k = g.locator("#card").bounding_box(); g.mouse.move(k["x"]+80, k["y"]+60); g.mouse.down(); g.mouse.move(k["x"]+40, k["y"]+30, steps=5); g.mouse.up(); ok(before != g.evaluate("localStorage.getItem('zeroing:promise')"), f"{n} drag did nothing")
        ok(ov() <= 0, f"{n} sideways card"); g.screenshot(path=f"{OUT}-{n}-4.png", full_page=True)
        ok(g.locator("[data-mon]:not([disabled])").count() in range(0, 13), "months")
        g.reload(); g.wait_for_selector("#card"); g.wait_for_timeout(700); ok(g.input_value("[data-f=name]") == "Meera Subramaniam-Venkatesan" and g.locator("[data-p=nopic]").count() == 1, f"{n} not remembered")
        g.click("[data-p=gone]"); g.click("[data-p=gone]"); g.wait_for_selector("#ink"); ok(not json.loads(g.evaluate("localStorage.getItem('zeroing:promisepic')") or '""'), f"{n} picture left behind")
        ok(not [r for r in sent if "127.0.0.1" in r.url], f"{n} something was sent"); ok(not [r for r in sent if len(r.post_data or "") > 4000], f"{n} large upload")
        c.close()
    # sharing: a phone with a share menu, one that blocks it, one without, an iPhone, and a page opened inside Instagram
    IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1"; IG = "Mozilla/5.0 (Linux; Android 15; Pixel 8; wv) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36 Instagram 390.0"
    for kind, ua in (("menu", None), ("blocked", None), ("none", None), ("iphone", IOS), ("instagram", IG)):
        c = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, service_workers="block", **({"user_agent": ua} if ua else {})); g = c.new_page(); g.on("pageerror", lambda e: bad.append(f"{kind} {e}")); g.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
        g.add_init_script({"menu": "navigator.canShare=()=>true;navigator.share=async(d)=>{window.got={n:d.files[0].name,s:d.files[0].size,t:d.text,live:navigator.userActivation.isActive}};", "blocked": "navigator.canShare=()=>true;navigator.share=async()=>{throw new DOMException('no','NotAllowedError')};"}.get(kind, "Object.defineProperty(navigator,'share',{value:undefined});Object.defineProperty(navigator,'canShare',{value:undefined});") + "if(!navigator.clipboard)Object.defineProperty(navigator,'clipboard',{value:{writeText:async(t)=>{window.copied=t}}});else navigator.clipboard.writeText=async(t)=>{window.copied=t};")
        g.goto("http://127.0.0.1:8830/app/#/promise"); g.wait_for_selector("#ink"); ok(("Open in browser" in g.inner_text("#view")) == (kind == "instagram"), f"{kind} browser note")
        g.click("[data-how=type]"); g.fill("#wt", "I will mend my old kurta."); g.click("[data-p=keep]"); g.wait_for_selector("#card"); g.wait_for_timeout(1200)
        ok("ready" in g.inner_text("h1"), f"{kind} no ready line"); href = g.get_attribute(".ask2 a", "href"); ok("wa.me" in href and "app%2Fpromise%2F" in href, f"{kind} link missing"); g.click(".ask2 [data-p=link]"); g.wait_for_timeout(150); ok(g.evaluate("window.copied") == "https://zeroingnow.com/app/promise/", f"{kind} link not copied"); ok("copied" in g.inner_text(".ask2").lower(), f"{kind} copy said nothing")
        g.click(".pbar [data-p=share]"); g.wait_for_timeout(500)
        if kind == "menu": d = g.evaluate("window.got"); ok(d and d["s"] > 20000 and "kurta" in d["t"] and "/app/promise/" in d["t"] and d["live"], f"menu got {d}")
        else: ok(g.locator("#sheet img.done").count() == 1 and g.is_visible("#sheet img.done"), f"{kind} share showed nothing"); ok(g.locator("#sheet [data-p=save]").count() == (0 if kind == "iphone" else 1), f"{kind} save in sheet"); ok(g.evaluate("(()=>{const r=document.querySelector('#sheet [data-act=close]').getBoundingClientRect(),s=document.querySelector('#sheet');return s.scrollWidth<=s.clientWidth+1})()"), f"{kind} sheet wide"); g.screenshot(path=f"{OUT}-share-{kind}.png"); g.click("#sheet [data-act=close]")
        if kind == "iphone": g.click(".pbar [data-p=save]"); g.wait_for_timeout(500); ok("Press and hold" in g.inner_text("#sheet"), "iphone not told how")
        c.close()
    c = b.new_context(service_workers="block"); g = c.new_page(); g.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort()); g.goto("http://127.0.0.1:8830/app/promise/"); g.wait_for_selector("#ink", timeout=8000); ok("#/promise" in g.url, "friend's link does not open the writing page"); c.close()
    # January: months can be marked
    c = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block"); g = c.new_page(); g.clock.set_fixed_time("2027-03-10T06:00:00Z"); g.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
    g.add_init_script("localStorage.getItem('zeroing:promise')||localStorage.setItem('zeroing:promise', JSON.stringify({y:2027,d:'2026-12-24',s:[],text:'I will mend my old kurta.'}))"); g.goto("http://127.0.0.1:8830/app/#/promise"); g.wait_for_selector("[data-mon]"); ok(g.locator("[data-mon]:not([disabled])").count() == 3, "march should open 3 months"); g.click("[data-mon='2027-02']"); ok("1" in g.inner_text(".mon p"), "month not marked"); ok(g.get_attribute("[data-mon='2027-02']", "aria-pressed") == "true", "month not pressed")
print("\n".join(bad) or "promise: ok"); sys.exit(bool(bad))
