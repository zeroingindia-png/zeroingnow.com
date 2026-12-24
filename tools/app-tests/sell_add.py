"""A maker adds their own things: by link, many at once, with pictures from the phone; saves, sends, changes; Zeroing says yes or asks for a change."""
import sys, json, re
from playwright.sync_api import sync_playwright
B = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8830") + "/sell.html"; bad = []; ok = lambda c, m: c or bad.append(m)
PIC = "public/media/closer-loom.webp"; EVIL = '<img src=x onerror=window.hacked=1>'
def world(g, kind="brand", staff=False, signed=True):
    W = {"l": [], "calls": [], "n": 0, "in": signed}
    def eng(r):
        path = re.sub(r"^https://[^/]+", "", r.request.url); b = json.loads(r.request.post_data or "{}"); W["calls"].append((path, b)); a = {"kind": kind, "name": "Neem & Co", "site": "neem.in", "since": "2026-12-01", "email": "a@b.in", "proven": True}
        if path == "/api/account/me": o = {"account": a if W["in"] else None, "free_left": 4, "codes": True}
        elif path == "/api/listings/read": o = {"error": "We couldn't find a product on that page. Paste the link of one product."} if "empty" in b["url"] else {"draft": {"name": "Neem Soap " + EVIL, "brand": "Neem & Co", "price": 180, "of": "Neem oil, coconut oil", "cat": "Hair and body", "url": b["url"], "pics": [f"https://neem.in/{i}.jpg" for i in range(5)]}, "says": {"who": "Hand cut by Asha in Pune " + EVIL, "town": "Made in Pune", "back": "Write within 7 days"}}
        elif path == "/api/listings/find": o = {"things": [{"url": f"https://neem.in/products/p{i}", "name": f"Thing {i} " + (EVIL if i == 1 else ""), "img": f"https://neem.in/{i}.jpg", "have": i == 0} for i in range(30)]}
        elif path == "/api/listings/photo": W["n"] += 1; ok(b["image"].startswith("data:image/jpeg;base64,") and len(b["image"]) < 850000, "phone picture not made smaller"); o = {"id": "a" * 14, "url": f"https://zeroing-boot.zeroingindia.workers.dev/api/shot/{'abcdefghjk'[W['n']] * 14}"}
        elif path == "/api/listings/save":
            x = b["listing"]
            if b.get("send") and not x["who"]: o = {"error": "Say who made it.", "field": "who"}
            else:
                i = b.get("id") or f"id{len(W['l'])}"; W["l"] = [y for y in W["l"] if y["id"] != i]; W["l"].insert(0, {**x, "id": i, "status": "sent" if b.get("send") else "draft", "note": "", "proven": False}); o = {"id": i, "status": W["l"][0]["status"], "proven": False}
        elif path == "/api/listings/mine": o = {"site": "neem.in", "staff": staff, "listings": W["l"]}
        elif path == "/api/listings/remove": W["l"] = [y for y in W["l"] if y["id"] != b["id"]]; o = {"removed": True}
        elif path == "/api/listings/review":
            if not staff: o = {"error": "Not found"}
            else:
                for y in W["l"]:
                    if y["id"] == b.get("id"): y["status"] = b["status"]; y["note"] = b.get("note", "")
                o = {"waiting": [{**y, "maker": "Neem", "site": "neem.in"} for y in W["l"] if y["status"] == "sent"]}
        elif path == "/api/verify/start": o = {"host": b["host"], "code": "boot-verify-12", "verified": False}
        else: o = {}
        r.fulfill(status=200, content_type="application/json", headers={"access-control-allow-origin": "*", "access-control-allow-headers": "*"}, body=json.dumps(o))
    def go(r):
        u = r.request.url
        if "localhost" in u or "127.0.0.1" in u: return r.continue_()
        if "/api/shot/" in u or "neem.in" in u: return r.fulfill(path=PIC)
        if "/api/" in u: return eng(r)
        r.abort()
    g.route("**/*", go); return W
