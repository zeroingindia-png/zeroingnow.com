"""The map of India as a place you walk through: district, state, India, the page before, one Back at a time. And the promise map.js makes to a page that holds it."""
import os
from playwright.sync_api import sync_playwright

B = f"http://localhost:{os.environ.get('BOOT_PORT', '8798')}/"
with sync_playwright() as p:
    b = p.chromium.launch(); bad = []
    def ok(c, m): c or bad.append(m)
    c = b.new_context(viewport={"width": 390, "height": 800}, service_workers="block", reduced_motion="reduce"); g = c.new_page(); er = []; g.on("pageerror", lambda e: er.append(str(e)))
    pop = lambda: g.evaluate("document.querySelector('.im-pop[open] h2')?.textContent || ''")
    bar = lambda: g.inner_text(".im-bar b")
    say = lambda: (bar(), pop(), g.url.split("/india/")[-1] if "/india/" in g.url else g.url)
    ready = lambda: g.wait_for_selector("#indiamap[data-ready]")
    who = lambda: g.evaluate("(() => { const a = document.activeElement; return a.tagName + ' ' + (a.dataset?.k || a.className?.baseVal || a.className || '') })()")
    def click(s): g.locator(s).first.click(); g.wait_for_timeout(250)
    def back(): g.go_back(); g.wait_for_timeout(350)

    # a person walks in, and Back walks out the same way
    g.goto(B + "how.html"); g.goto(B + "india/"); ready()
    click('.im-list [data-k="rajasthan"]'); ok(say() == ("Rajasthan", "", "?s=rajasthan"), f"state: {say()}")
    click('.im-list [data-k="jaipur"]'); ok(say() == ("Rajasthan", "Jaipur", "?s=rajasthan&d=jaipur"), f"district: {say()}")
    click(".im-nx"); nxt = say(); ok(nxt[1] not in ("", "Jaipur") and nxt[1].lower() in nxt[2], f"next district: {nxt}")
    back(); ok(say() == ("Rajasthan", "", "?s=rajasthan"), f"Back from a district: {say()}")
    g.go_forward(); g.wait_for_timeout(350); ok(say() == nxt, f"Forward: {say()}")
    back(); back(); ok(say() == ("India", "", ""), f"Back from a state: {say()}")
    back(); ok(g.url.endswith("how.html"), f"Back from India: {g.url}")

    # closing a pop-up takes its step away, so the next Back is not a dead one
    for shut in ("g.keyboard.press('Escape')", "click('.im-x')", "g.mouse.click(190, 20)"):
        g.goto(B + "how.html"); g.goto(B + "india/"); ready(); click('.im-list [data-k="kerala"]'); click(".im-list button"); ok(pop() != "", shut + " opens"); eval(shut); g.wait_for_timeout(350)
        ok(say() == ("Kerala", "", "?s=kerala"), f"{shut}: {say()}"); back(); ok(say() == ("India", "", ""), f"{shut}, then Back: {say()}")

    # the address holds everything: open it again, reload it, turn the language round
    g.goto(B + "india/?s=rajasthan&d=jaipur"); ready(); g.wait_for_timeout(200); ok(say() == ("Rajasthan", "Jaipur", "?s=rajasthan&d=jaipur"), f"a shared address: {say()}"); g.reload(); ready(); g.wait_for_timeout(200); ok(pop() == "Jaipur", f"reload: {say()}")
    g.keyboard.press("Escape"); g.wait_for_timeout(300); ok(say() == ("Rajasthan", "", "?s=rajasthan"), f"closing one that was shared: {say()}"); g.click("#lang"); ready(); g.wait_for_timeout(300); ok("राजस्थान" in bar(), "the language keeps the state"); g.click("#lang"); ready()
    g.goto(B + "india/rajasthan.html"); ready(); click('.indl a[href="?d=jaipur"]'); ok(say() == ("Rajasthan", "Jaipur", "rajasthan.html?d=jaipur"), f"from the words below: {say()}"); back(); ok(say() == ("Rajasthan", "", "rajasthan.html"), f"and Back: {say()}"); click(".im-back"); ok(say() == ("India", "", "rajasthan.html?s="), f"all of India from a state's page: {say()}"); back(); ok(bar() == "Rajasthan", f"and Back: {say()}")

    # the keyboard is never dropped at the top of the page
    g.goto(B + "india/"); ready(); g.focus('.im-list [data-k="kerala"]'); g.keyboard.press("Enter"); g.wait_for_timeout(300); ok(who() == "BUTTON im-back", f"after a state from the list: {who()}"); g.keyboard.press("Enter"); g.wait_for_timeout(300); ok(who() == "path kerala", f"after All of India: {who()}")
    g.focus(".im-find input"); g.keyboard.type("rajas"); g.wait_for_selector(".im-res button"); g.keyboard.press("Enter"); g.wait_for_timeout(400); ok(who() == "BUTTON im-back", f"after a state from the search: {who()}")

    # the promise at the top of map.js, asked of the map itself
    g.goto(B + "india/"); ready(); g.evaluate("""() => { window.L = []; const el = document.getElementById('indiamap'); const n = el.cloneNode(false); delete n.dataset.ready; el.replaceWith(n); window.M = IndiaMap(n, { base: '', state: 'kerala', district: '', moved: (...a) => L.push(a.join('|')), thing: String, maker: String, search: String, sell: '#', names: String }); }"""); ready()
    log = lambda: g.evaluate("L.splice(0)"); ok(log() == ["kerala||replace"], "it settles once")
    for a, want in ((["punjab", ""], ["punjab", ""]), (["punjab", "amritsar"], ["punjab", "amritsar"]), (["rajasthan", "jaipur"], ["rajasthan", "jaipur"]), (["rajasthan", ""], ["rajasthan", ""]), (["", ""], ["", ""]), (["nowhere", "x"], ["", ""])):
        g.evaluate("a => M.open(...a)", a); g.wait_for_timeout(150); ok(g.evaluate("M.at()") == want and bool(pop()) == bool(want[1]), f"open{a}: {g.evaluate('M.at()')} {pop()!r}")
    ok(log() == [], "opened by the page: the page is not told")
    g.evaluate("M.open('punjab', 'amritsar')"); g.wait_for_timeout(200); g.evaluate("M.close()"); g.wait_for_timeout(150); ok(pop() == "" and log() == [], "closed by the page: not told"); g.evaluate("M.open('punjab', 'amritsar')"); g.wait_for_timeout(200); g.keyboard.press("Escape"); g.wait_for_timeout(200); ok(log() == ["punjab||replace"], "closed by a person: told")
    g.evaluate("() => { M.open('rajasthan', 'jaipur'); M.open('', '') }"); g.wait_for_timeout(500); ok(g.evaluate("M.at()") == ["", ""] and pop() == "", f"the last word wins: {g.evaluate('M.at()')}")

    # nothing is left behind when it goes
    cd = c.new_cdp_session(g); clicks = lambda: len([x for x in cd.send("DOMDebugger.getEventListeners", {"objectId": cd.send("Runtime.evaluate", {"expression": "document"})["result"]["objectId"]})["listeners"] if x["type"] == "click"])
    n0 = clicks(); g.evaluate("""async () => { for (let i = 0; i < 6; i++) { M.gone(); M = IndiaMap(document.getElementById('indiamap'), { base: '', moved() {}, thing: String, maker: String, search: String, sell: '#', names: String }); await new Promise((r) => setTimeout(r, 80)); await M.open('goa', ''); } }"""); ok(clicks() == n0, f"listeners left behind: {n0} then {clicks()}"); ok(g.locator(".im-pop").count() <= 1, "pop-ups left behind")
    ok(not er, f"errors: {er}"); b.close()
assert not bad, "\n  ".join(["map, step by step:"] + bad)
print("map, step by step: ok")
