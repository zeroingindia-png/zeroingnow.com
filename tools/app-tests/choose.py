"""Help me choose: every mix of answers, in English and Hindi. Three different makers, within the price, each with a reason."""
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.launch()
    for lang in ("en", "hi"):
        g = b.new_context(viewport={"width": 360, "height": 800}, service_workers="block", locale="en-IN", timezone_id="Asia/Kolkata").new_page()
        errs, bad, few, n = [], [], [], 0
        g.on("pageerror", lambda e, errs=errs: errs.append(str(e)))
        g.route("**/*", lambda r: r.abort() if "127.0.0.1" not in r.request.url or r.request.resource_type == "image" else r.continue_())
        g.goto("http://127.0.0.1:8830/app/#/choose")
        g.wait_for_timeout(1500)
        if lang == "hi":
            g.click("text=हिन्दी")
            g.wait_for_timeout(500)
        for who in ("me", "women", "men", "kids", "home"):
            for u in ("", 500, 1000, 2500, 5000):
                for d in ("", "clothes", "carry", "kitchen", "home", "food", "skin", "body", "paper", "art"):
                    g.evaluate(f"location.hash='#/choose?who={who}&u={u}&d={d}'")
                    g.wait_for_timeout(35)
                    r = g.evaluate("[...document.querySelectorAll('.trio li')].map(l=>[l.querySelector('.sub').textContent,Number(l.querySelector('b').textContent.replace(/[^0-9.]/g,'')),l.querySelectorAll('p')[2].textContent])")
                    n += 1
                    if len({x[0] for x in r}) != len(r) or any(u and x[1] > u for x in r) or any("undefined" in x[2] for x in r) or g.evaluate("document.documentElement.scrollWidth>innerWidth"):
                        bad.append((who, u, d, r))
                    if not d and len(r) < 3:
                        few.append((who, u, len(r)))
        print("choose", lang, n, "bad", bad[:3], "few", few, errs[:2])
        assert not bad and not errs and not few