with sync_playwright() as p:
    b = p.chromium.launch()
    for w in (320, 390, 820, 1280):
        c = b.new_context(viewport={"width": w, "height": 900}, service_workers="block"); g = c.new_page(); g.on("pageerror", lambda e: bad.append(f"{w} {e}")); W = world(g); g.goto(B); g.wait_for_timeout(500)
        T = lambda s: g.inner_text(s)
        g.fill("#lk-url", "neem"); g.click("#lk-go"); ok("full link" in T("#lk-ok"), "a bad link"); g.fill("#lk-url", "neem.in/empty"); g.click("#lk-go"); g.wait_for_timeout(200); ok("couldn't find" in T("#lk-ok"), "an empty page"); g.fill("#lk-url", "neem.in/products/soap"); g.click("#lk-go"); g.wait_for_timeout(500)
        ok(g.input_value("#mk-price") == "180" and g.input_value("#mk-cat") == "Hair and body" and g.input_value("#mk-link") == "https://neem.in/products/soap", "form not filled"); ok(g.locator(".pt img").count() == 5, "pictures"); ok("5 pictures" in T("#lk-ok"), T("#lk-ok")); ok("Pune" in T(".sug >> nth=0"), "no hint"); ok(g.input_value("#mk-who") == "", "who was filled without asking")
        g.click(".sug button >> nth=0"); ok("Asha" in g.input_value("#mk-who") and g.locator(".sug").count() == 2, "use this")
        g.set_input_files("#mk-pic", [PIC] * 5); g.wait_for_timeout(1500); ok(g.locator(".pt img").count() == 8 and not g.locator("#mk-more").count(), "more than eight or fewer"); ok("Eight" in T("#mk-ok"), T("#mk-ok")); first = g.get_attribute(".pt.main img", "src"); g.click("button.pm >> nth=0"); ok(g.get_attribute(".pt.main img", "src") != first, "make first"); g.click(".px >> nth=1"); ok(g.locator(".pt img").count() == 7, "remove a picture")
        ok(all(x[1]["width"] >= 28 for x in [(0, r) for r in g.evaluate("[...document.querySelectorAll('.px')].map(e => ({width: e.getBoundingClientRect().width}))")]), "small x")
        g.fill("#mk-who", ""); g.click("#mk-up"); g.wait_for_timeout(700); ok("Say who made it" in T("#mk-ok") and g.evaluate("document.activeElement.id") == "mk-who", "missing answer: " + T("#mk-ok")); g.fill("#mk-who", "Asha"); g.click("#mk-up"); g.wait_for_timeout(700); ok("Sent" in T("#mk-ok"), T("#mk-ok")); ok(W["n"] == 3, f"pictures sent {W['n']} times"); s = [x for x in W["calls"] if x[0].endswith("save")][-1][1]; ok(len(s["listing"]["pics"]) == 7 and all(u.startswith("https://") for u in s["listing"]["pics"]) and s["listing"]["price"] == "180", "what was sent")
        ok("Being looked at" in T("#th-list"), "list"); g.fill("#mk-care", "Keep it dry"); g.click("#mk-keep"); g.wait_for_timeout(500); ok(len(W["l"]) == 1, "saved twice"); ok("draft" in T("#mk-ok"), T("#mk-ok"))
        g.reload(); g.wait_for_timeout(600); ok(g.locator(".pt img").count() == 7 and g.input_value("#mk-cat") == "Hair and body" and g.input_value("#mk-care") == "Keep it dry", "draft lost after a reload"); g.click("#mk-new"); ok(g.input_value("#mk-name") == "" and not g.locator(".pt img").count(), "start another"); g.click("#th-list .tx >> nth=0"); g.wait_for_timeout(300); ok(g.input_value("#mk-care") == "Keep it dry" and g.locator(".pt img").count() == 7, "change")
        g.click("#lk-many"); g.wait_for_timeout(500); ok(g.locator(".lkc").count() == 30 and g.is_disabled(".lkc input >> nth=0"), "pick list"); [g.check(f".lkc input >> nth={i}") for i in range(1, 21)]; ok(g.is_disabled(".lkc input >> nth=25"), "more than twenty"); [g.uncheck(f".lkc input >> nth={i}") for i in range(4, 21)]; ok(T("#lk-add") == "Add 3", T("#lk-add")); g.screenshot(path=f"/tmp/selladd-{w}.png", full_page=False); g.click("#lk-add"); g.wait_for_timeout(1200); ok(len(W["l"]) == 4 and "3 added" in T("#lk-ok"), T("#lk-ok"))
        ok(g.is_visible("#prove"), "prove"); g.click("#prove button"); g.wait_for_timeout(300); ok("boot-verify-12" in T("#prove code"), "the line"); rm = g.locator("#th-list .tx").nth(1); rm.click(); ok(len(W["l"]) == 4, "removed at once"); rm.click(); g.wait_for_timeout(300); ok(len(W["l"]) == 3, "remove"); ok(not g.is_visible("#queue"), "the desk shows to a maker"); ok(not g.evaluate("window.hacked"), "html ran"); ok(g.evaluate("document.documentElement.scrollWidth-innerWidth") <= 0, f"{w} sideways " + str(g.evaluate("[...document.querySelectorAll('main *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.lk-grid')).slice(0, 4).map(e => e.tagName + '.' + e.className + e.id)")))
        g.evaluate("document.getElementById('make').scrollIntoView()"); g.screenshot(path=f"/tmp/sellfull-{w}.png", full_page=True); c.close()
    # Zeroing's own side
    c = b.new_context(viewport={"width": 1100, "height": 900}, service_workers="block"); g = c.new_page(); g.on("pageerror", lambda e: bad.append(f"desk {e}")); W = world(g, "shopper", True); W["l"] = [{"id": "q1", "name": EVIL, "price": 10, "brand": "B", "cat": "Home", "url": "javascript:alert(1)", "pics": ["https://neem.in/1.jpg"], "status": "sent", "who": "Asha", "proven": False}, {"id": "q2", "name": "Two", "price": 10, "brand": "B", "cat": "Home", "url": "https://neem.in/2", "pics": [], "status": "sent", "who": "Ravi", "proven": True}]
    g.goto(B); g.wait_for_timeout(700); ok(g.is_visible("#queue") and g.locator(".qu").count() == 2 and not g.locator(".qu >> nth=0 >> a").count(), "desk"); g.click(".qu >> nth=0 >> text=Ask for a change"); ok(W["l"][0]["status"] == "sent", "sent back without a reason"); g.fill(".qu input >> nth=0", "Say the town"); g.click(".qu >> nth=0 >> text=Ask for a change"); g.wait_for_timeout(300); ok(W["l"][0]["status"] == "back", "ask for a change"); g.click(".qu >> text=Put it up"); g.wait_for_timeout(300); ok(W["l"][1]["status"] == "live", "put it up"); ok(not g.evaluate("window.hacked"), "desk html ran"); c.close()
    # not signed in, and in Hindi
    c = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block"); g = c.new_page(); g.on("pageerror", lambda e: bad.append(f"out {e}")); W = world(g, signed=False); g.goto(B); g.wait_for_timeout(400); g.fill("#mk-name", "Soap"); g.click("#mk-keep"); g.wait_for_timeout(400); ok(g.is_visible("dialog.ac"), "no sign-in"); g.screenshot(path="/tmp/sellin.png"); c.close()
    c = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block"); g = c.new_page(); g.on("pageerror", lambda e: bad.append(f"hi {e}")); W = world(g); g.goto(B + "?lang=hi"); g.wait_for_timeout(600); g.fill("#lk-url", "neem.in/products/soap"); g.click("#lk-go"); g.wait_for_timeout(500); g.fill("#mk-who", "आशा"); g.click("#mk-up"); g.wait_for_timeout(600)
    t = g.evaluate("""() => { const o = []; for (const s of ['#make', '#things']) { const w = document.createTreeWalker(document.querySelector(s), 4); let n; while ((n = w.nextNode())) { const e = n.parentElement, x = n.nodeValue.trim(); if (/[a-z]{3}/.test(x) && e.getClientRects().length && !e.closest('.sug,.mk-tag,option,code,.th b')) o.push(x); } } return o; }"""); t = [x for x in t if not re.search("neem|Neem|Zeroing", x)]; ok(not t, f"English left in Hindi: {t[:8]}"); g.evaluate("document.getElementById('make').scrollIntoView()"); g.screenshot(path="/tmp/sellhi.png"); c.close(); b.close()
print("sell_add:", "ok" if not bad else bad[:14]); sys.exit(bool(bad))
