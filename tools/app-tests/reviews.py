"""Reviews on a product page: none yet, a few, many, offline, and writing one. The engine is faked; nothing is sent."""
import json
from playwright.sync_api import sync_playwright

CR = [("matches_page", "Looks like the photos", "size, colour"), ("build", "Build quality", ""), ("comfort", "Comfort in use", ""), ("value", "Worth the money", ""), ("service", "Delivery, returns, replies", ""), ("durability", "Holds up over time", "")]
FORM = {"criteria": [{"key": a, "label": b, "hint": c} for a, b, c in CR], "context": []}
H = {"access-control-allow-origin": "*", "access-control-allow-headers": "content-type"}


def one(i, **k):
    return {"id": i, "kind": "review", "stars": 4, "body": "TEST words " + "<img src=x onerror=alert(1)>" * (i == 1), "name": "Test", "role": "shopper", "flags": [], "helpful": 0, "reply": None, "created": "2026-12-20T10:00:00Z", **k}


CASES = {
    "none": {"reviews": [], "trust": {"score": None, "ratings": 0, "complaints": 0, "criteria": []}, "form": FORM},
    "many": {"reviews": [one(i) for i in range(1, 7)] + [one(8, kind="complaint", stars=None, flags=["complaint:damaged"], reply=json.dumps({"text": "TEST reply"}))], "trust": {"score": 3.6, "ratings": 6, "complaints": 1, "criteria": [{"key": a, "label": b, "avg": 3.9} for a, b, _ in CR]}, "form": FORM},
    "down": None,
}
with sync_playwright() as p:
    b = p.chromium.launch()
    for lang in ("en", "hi"):
        for name, body in CASES.items():
            g = b.new_context(viewport={"width": 390, "height": 900}, service_workers="block", locale="en-IN", timezone_id="Asia/Kolkata").new_page()
            errs, sent = [], []
            g.on("pageerror", lambda e, errs=errs: errs.append(str(e)))

            def r(x, *, body=body, sent=sent):
                u = x.request.url
                if "127.0.0.1" in u:
                    return x.continue_()
                if x.request.method == "OPTIONS":
                    return x.fulfill(status=200, headers=H)
                if "/api/reviews" in u and body:
                    return x.fulfill(json=body, headers=H)
                if u.endswith("/api/review"):
                    sent.append(json.loads(x.request.post_data))
                    return x.fulfill(json={"saved": True, "shown": True}, headers=H)
                return x.abort()

            g.route("**/*", r)
            g.goto("http://127.0.0.1:8830/app/#/t/ampor-enso-mystic-merlot")
            g.wait_for_timeout(1300)
            if lang == "hi":
                g.click("text=हिन्दी")
                g.wait_for_timeout(700)
            g.locator("[data-rv]").scroll_into_view_if_needed()
            g.wait_for_timeout(900)
            t = g.inner_text("[data-rv]")
            assert g.evaluate("document.documentElement.scrollWidth<=innerWidth") and not g.query_selector("[data-rv] img"), name
            g.locator("[data-rv]").screenshot(path=f"/tmp/rv_{lang}_{name}.png")
            if body:
                g.click("[data-rvw]")
                g.click(".rvf button.main")
                g.fill("#rb", "TEST a full sentence here")
                g.click(".rvf button.main")
                assert not sent, "four ratings first"
                for k, _, _ in CR[:4]:
                    g.locator(f"input[name=s_{k}][value='4']").check(force=True)
                g.screenshot(path=f"/tmp/rvf_{lang}.png")
                g.click(".rvf button.main")
                g.wait_for_timeout(500)
                assert sent and sent[0]["item"] == "guide:ampor-enso-mystic-merlot" and len(sent[0]["scores"]) == 4, sent
            else:
                assert g.query_selector("[data-rvagain]")
            assert not errs, errs
    print("reviews: ok")
