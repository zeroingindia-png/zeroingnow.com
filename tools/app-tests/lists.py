"""Lists, choices and big orders in the app, used the way a person would. Needs the site's public folder on 8830."""
from playwright.sync_api import sync_playwright

U = "http://127.0.0.1:8830/app/"
with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, service_workers="block")
    c.route("**/workers.dev/**", lambda r: r.fulfill(status=200, content_type="application/json", headers={"access-control-allow-origin": "*"}, body='{"lists":[],"things":[]}' if "one" not in r.request.url else '{"error":"gone"}'))
    pg = c.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(U + "#/you")
    pg.wait_for_selector("[data-care]")
    pg.click('[data-care="hand"]')
    pg.click('[data-care="noani"]')
    pg.select_option("#cm", "1000")
    pg.wait_for_selector(".grid .pc")
    assert "fit all of it" in pg.inner_text("#view")
    prices = pg.evaluate("[...document.querySelectorAll('.grid [data-p]')].map(e=>ZApp.cost(ZApp.list.id[e.dataset.p]))")
    assert prices and max(prices) <= 1000, max(prices)
    pg.goto(U + "#/")
    pg.wait_for_selector(".today")
    assert "For what matters to you" in pg.inner_text("#view")
    # make a list from a thing, say why, send it
    ids = pg.evaluate("ZApp.list.items.filter(i=>i.image).slice(20,24).map(i=>i.gid)")
    pg.evaluate(f"location.hash='#/t/{ids[0]}'")
    pg.click("[data-addl]")
    pg.fill("#nl2", "For Diya")
    pg.click("#sheet form .btn")
    for g in ids[1:]:
        pg.evaluate(f"location.hash='#/t/{g}'")
        pg.wait_for_selector(f'[data-addl="{g}"]')
        pg.click("[data-addl]")
        pg.click("[data-into]")
    pg.evaluate("location.hash='#/lists'")
    pg.click(".lc")
    pg.wait_for_selector("[data-why]")
    assert pg.locator(".kept").count() == 4
    pg.locator("[data-why]").first.click()
    pg.fill("#wy", "<b>She drinks tea</b> all day")
    pg.click("#sheet form .btn")
    assert "<b>She drinks tea</b> all day" in pg.inner_text(".why")
    pg.click('[data-l="send"]')
    href = pg.get_attribute("#sheet [data-copy]", "data-copy")
    pg.click('[data-act="close"]')
    pg.click('[data-l="all"]')  # sharing with everyone asks for a sign-in first
    assert "Sign in" in pg.inner_text("#sheet")
    # someone else opens the link
    o = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block").new_page()
    o.goto(href.replace("https://zeroingnow.com/app/", U))
    o.wait_for_selector(".grid .pc")
    assert o.locator(".grid .pc").count() == 4 and "For Diya" in o.inner_text("h1")
    o.click('[data-l="copy"]')
    o.wait_for_selector('[data-l="del"]')
    for h in ("#/checked", "#/bulk", "#/list/abcdefgh", "#/list/my-nope", "#/list?of=nothing.here", "#/shop"):
        pg.evaluate(f"location.hash='{h}'")
        pg.wait_for_timeout(500)
        assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), h
    pg.evaluate("location.hash='#/bulk'")
    pg.wait_for_selector(".mk")
    assert "Indso" in pg.inner_text("#view") and "Vedi Kade" in pg.inner_text("#view")
    assert not errs, errs
    print("lists and choices: ok")
    b.close()
