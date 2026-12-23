"""The maker desk in a real browser: a workshop adds itself, a brand is asked to prove its site, Hindi, no sideways scroll."""
import json
import subprocess
import time
import urllib.request

from playwright.sync_api import sync_playwright

srv = subprocess.Popen(["node", "--no-warnings", "tests/account_server.mjs"])
time.sleep(1.5)
try:
    with sync_playwright() as p:
        b = p.chromium.launch()

        def ctx(**k):
            c = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, **k)
            c.add_init_script("Object.defineProperty(window,'BOOT_ENGINE',{value:'http://localhost:8795',writable:false});try{localStorage.setItem('z:consent','no')}catch(e){}")
            pg = c.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            return pg

        def sign_up(pg, email="a@example.com", brand=None):
            pg.wait_for_selector("dialog.ac[open]")
            pg.fill("#ac-e", email)
            pg.click("#ac-go")
            pg.wait_for_selector("#ac-c")
            pg.fill("#ac-c", json.load(urllib.request.urlopen("http://localhost:8795/test/box"))[email])
            pg.wait_for_selector("#ac-t2")
            if brand:
                pg.fill("#ac-n", brand[0])
                pg.fill("#ac-s", brand[1])
            pg.fill("#ac-t2", "9876543210")
            pg.check("#ac-a")
            pg.click("#ac-go")

        errs = []
        U = "http://localhost:8798/workshops.html"
        pg = ctx()
        pg.goto(U)
        pg.wait_for_selector("#gop")
        assert "No workshops listed yet" in pg.inner_text("#wsl")
        assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth")
        pg.click('[data-side="maker"]')
        assert pg.url.endswith("#maker")
        pg.fill("#w-n", "Bagru Hand Block")
        assert pg.is_hidden("#w-lb")
        pg.locator("#w-cr label", has_text="Skincare").click()
        assert pg.is_visible("#w-li")
        pg.locator("#w-cr label", has_text="Skincare").click()
        pg.locator("#w-cr label", has_text="Block print").click()
        for i, v in {"w-l": "@bagru.block", "w-ci": "Bagru", "w-m": "50 metres", "w-d": "20", "w-s": "400"}.items():
            pg.fill("#" + i, v)
        pg.check("#w-ok")
        pg.click("#wf button[type=submit]")
        sign_up(pg)
        pg.wait_for_selector("#wst .code")
        assert pg.inner_text("#wst .code").startswith("BOOT-")
        assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth")
        try: pg.reload()
        except Exception: pg.wait_for_timeout(1500); pg.reload()  # the app reloads itself once when a new version takes over
        pg.wait_for_function("document.getElementById('w-n').value==='Bagru Hand Block'")

        br = ctx()
        br.goto(U)
        br.click("#gop")
        br.fill("#j-t", "Block-printed cotton")
        br.fill("#j-n", "Two-colour print on 44 inch cotton, for summer shirts, soft finish.")
        br.fill("#j-q", "200 metres")
        br.select_option("#j-m", "yes")
        br.check("#j-ok")
        br.click("#jf button[type=submit]")
        sign_up(br, "b@example.com", ("Haldi Works", "haldi.example.in"))
        br.wait_for_selector("#vfj pre")
        assert "boot-verify" in br.inner_text("#vfj")
        assert br.input_value("#j-t") == "Block-printed cotton", "what was typed is kept"

        hi = ctx(locale="hi-IN")
        hi.goto(U)
        hi.wait_for_selector("#gop")
        for s in ("brand", "maker"):
            hi.click(f'[data-side="{s}"]')
            hi.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
            hi.wait_for_timeout(500)
            left = hi.evaluate("""()=>[...document.querySelectorAll('main *')].filter(e=>e.offsetParent&&!e.closest('[data-noi18n]')).flatMap(e=>[...e.childNodes]).filter(n=>n.nodeType===3&&/[A-Za-z]{4,}/.test(n.nodeValue)&&!/[\\u0900-\\u097f]/.test(n.nodeValue)).map(n=>n.nodeValue.trim())""")
            assert set(left) <= {"Instagram", "@zeroingnow"}, left
            assert hi.evaluate("document.documentElement.scrollWidth<=innerWidth")
        hi.goto("http://localhost:8798/brands/?want=bulk")
        assert hi.locator('[data-want="bulk"]').get_attribute("aria-pressed") == "true"
        assert not errs, errs
        b.close()
    print("workshops page: ok")
finally:
    srv.kill()
