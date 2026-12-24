"""The Help page in a real browser: numbers can be called, a report gives a code, the group works after sign-in."""
import re
import subprocess
import time
from playwright.sync_api import sync_playwright

srv = subprocess.Popen(["node", "--no-warnings", "tests/account_server.mjs"])
time.sleep(1.5)
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        c = b.new_context(viewport={"width": 360, "height": 740}, service_workers="block")
        c.add_init_script("Object.defineProperty(window,'BOOT_ENGINE',{value:'http://localhost:8795',writable:false});try{localStorage.setItem('z:consent','no')}catch(e){}")
        pg = c.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto("http://localhost:8798/help.html")
        tel = pg.evaluate("[...document.querySelectorAll('a[href^=tel]')].map(a=>a.getAttribute('href').slice(4))")
        assert set(tel) == {"112", "1930", "1915", "1800112100", "14416", "181", "1098", "14567", "18002089988"}, tel
        for a in pg.evaluate("[...document.querySelectorAll('.hl small a')].map(a=>a.href)"):
            assert re.search(r"\.(gov|nic)\.in/", a), a
        pg.click("[data-side=brand]")
        assert pg.is_visible("#brand") and not pg.is_visible("#me")
        pg.select_option("#r-k", "An order")
        pg.fill("#r-t", "The parcel never came and the shop has stopped answering. I want a refund.")
        pg.click("#rf button")
        pg.wait_for_selector("#r-out .code")
        code = pg.inner_text("#r-out .code")
        pg.click("#r-s")
        pg.wait_for_selector("#t-x")
        pg.fill("#t-x", "They have replied now, thank you.")
        pg.click("#t-add")
        pg.wait_for_function("document.querySelectorAll('#t-out .th li').length===2")
        pg.click("#t-ok")
        pg.wait_for_selector("text=Solved.")
        try: pg.reload()
        except Exception: pg.wait_for_timeout(1500); pg.reload()  # the app reloads itself once when a new version takes over
        assert pg.input_value("#t-c") == code
        pg.wait_for_selector("text=Yours could be the first")
        pg.click("[data-try=Buying]")
        assert "handloom" in pg.input_value("#g-h")
        pg.fill("#g-b", "The shop says handloom but the price is very low. What should I look for?")
        pg.click("#g-ok")
        pg.click("#gf button[type=submit]")
        pg.wait_for_selector("dialog[open]")  # asks for the free account first
        assert not errs, errs
        b.close()
finally:
    srv.kill()
print("help page: ok")
