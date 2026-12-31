"""A brand applies on the join page: the picks open their question, what is typed is kept until it is sent, Boot hands over what was typed, and one of desk or inbox is enough. Needs the built site on 8850."""
import json, sys
from playwright.sync_api import sync_playwright
H = "http://127.0.0.1:8850"; bad = []; ok = lambda c, m: bad.append(m) if not c else None
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, desk, mail in ((390, True, True), (1280, True, False), (320, False, True), (390, False, False)):
        got = {}; c = b.new_context(viewport={"width": w, "height": 844}, service_workers="block")
        def r(x):
            u = x.request.url
            if "127.0.0.1" in u: return x.continue_()
            if "/api/suggest" in u and x.request.method == "POST": got["desk"] = json.loads(x.request.post_data); return x.fulfill(json={"saved": True, "note": "x"} if desk else {"error": "Busy"}, headers={"access-control-allow-origin": "*"})
            if "formsubmit" in u and x.request.method == "POST": got["mail"] = json.loads(x.request.post_data); return x.fulfill(json={"success": "true" if mail else "false"}, headers={"access-control-allow-origin": "*"})
            if x.request.method == "OPTIONS": return x.fulfill(status=204, headers={"access-control-allow-origin": "*", "access-control-allow-headers": "*"})
            return x.abort()
        c.route("**/*", r); g = c.new_page(); er = []; g.on("pageerror", lambda e: er.append(str(e)))
        g.goto(H + "/"); g.evaluate("sessionStorage.setItem('zeroing:mine', JSON.stringify({brand:'Kala Tees',instagram:'@kala.tees'}))"); g.goto(H + "/join.html#apply"); g.wait_for_timeout(500)
        ok(g.input_value("#j-brand") == "Kala Tees" and g.input_value("#j-insta") == "@kala.tees", "Boot's words did not come along")
        g.click("form[data-form=join] button[type=submit]"); ok("email" in g.inner_text("form[data-form=join] .status").lower(), "says what is missing"); g.fill("#j-email", "kala@tees.in"); g.fill("#j-makes", "T-shirts with Tamil verses"); g.fill("#j-usp", "One letterer draws every line"); g.fill("#j-hands", "Six stitchers in Tiruppur")
        ok(not g.is_visible("#j-earth"), "questions open before they are picked"); g.click("label[for=j-on-earth]"); ok(g.is_visible("#j-earth"), "a pick does not open"); g.fill("#j-earth", "Offcuts become bags"); g.click("label[for=j-on-design]"); g.fill("#j-design", "x"); g.click("label[for=j-on-design]"); ok(g.input_value("#j-design") == "", "unpicking keeps the words")
        ok(g.evaluate("document.documentElement.scrollWidth - innerWidth") <= 0, f"sideways at {w}"); g.reload(); g.wait_for_timeout(500); ok(g.input_value("#j-usp").startswith("One letterer") and g.is_visible("#j-earth") and g.is_visible("#j-kept"), "not kept after a reload")
        g.click("form[data-form=join] button[type=submit]"); ok("founder" in g.inner_text("form[data-form=join] .status").lower(), "founder is not asked for"); g.fill("#j-founder", "Kala"); g.fill("#j-city", "Tiruppur"); g.fill("#j-year", "22"); g.fill("#j-phone", "98765 43210"); g.click("form[data-form=join] button[type=submit]"); ok("four numbers" in g.inner_text("form[data-form=join] .status"), "a short year goes through"); g.fill("#j-year", "2022")
        g.click("label[for=j-on-other]"); g.fill("#j-other", "A mending class")
        g.locator("#apply").screenshot(path=f"/tmp/apply-{w}.png"); g.check("#j-consent"); g.click("form[data-form=join] button[type=submit]"); g.wait_for_timeout(700); s = g.inner_text("form[data-form=join] .status")
        if desk or mail: ok("Thank you" in s, f"sent, but says: {s}"); ok(g.input_value("#j-usp") == "" and not g.evaluate("localStorage.getItem('zeroing:apply')"), "words stay after sending")
        else: ok("Thank you" not in s and g.input_value("#j-usp"), "a failure must not lose the words or say thank you")
        d = got.get("desk", {}); ok(d.get("own") is True and d.get("agree") is True and d.get("earth") == "Offcuts become bags" and d.get("other") == "A mending class" and d.get("founder") == "Kala" and d.get("year") == "2022" and "98765" in d.get("phone", "") and d.get("social") == "@kala.tees" and d.get("email") == "kala@tees.in", f"desk got {d}"); ok(got.get("mail", {}).get("hands"), "inbox got no story"); ok(not er, er); c.close()
    b.close()
print("\n".join(map(str, dict.fromkeys(map(str, bad)))) or "a brand applies: ok"); sys.exit(bool(bad))
