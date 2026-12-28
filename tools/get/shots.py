"""Real screens of the Zeroing app and Boot for /android and /ios. Take them again whenever a screen changes. Needs the site on 127.0.0.1:8830 and zeroing-boot/app on 8831.
Shop pictures don't load here, so every screen shown is one with our own copies of the pictures."""
import datetime
import base64
import io
import json
import pathlib

from PIL import Image
from playwright.sync_api import sync_playwright

OUT = pathlib.Path(__file__).resolve().parents[2] / "public/media/get"
A = "http://127.0.0.1:8830/app/#/"
with sync_playwright() as p:
    b = p.chromium.launch()

    def shot(name, url, act=None, y=0):
        c = b.new_context(viewport={"width": 390, "height": 800}, device_scale_factor=2, has_touch=True, service_workers="block", locale="en-IN", timezone_id="Asia/Kolkata", color_scheme="light")
        g = c.new_page()
        g.clock.set_fixed_time(datetime.datetime(2027, 1, 1, 6, 0))
        g.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
        g.goto(url)
        g.wait_for_timeout(1800)
        if act:
            act(g)
            g.wait_for_timeout(1300)
        g.evaluate(f"document.getElementById('toast')?.replaceChildren();scrollTo(0,{y})")
        g.wait_for_timeout(400)
        im = Image.open(io.BytesIO(g.screenshot())).convert("RGB").resize((620, 1272), Image.LANCZOS)
        im.save(OUT / f"{name}.webp", quality=80, method=6)
        c.close()

    shot("front", A + "t/ampor-enso-mystic-merlot")
    shot("back", A + "t/ampor-enso-mystic-merlot", lambda g: g.click("[data-turn]"))
    shot("shelves", A + "find?q=vedi+kade")
    shot("compare", A + "compare/ampor-enso-mystic-merlot,ampor-levo-dusky-olive")
    shot("today", A + "m/vedi-kade")
    shot("boot", "http://127.0.0.1:8831/")

    # the two cards on the Get page: a line, and the top of a real screen in a phone
    F = OUT.parents[1] / "fonts/instrument-serif-italic.woff2"
    uri = lambda b, k: f"data:{k};base64," + base64.b64encode(b).decode()

    def card(name, words, url, act=None, top=0):
        c = b.new_context(viewport={"width": 390, "height": 800}, device_scale_factor=2, has_touch=True, service_workers="block", locale="en-IN", timezone_id="Asia/Kolkata", color_scheme="light")
        g = c.new_page()
        g.clock.set_fixed_time(datetime.datetime(2027, 1, 1, 6, 0))
        g.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
        g.goto(url)
        g.wait_for_timeout(1800)
        if act:
            act(g)
        g.wait_for_timeout(900)
        if not act:
            g.evaluate(f"scrollTo(0,{top})")
        g.wait_for_timeout(300)
        pic = uri(g.screenshot(), "image/png")
        k = b.new_page(viewport={"width": 720, "height": 1000})
        k.set_content(f"<style>@font-face{{font-family:I;src:url({uri(F.read_bytes(), 'font/woff2')})}}*{{margin:0;box-sizing:border-box}}body{{width:720px;height:1000px;background:#f6f2ea;overflow:hidden;text-align:center;color:#1d1b18}}h1{{font:italic 400 76px/1.02 I;letter-spacing:-.02em;padding:62px 0 34px}}.p{{width:576px;margin:auto;border:9px solid #15140f;border-bottom:0;border-radius:54px 54px 0 0;overflow:hidden;height:780px;background:#f6f2ea}}img{{width:100%;display:block}}</style><h1>{words}</h1><div class=p><img src='{pic}'></div>")
        k.evaluate("document.fonts.ready")
        k.wait_for_timeout(300)
        Image.open(io.BytesIO(k.screenshot())).convert("RGB").save(OUT.parent / f"{name}.webp", quality=84, method=6)
        c.close()

    R = json.loads((pathlib.Path(__file__).parent / "reading.json").read_text())

    def reading(g):
        g.wait_for_selector("#picks .item", state="attached")
        g.evaluate("r => { renderProduct(r); }", R)

    card("get-zeroing", "See who is<br>behind it.", A + "t/vedi-kade-coastal-marigold-stripe-handloom-saree")
    card("get-boot", "Paste a link.<br>Read the rest.", "http://127.0.0.1:8831/?nointake=1#product", reading)
