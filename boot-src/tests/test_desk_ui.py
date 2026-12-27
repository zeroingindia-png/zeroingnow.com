"""The team's desk in a real browser: closed to everyone else; read, reply, open a contact, say yes, hide, done. And the price record says how long Boot has watched."""
import datetime, json, re, subprocess, time, urllib.request
from playwright.sync_api import sync_playwright
srv = subprocess.Popen(["node", "--no-warnings", "tests/account_server.mjs"]); time.sleep(1.5); E = "http://localhost:8795"; EVIL = '<img src=x onerror="window.hacked=1">'
def post(p, b): return json.loads(urllib.request.urlopen(urllib.request.Request(E + "/api/" + p, json.dumps(b).encode(), {"content-type": "application/json"})).read())
def join(mail, kind, site=""):
    post("account/code", {"email": mail}); code = json.loads(urllib.request.urlopen(E + "/test/box").read())[mail]; r = post("account/enter", {"email": mail, "code": code})
    return post("account/create", {"email": mail, "phone": "9876543210", "proof": r["proof"], "kind": kind, "name": "Neem", "site": site, "agree": True})["token"]
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); zi = join("zi@z.in", "shopper"); urllib.request.urlopen(E + "/test/staff").read(); maker = join("m@neem.in", "brand", "@neem.soap")
        code = post("help/report", {"kind": "An order", "text": "The parcel never came " + EVIL + " and nobody answers."})["code"]
        post("tell", {"kind": "wrong", "text": "The price is old " + EVIL, "email": "s@x.in", "page": "t/abc"}); post("appeal", {"url": "https://a.in/x", "what": "Boot misread our address on the page", "contact": "asha@a.in"}); post("suggest", {"brand": "Good " + EVIL, "url": "https://good.in"})
        L = {"name": "Blue Towel", "price": "650", "cat": "Home", "who": "Lakshmi", "town": "Chennimalai", "of": "Cotton", "size": "150 cm", "back": "Write in 7 days", "reach": "@neem.soap", "from": "Erode", "url": "https://www.instagram.com/neem.soap/", "pics": ["https://a.in/1.jpg"]}
        one = post("listings/save", {"listing": L, "send": True, "token": maker})["id"]; two = post("listings/save", {"listing": {**L, "name": "Red Rug"}, "send": True, "token": maker})["id"]
        rv = post("review", {"item": "guide:towel", "kind": "complaint", "complaint": "refund", "cat": "Home", "body": "It came torn and they never answered me."})["id"]; post("review/report", {"kind": "review", "id": rv})
        for w, dark in ((360, False), (1200, True)):
            c = b.new_context(viewport={"width": w, "height": 800}, service_workers="block", color_scheme="dark" if dark else "light"); c.add_init_script(f"Object.defineProperty(window,'BOOT_ENGINE',{{value:'{E}',writable:false}});try{{localStorage.setItem('z:consent','no');if(!sessionStorage.t)localStorage.removeItem('boot:session')}}catch(e){{}}")
            pg = c.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.route(re.compile("^https://"), lambda r: r.abort())  # noqa: B023
            def as_(t): pg.evaluate("(t) => { sessionStorage.t = 1; localStorage.setItem('boot:session', t); }", t); pg.reload(); pg.wait_for_timeout(500)  # noqa: B023
            pg.goto("http://localhost:8798/desk.html"); pg.wait_for_selector("text=for the team at Zeroing"); assert pg.is_visible("text=Sign in"); assert pg.get_attribute("meta[name=robots]", "content").startswith("noindex")
            as_(maker); pg.wait_for_selector("text=for the team at Zeroing"); assert not pg.locator(".q").count(), "a maker sees the desk"
            pg.goto("http://localhost:8798/?nointake=1"); pg.wait_for_timeout(500); assert not pg.locator('a[href="desk.html"]').count(), "the link shows to a maker"
            as_(zi); assert pg.locator('a[href="desk.html"]').count() == 1, "no way in for the team"; pg.goto("http://localhost:8798/desk.html"); pg.wait_for_selector(".q")
            assert pg.evaluate("document.documentElement.scrollWidth - innerWidth") <= 0, "sideways"; assert not pg.evaluate("window.hacked"); assert "s@x.in" not in pg.content() and "asha@a.in" not in pg.content(), "a contact shows by itself"; pg.screenshot(path=f"/tmp/desk-{w}.png", full_page=True)
            if w == 1200: c.close(); continue
            q = lambda s: pg.locator(f'[data-on="{s}"]').first  # noqa: B023
            q("tells").locator('[data-act="contact"]').click(); pg.wait_for_selector("text=s@x.in"); q("tells").locator('[data-act="done"]').click(); pg.wait_for_function("document.querySelectorAll('[data-on=tells]').length === 1")
            that = q("tells"); that.locator('[data-act="hide"]').click(); assert "few words" in that.inner_text(); that.locator(".why").fill("About another shop"); that.locator('[data-act="hide"]').click(); pg.wait_for_selector("text=Press Done when"); assert not post("reviews", {"item": "guide:towel", "cat": "Home"})["reviews"]
            q("help").locator("textarea").fill("We have written to the shop."); q("help").locator('[data-act="reply"]').click(); pg.wait_for_selector("text=Reply sent."); assert post("help/read", {"code": code})["status"] == "answered"
            for s in ("appeals", "suggestions"): q(s).locator('[data-act="done"]').click(); pg.wait_for_function(f"!document.querySelector('[data-on={s}]')")
            post("listings/save", {"id": one, "listing": {**L, "name": "Blue Towel, new"}, "send": True, "token": maker}); it = pg.locator(f'[data-id="{one}"]').first; it.locator('[data-act="yes"]').click(); pg.wait_for_selector("text=changed after you opened it"); assert "Blue Towel, new" in pg.inner_text("#desk")
            pg.locator(f'[data-id="{one}"]').first.locator('[data-act="yes"]').click(); pg.wait_for_function("document.getElementById('say').textContent.includes(\"It's up\")"); other = pg.locator(f'[data-id="{two}"]').first; other.locator('[data-act="contact"]').click(); pg.wait_for_selector("text=m@neem.in"); other.locator('[data-act="back"]').click(); assert "few words" in other.inner_text(); other.locator(".why").fill("Add the size"); other.locator('[data-act="back"]').click(); pg.wait_for_function("document.getElementById('say').textContent.includes('Sent back')")
            pg.click("summary:has-text('Listings people see now')"); d = pg.locator(f'details [data-id="{one}"]'); d.locator(".why").fill("Not theirs to sell"); d.locator('[data-act="down"]').click(); pg.wait_for_function("document.getElementById('say').textContent.includes('Sent back')"); assert not post("listings/live", {})["listings"]
            pg.evaluate("localStorage.setItem('boot:lang','hi');localStorage.setItem('z:lang','hi')"); pg.reload(); pg.wait_for_selector(".q"); pg.wait_for_timeout(300); t = pg.evaluate("""() => { const o = [], w = document.createTreeWalker(document.querySelector('main'), 4); let n; while ((n = w.nextNode())) { const e = n.parentElement, x = n.nodeValue.trim(); if (/[a-z]{3}/.test(x) && e.getClientRects().length && !e.closest('[data-noi18n]')) o.push(x); } return o; }"""); assert not t, ("English left in Hindi", t[:8])
            assert not errs, errs; c.close()
        # the price record: "since" until there are thirty days, and an old price only when this one is really below every price before it
        day = lambda n: (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=5.5) - datetime.timedelta(days=n)).strftime("%Y-%m-%d"); rec = lambda p: {"p": p, "c": day(0), "n": 9}
        P = {"updated": day(0), "items": {"a.in/new": rec([[day(9), 500, 0], [day(5), 1000, 0], [day(2), 800, 0]]), "a.in/old": rec([[day(40), 900, 0], [day(3), 700, 0]]), "a.in/two": rec([[day(9), 900, 0], [day(5), 1000, 0], [day(2), 800, 0]])}}
        c = b.new_context(service_workers="block"); pg = c.new_page(); pg.route(re.compile("^https://"), lambda r: r.fulfill(json=P, headers={"access-control-allow-origin": "*"}) if "prices.json" in r.request.url else r.abort()); pg.goto("http://localhost:8798/sale.html"); pg.evaluate("BootPrices.ready"); g = lambda k, f="get": pg.evaluate(f"BootPrices.{f}('https://a.in/{k}')")
        assert re.search(r"Lowest since \d+ \w{3,}: <b>₹500", g("new", "record")) and "30 days" not in g("new", "record"), repr(g("new", "record")); assert "Lowest in the last 30 days" in g("old", "record")
        assert g("new")["drop"] is None, "800 is not a fall when it was 500"; assert g("old")["drop"]["from"] == 900; assert g("two")["drop"]["from"] == 900, "the lowest before, never the highest"; b.close()
    print("desk in a browser: ok")
finally:
    srv.kill()
