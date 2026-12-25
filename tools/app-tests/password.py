# Passwords in the Zeroing app and in Boot, on the real engine: set one while joining, sign in with it elsewhere, change it, forget it, take it off. English and Hindi, phone and laptop.
import json, os, subprocess, sys, time, urllib.request
from playwright.sync_api import sync_playwright
BOOT = os.environ.get("BOOT_REPO", "/home/claude/zeroing-boot"); ROOT = os.environ.get("SITE", "public"); bad = []; ok = lambda c, m: bad.append(m) if not c else None
E = "http://localhost:8896"; B = "http://127.0.0.1:8880"
srv = subprocess.Popen(["node", "--no-warnings", "tests/account_server.mjs"], cwd=BOOT, env={**os.environ, "PORT": "8896"}); web = subprocess.Popen([sys.executable, "-m", "http.server", "8880", "--bind", "127.0.0.1", "-d", ROOT], stderr=subprocess.DEVNULL); time.sleep(2)
box = lambda: json.load(urllib.request.urlopen(E + "/test/box"))
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        def phone(w=390, h=844, hi=0):
            c = b.new_context(viewport={"width": w, "height": h}, service_workers="block", bypass_csp=True); sent = []
            c.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url or "localhost" in r.request.url else r.abort()); c.on("request", lambda r: sent.append(r.post_data or "") if r.method == "POST" else None)
            c.add_init_script(f"window.ZENGINE='{E}';Object.defineProperty(window,'BOOT_ENGINE',{{value:'{E}',writable:false}});" + ("localStorage.setItem('z:lang','hi');localStorage.setItem('boot:lang','hi')" if hi else "")); g = c.new_page(); g.on("pageerror", lambda e: bad.append("error " + str(e))); return c, g, sent
        wide = lambda g, n: ok(g.evaluate("document.documentElement.scrollWidth-innerWidth") <= 0, "sideways " + n)
        for w, hh, hi, who in ((390, 844, 0, "asha"), (320, 568, 1, "bina"), (1280, 800, 0, "chitra")):
            m, one, two = who + "@example.in", "mango tree by the well", "rain on a tin roof"; c, g, sent = phone(w, hh, hi)
            g.goto(B + "/app/#/join"); g.wait_for_selector("#je"); g.fill("#je", m); g.click("[data-jf] .btn.main"); g.wait_for_selector("#jc"); g.locator("#jc").press_sequentially(box()[m]); g.wait_for_selector("#ja")
            g.fill("#jn", who); g.check("#ja"); g.fill("#jk", "password123"); g.click("[data-jf] .btn.main"); g.wait_for_selector("#jer:not([hidden])"); ok("join" in g.url, "an easy password is stopped"); g.click("[data-eye=jk]"); ok(g.get_attribute("#jk", "type") == "text", "show"); g.click("[data-eye=jk]"); wide(g, who + " about")
            g.fill("#jk", one); g.screenshot(path=f"/tmp/pw-{who}-new.png", full_page=True); g.click("[data-jf] .btn.main"); g.wait_for_selector(".box.acct h2", timeout=20000); g.wait_for_timeout(1800)
            # another phone, with the password
            c2, g2, sent2 = phone(w, hh, hi); g2.goto(B + "/app/#/join"); g2.wait_for_selector("[data-j=pass]"); g2.fill("#je", m); g2.click("[data-j=pass]"); g2.wait_for_selector("#jk"); ok(g2.input_value("#je") == m, "email carried over"); wide(g2, who + " pass"); g2.screenshot(path=f"/tmp/pw-{who}-in.png")
            g2.fill("#jk", "mango tree by the wall"); g2.click("[data-jf] .btn.main"); g2.wait_for_selector("#jer:not([hidden])", timeout=20000); g2.fill("#jk", one); g2.keyboard.press("Enter"); g2.wait_for_selector(".box.acct h2", timeout=20000); ok(who in g2.inner_text(".box.acct"), who + " in with a password")
            # change it there: the first phone is signed out
            g2.goto(B + "/app/#/join"); g2.wait_for_selector("[data-j=key]"); g2.click("[data-j=key]"); g2.wait_for_selector("#jo"); wide(g2, who + " change"); g2.screenshot(path=f"/tmp/pw-{who}-change.png"); g2.fill("#jo", one); g2.fill("#jk", two); g2.click("[data-jf] .btn.main"); g2.wait_for_selector("[data-j=key]", timeout=20000)
            g.reload(); g.goto(B + "/app/#/join"); g.wait_for_selector("#je"); ok(g.locator("[data-j=key]").count() == 0, "the other phone was signed out")
            # Boot, same account, same password; then take it off
            c3, g3, sent3 = phone(w, hh, hi); g3.goto(B + "/boot/#more"); g3.wait_for_timeout(1200); g3.evaluate("document.querySelector('[data-tab=more]').click()"); g3.click("#acct [data-ac=new]"); g3.fill("#ac-e", m); g3.click("#ac-pw"); g3.wait_for_selector("#ac-k"); g3.screenshot(path=f"/tmp/pw-{who}-boot.png"); wide(g3, who + " boot")
            g3.fill("#ac-k", two); g3.click("#ac-go"); g3.wait_for_selector("#acct [data-ac=key]", timeout=20000); g3.click("#acct [data-ac=key]"); g3.wait_for_selector("#ac-o"); g3.screenshot(path=f"/tmp/pw-{who}-boot2.png"); g3.fill("#ac-o", two); g3.click("#ac-off"); g3.wait_for_function("!document.querySelector('#ac-o')", timeout=20000); g3.click("#ac-go"); ok(g3.locator("#acct [data-ac=key]").count() == 1, "still signed in")
            ok(not any(x in s for s in sent + sent2 + sent3 for x in (one, two, "password123")), "a password left the phone")
            if hi: ok("पासवर्ड" in g3.inner_text("#acct"), "Hindi in Boot")
            for x in (c, c2, c3): x.close()
finally: srv.kill(); web.kill()
print("\n".join(dict.fromkeys(bad)) or "password screens: ok"); sys.exit(bool(bad))
