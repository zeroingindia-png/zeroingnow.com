"""Two free checks, the account wall, sign-up and sign-in with an emailed code, and delete, in a real browser."""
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
        c = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, accept_downloads=True)
        c.add_init_script("Object.defineProperty(window,'BOOT_ENGINE',{value:'http://localhost:8795',writable:false});try{localStorage.setItem('z:consent','no')}catch(e){}")
        pg = c.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto("http://localhost:8798/?nointake=1")
        pg.click('[data-tab="product"]')
        pg.wait_for_selector("#freeleft:not(.hidden)")
        assert "4 free checks" in pg.inner_text("#freeleft")

        def check(n):
            pg.fill("#purl", f"https://haldi.example.in/p/gel-{n}")
            pg.click("#pgo")

        for n in (1, 2, 4, 5):
            check(n)
            pg.wait_for_selector("#presult:not(.hidden)", timeout=30000)
            pg.click("#pagain")
        pg.wait_for_function("document.getElementById('freeleft').textContent.includes('Create a free account')")
        check(3)
        pg.wait_for_selector("dialog.ac[open]")
        pg.screenshot(path="/tmp/ac1.png")
        code = lambda e: json.load(urllib.request.urlopen("http://localhost:8795/test/box"))[e]
        pg.click("#ac-go")
        assert "email" in pg.inner_text(".ac .er")
        pg.fill("#ac-e", "asha@example.in")
        pg.click("#ac-go")
        pg.wait_for_selector("#ac-c")
        pg.screenshot(path="/tmp/ac2.png")
        pg.fill("#ac-c", "000000" if code("asha@example.in") != "000000" else "000001")
        pg.wait_for_function("document.querySelector('.ac .er').textContent.includes('not the code')")
        pg.fill("#ac-c", code("asha@example.in"))  # sends itself at six numbers
        pg.wait_for_selector("#ac-a")
        pg.screenshot(path="/tmp/ac5.png")
        pg.fill("#ac-t2", "98765 43210")
        pg.click("#ac-go")
        assert "18 or older" in pg.inner_text(".ac .er")
        pg.check("#ac-a")
        pg.click("#ac-go")
        pg.wait_for_selector("#presult:not(.hidden)", timeout=30000)  # the check they asked for runs by itself

        # brand tools: a shopper adds a brand, then the tool opens
        pg.click('[data-tab="check"]')
        pg.screenshot(path="/tmp/ac3.png")
        pg.click('#brandneed [data-ac="newbrand"]')
        pg.fill("#ac-n", "Haldi Works")
        pg.fill("#ac-s", "haldi.example.in")
        pg.click("#ac-go")
        pg.wait_for_selector("#brandneed.hidden", state="attached")

        # sign out, back in with a new code, then delete
        pg.click('[data-tab="more"]')
        pg.screenshot(path="/tmp/ac4.png")
        pg.click('#acct [data-ac="out"]')
        pg.click('#acct [data-ac="new"]')
        pg.fill("#ac-e", "asha@example.in")
        pg.press("#ac-e", "Enter")
        pg.wait_for_selector("#ac-c")
        pg.fill("#ac-c", code("asha@example.in"))
        pg.wait_for_selector('#acct [data-ac="out"]')
        assert "Haldi Works" in pg.inner_text("#acct")
        pg.click('#acct [data-ac="del"]')
        pg.click("#ac-go")
        pg.wait_for_selector('#acct [data-ac="new"]')
        # before the sender is connected: details first, no dead end
        urllib.request.urlopen("http://localhost:8795/test/off")
        try: pg.reload()
        except Exception: pg.wait_for_timeout(1500); pg.reload()  # the app reloads itself once when a new version takes over
        pg.click('[data-tab="more"]')
        pg.wait_for_function("document.querySelector('#acct [data-ac=new]')?.textContent.includes('Create')")
        pg.click('#acct [data-ac="new"]')
        pg.fill("#ac-e", "ravi@example.in"); pg.fill("#ac-t2", "9876543211"); pg.check("#ac-a")
        pg.click("#ac-go")
        pg.wait_for_selector('#acct [data-ac="out"]')
        assert not errs, errs
        b.close()
    print("account screens: ok")
finally:
    srv.kill()
