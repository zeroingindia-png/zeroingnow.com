# Sign in with a code in the Zeroing app, on the real engine and a real database: new, returning on a second phone, wrong code, checkout, skip, sign out, delete, codes off, Hindi.
import json, subprocess, sys, time, urllib.request
from playwright.sync_api import sync_playwright
E = "http://localhost:8795"; bad = []; ok = lambda c, m: bad.append(m) if not c else None; B = "http://127.0.0.1:8830/app/"
boot = subprocess.Popen(["python3", "tests/serve.py", "8798"], cwd="/home/claude/zeroing-boot"); srv = subprocess.Popen(["node", "--no-warnings", "tests/account_server.mjs"], cwd="/home/claude/zeroing-boot"); time.sleep(1.5); box = lambda: json.load(urllib.request.urlopen(E + "/test/box"))
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        def phone(w=390, h=844, hi=0):
            c = b.new_context(bypass_csp=True, viewport={"width": w, "height": h}, service_workers="block", timezone_id="Asia/Kolkata"); c.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url or "localhost:879" in r.request.url else (r.fulfill(body="ok") if "/cart/" in r.request.url else r.abort())); g = c.new_page(); g.on("pageerror", lambda e: bad.append(str(e)))
            g.add_init_script("window.ZENGINE='http://localhost:8795';" + ("localStorage.setItem('z:lang','hi')" if hi else "")); g.goto(B); g.wait_for_selector("#view h1"); g.wait_for_timeout(700); return c, g
        go = lambda g, h: (g.goto(B + h), g.wait_for_timeout(300)); wide = lambda g, n: ok(g.evaluate("document.documentElement.scrollWidth-innerWidth") <= 0, "sideways " + n)
        for w, hgt, hi, who in ((390, 844, 0, "asha"), (320, 568, 1, "bina"), (1280, 800, 0, "chitra")):
            m = who + "@example.in"; c, g = phone(w, hgt, hi)
            go(g, "#/me"); ok(g.locator(".box.acct .btn.main").count() == 1, who + " no way in"); g.screenshot(path=f"/tmp/join-{who}-me.png"); go(g, "#/store"); g.locator(".grid [data-bag]").first.click(); go(g, "#/bag"); g.locator("[data-pay]").first.click(); g.wait_for_selector("#je"); ok("join" in g.url, who + " asked before paying"); wide(g, "mail"); g.screenshot(path=f"/tmp/join-{who}-1.png")
            g.fill("#je", "nope"); g.click("[data-jf] .btn.main"); ok(g.locator("#jer").is_visible(), "bad email told"); g.fill("#je", m); g.click("[data-jf] .btn.main"); g.wait_for_selector("#jc"); wide(g, "code"); g.screenshot(path=f"/tmp/join-{who}-2.png"); code = box()[m]
            g.locator("#jc").press_sequentially("000000" if code != "000000" else "111111"); g.wait_for_selector("#jer:not([hidden])"); ok(g.input_value("#jc") == "", "wrong code cleared"); g.locator("#jc").press_sequentially(code); g.wait_for_selector("#ja"); wide(g, "about")
            g.fill("#jn", who.title()); g.click("[data-jc=shops][data-v=me]"); g.click("[data-jc=shops][data-v=home]"); g.locator("[data-jc=likes]").nth(1).click(); g.click("[data-jc=budget][data-v='2500']"); g.click("[data-jc=budget][data-v='1000']"); ok(g.locator("[data-jc=budget][aria-pressed=true]").count() == 1, "one budget"); g.fill("#jl", "brass lamp"); g.fill("#jt", "Pune"); g.screenshot(path=f"/tmp/join-{who}-3.png", full_page=True)
            ok(not g.is_checked("#js") and not g.is_checked("#jw") and not g.is_checked("#ja"), "nothing ticked for them"); g.click("[data-jf] .btn.main"); g.wait_for_timeout(200); ok("join" in g.url, "needs 18+"); g.check("#js"); g.check("#ja"); g.click("[data-jf] .btn.main"); g.wait_for_selector("[data-pay]"); ok(g.locator("[data-pay]").count() == 1, "back at the bag")
            go(g, "#/store"); g.locator(".grid [data-bag]").nth(2).click(); g.wait_for_timeout(2300); go(g, "#/me"); g.reload(); g.wait_for_selector(".box.acct h2"); g.wait_for_timeout(700); ok(who.title() in g.inner_text(".box.acct"), "name shows"); g.screenshot(path=f"/tmp/join-{who}-4.png")
            c2, g2 = phone(); time.sleep(0); urllib.request.urlopen(E + "/test/box"); go(g2, "#/join"); g2.fill("#je", m); g2.click("[data-jf] .btn.main"); g2.wait_for_selector("#jc, #jer:not([hidden])"); again = box()[m]
            if again == code: g2.locator("#jc").press_sequentially(again); g2.wait_for_selector("#jer:not([hidden])"); g2.wait_for_timeout(41000); go(g2, "#/me"); go(g2, "#/join"); g2.click("[data-j=mail]"); g2.fill("#je", m); g2.click("[data-jf] .btn.main"); g2.wait_for_selector("#jc"); again = box()[m]
            g2.locator("#jc").press_sequentially(again); g2.wait_for_selector(".box.acct"); ok(g2.inner_text("#tabs .cnt") == "2", who + " bag came along"); go(g2, "#/join"); ok(g2.input_value("#jl") == "brass lamp", "answers came along"); g2.click("[data-j=out]"); g2.wait_for_selector(".box.acct .btn.main"); ok(g2.locator("#tabs .cnt").count() == 0, "shared phone keeps nothing"); c2.close()
            go(g, "#/join"); g.click("[data-j=del]"); g.click("[data-j=del]"); g.wait_for_selector(".box.acct .btn.main"); c.close()
        c, g = phone(); go(g, "#/store"); g.locator(".grid [data-bag]").first.click(); go(g, "#/bag"); g.locator("[data-pay]").first.click(); g.click("[data-j=skip]"); g.wait_for_selector("[data-pay]")
        with c.expect_page() as pg: g.locator("[data-pay]").first.click()
        ok("/cart/" in pg.value.url, "skip goes to checkout"); c.close()
        urllib.request.urlopen(E + "/test/off"); c, g = phone(); go(g, "#/me"); ok(g.locator(".box.acct").count() == 0, "hidden while codes are off"); go(g, "#/store"); g.locator(".grid [data-bag]").first.click(); go(g, "#/bag")
        with c.expect_page() as pg: g.locator("[data-pay]").first.click()
        ok("/cart/" in pg.value.url, "checkout still works while codes are off"); go(g, "#/join"); ok(g.locator("#je").count() == 0, "says soon"); c.close()
        # an account from before codes began: it is asked to prove its email once, in the app and in Boot
        for where in ("app/#/me", "boot/#more"):
            urllib.request.urlopen(E + "/test/off"); m = f"old{len(where)}@example.in"; t = json.load(urllib.request.urlopen(urllib.request.Request(E + "/api/account/create", json.dumps({"kind": "shopper", "email": m, "phone": "9812345678", "agree": True}).encode(), {"content-type": "application/json"})))["token"]; urllib.request.urlopen(E + "/test/on")
            c, g = phone(); g.add_init_script(f"if(!localStorage.getItem('boot:session'))localStorage.setItem('boot:session',{json.dumps(t)});Object.defineProperty(window,'BOOT_ENGINE',{{value:'http://localhost:8795',writable:false}})"); g.goto("http://127.0.0.1:8830/" + where if where[0] == "a" else "http://localhost:8798/#more"); g.reload(); g.wait_for_timeout(1500)
            if where[0] == "a": ok("Check your email" in g.inner_text(".box.acct"), "app does not ask an old account for a code"); g.click(".box.acct a"); g.click("[data-j=prove]"); g.wait_for_selector("#jc"); g.locator("#jc").press_sequentially(box()[m]); g.wait_for_selector(".box.acct"); go(g, "#/join"); ok(g.locator("[data-j=prove]").count() == 0 and "Email checked" in g.inner_text("#view"), "app: still asks after the code")
            else:
                if g.locator("[data-ac=prove]").count() == 0: bad.append("Boot does not ask an old account for a code")
                else: g.click('[data-tab="more"]'); g.click("[data-ac=prove]"); g.wait_for_selector("#ac-c"); g.locator("#ac-c").press_sequentially(box()[m]); g.wait_for_timeout(900); ok(g.locator("[data-ac=prove]").count() == 0, "Boot: still asks after the code")
            c.close()
        # Continue with Google: there and back, new and returning, in the app and in Boot; a made-up answer does nothing
        urllib.request.urlopen(E + "/test/google-on"); from urllib.parse import urlparse, parse_qs, quote
        def goog(email, forged=False):
            c, g = phone(); c.add_init_script("Object.defineProperty(window,'BOOT_ENGINE',{value:'http://localhost:8795',writable:false})")
            def there(r):
                q = {k: v[0] for k, v in parse_qs(urlparse(r.request.url).query).items()}; ok(q["response_type"] == "id_token" and q["scope"] == "openid email profile" and q["redirect_uri"].endswith("/app/in/"), "asks Google for too much or the wrong thing"); note = urllib.request.urlopen(f"{E}/test/google?nonce={quote(q['nonce'])}&email={quote(email)}").read().decode()
                r.fulfill(status=302, headers={"location": q["redirect_uri"].replace("127.0.0.1:8830", "127.0.0.1:8830") + "#" + f"state={'wrong' if forged else quote(q['state'])}&id_token={note}"})
            c.route("https://accounts.google.com/**", there); return c, g
        c, g = goog("ravi@gmail.com"); go(g, "#/join"); g.wait_for_selector(".goog"); wide(g, "google"); g.screenshot(path="/tmp/join-google.png"); g.click(".goog"); g.wait_for_selector("#ja"); ok(g.input_value("#jn") == "Ravi", "name from Google"); ok("id_token" not in g.url, "note left in the address"); 
        # an address is optional, checked, shown in the bag with one tap to copy, never in a web address, and gone when it is cleared
        g.check("#ja"); g.fill("#js1", "12 Lane 3"); g.fill("#js4", "4!"); g.click("[data-jf] .btn.main"); g.wait_for_selector("#jer:not([hidden])"); ok("PIN" in g.inner_text("#jer"), "a wrong PIN is told"); g.fill("#js4", "411 007"); g.fill("#jt", "Pune"); g.fill("#js3", "Maharashtra"); wide(g, "address"); g.locator("#js1").scroll_into_view_if_needed(); g.screenshot(path="/tmp/join-addr.png")
        g.click("[data-jf] .btn.main"); g.wait_for_selector(".box.acct"); ok("Ravi" in g.inner_text(".box.acct"), "Google makes an account"); c.grant_permissions(["clipboard-read", "clipboard-write"]); go(g, "#/store"); g.locator(".grid [data-bag]").first.click(); go(g, "#/bag"); wide(g, "address in the bag"); g.locator("[data-adr]").scroll_into_view_if_needed(); g.screenshot(path="/tmp/join-bag.png"); g.click("[data-adr]"); g.wait_for_timeout(300); ok(g.evaluate("navigator.clipboard.readText()") == "Ravi\n12 Lane 3\nPune, Maharashtra, 411007", "address copied")
        with c.expect_page() as pg: g.locator("[data-pay]").first.click()
        ok("Lane" not in pg.value.url and "411007" not in pg.value.url, "the address never goes in a link"); go(g, "#/join"); ok(g.input_value("#js4") == "411007", "address comes back"); [g.fill(x, "") for x in ("#js1", "#js2", "#js3", "#js4")]; g.click("[data-jf] .btn.main"); g.wait_for_timeout(900); go(g, "#/bag"); ok(g.locator("[data-adr]").count() == 0, "address cleared"); c.close()
        c, g = goog("ravi@gmail.com"); go(g, "#/join"); g.click(".goog"); g.wait_for_selector(".box.acct h2"); ok("Ravi" in g.inner_text(".box.acct"), "Google brings them back"); c.close()
        c, g = goog("ravi@gmail.com", True); go(g, "#/join"); g.click(".goog"); g.wait_for_selector(".warnb"); ok(g.locator("#je").count() == 1, "a forged answer signs nobody in"); c.close()
        c, g = goog("me@firm.in"); go(g, "#/join"); g.click(".goog"); g.wait_for_selector(".warnb"); ok(g.input_value("#je") == "me@firm.in", "an address Google can't vouch for goes to a code"); c.close()
finally: srv.kill(); boot.kill()
print("\n".join(dict.fromkeys(bad)) or "sign in: ok"); sys.exit(bool(bad))
