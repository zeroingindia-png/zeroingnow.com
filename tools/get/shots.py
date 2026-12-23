"""Real screens of the Zeroing app and Boot for /android and /ios. Needs the site on 127.0.0.1:8830 and zeroing-boot/app on 8831."""
import datetime
import io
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
    shot("shelves", A + "find?d=kitchen")
    shot("compare", A + "compare/ampor-enso-mystic-merlot,ampor-levo-dusky-olive")
    shot("today", A)
    shot("boot", "http://127.0.0.1:8831/")
