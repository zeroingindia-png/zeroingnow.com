# The khata page: every answer is kept, a photograph too, it prints as a book, travels as a picture, comes back after a reload, and reads in Hindi.
import re
from playwright.sync_api import sync_playwright
B = "http://localhost:8798/khata.html"
A = ["Bade papa's jar <i>", "It came from Khurja in a crate.", "A chip on the lid.", "One May it fell.", "My daughter", "No soap."]
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, hi in ((320, 0), (390, 1), (1100, 0)):
        c = b.new_context(viewport={"width": w, "height": 800}, service_workers="block", bypass_csp=True)
        c.add_init_script("window.print=()=>{window.printed=1};" + ("localStorage.setItem('boot:lang','hi');localStorage.setItem('z:lang','hi')" if hi else ""))
        g = c.new_page(); er = []; g.on("pageerror", lambda e, er=er: er.append(str(e))); g.goto(B)
        for s in ("things", "people", "days", "hands", "places"):
            g.click(f'[data-open="{s}"]'); g.wait_for_selector("#desk .leaf")
        g.click('[data-open="things"]')
        for t in A: g.fill("#kt", t); g.click("[data-n].btn")
        g.fill("#kb", "Meera"); g.click("[data-n].btn"); g.fill("#kp", "Kota"); g.click("[data-n].btn"); g.click("[data-b]"); assert g.input_value("#kp") == "Kota"; g.click("[data-n].btn")
        g.click("[data-n].btn"); g.wait_for_selector("#pages .leaf"); t = g.inner_text("#pages"); assert all(x in t for x in A), t
        assert g.evaluate("document.documentElement.scrollWidth-innerWidth") <= 0, w
        g.reload(); g.wait_for_selector("#pages .leaf"); assert "Khurja" in g.inner_text("#pages"), "still there after a reload"
        g.click('[data-do="book"]'); g.wait_for_function("window.printed"); assert "Khurja" in g.evaluate("document.getElementById('book').textContent")
        g.click('[data-do="give"]'); g.fill(".give [name=email]", "a@b.in"); g.click(".give .btn"); g.wait_for_timeout(300); assert g.inner_text(".give .say")
        if hi:
            x = g.evaluate("[...document.querySelectorAll('main,nav')].map(e=>{const k=e.cloneNode(true);k.querySelectorAll('blockquote,[data-noi18n],.leaf>p:not(.where),script').forEach(n=>n.remove());return k.textContent}).join(' ')"); left = [q for q in re.findall(r"[A-Za-z][a-z]{3,}(?: [a-z]+)+", x) if "contact" not in q]; assert not left, left[:5]
        g.click('[data-do="drop"]'); g.click('[data-do="yes"]'); g.wait_for_timeout(300); assert g.locator("#mine").is_hidden(); assert not er, er; c.close()
print("khata page: ok")
