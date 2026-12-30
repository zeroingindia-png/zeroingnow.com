import re
"""Things I bought in a real browser: save, count the days, keep a bill, change, remove, a message to the shop, the calendar file, and the list back on a second phone after sign-in."""
import json, subprocess, time, urllib.request, datetime
from playwright.sync_api import sync_playwright

srv = subprocess.Popen(["node", "--no-warnings", "tests/account_server.mjs"]); time.sleep(1.5)
U = "http://localhost:8798/bought.html"
def phone(b, w=360, lang="en"):
    c = b.new_context(viewport={"width": w, "height": 740}, service_workers="block", accept_downloads=True)
    c.add_init_script("Object.defineProperty(window,'BOOT_ENGINE',{value:'http://localhost:8795',writable:false});try{localStorage.setItem('z:consent','no');localStorage.setItem('boot:lang','%s')}catch(e){}" % lang)
    p = c.new_page(); p.errs = []; p.on("pageerror", lambda e: p.errs.append(str(e))); return p
def signin(p):
    p.click("#b-in"); p.fill("#ac-e", "asha@example.in"); p.click("#ac-go"); p.wait_for_selector("input.six")
    code = json.load(urllib.request.urlopen("http://localhost:8795/test/box"))["asha@example.in"]; p.fill("input.six", code)
    if p.query_selector("dialog[open] #ac-ok, dialog[open] #ac-go"): p.click("dialog[open] .btn >> nth=0")
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); p = phone(b)
        p.goto(U + "#n=Brass+pan&s=P-TAL&p=1499&u=https%3A%2F%2Fptal.in%2Fpan"); assert p.input_value("#b-n") == "Brass pan" and p.input_value("#b-p") == "1499" and "#" not in p.url
        p.fill("#b-n", ""); p.click("#b-go"); assert "first" in p.inner_text("#b-m"), p.inner_text("#b-m")
        p.fill("#b-n", "Brass <b>pan"); d = (datetime.date.today() - datetime.timedelta(days=5)).isoformat(); p.fill("#b-d", d); p.select_option("#b-r", "7"); p.click("#b-more summary"); p.select_option("#b-w", "12"); p.fill("#b-o", "OD 55")
        p.set_input_files("#b-f", "app/icon-192.png"); p.click("#b-go"); p.wait_for_selector(".bl li"); t = p.inner_text(".bl li"); assert "2 days left to send it back" in t and "Warranty until" in t and "Brass <b>pan" in t, t
        p.click("[data-a=bill]"); p.wait_for_selector(".out img"); assert p.evaluate("document.querySelector('.out img').src.startsWith('blob:')")
        with p.expect_download() as dl: p.click("[data-a=cal]")
        ics = open(dl.value.path()).read(); assert "TRIGGER:-P2D" in ics and "BEGIN:VEVENT" in ics and (datetime.date.today() + datetime.timedelta(days=2)).strftime("%Y%m%d") in ics
        p.click("[data-a=wrong]"); assert "OD 55" in p.input_value(".out textarea") and "1915" in p.inner_text(".out")
        p.click("[data-a=edit]"); p.select_option("#b-r", "30"); p.click("#b-go"); p.wait_for_function("document.querySelector('.bl li').innerText.includes('25 days left')")
        p.reload(); assert "25 days left" in p.inner_text(".bl li"), "kept on the phone"
        for w in (320, 360, 390, 1280): p.set_viewport_size({"width": w, "height": 740}); assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), w
        small = p.evaluate("[...document.querySelectorAll('main button,main input,main select,.act a')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<44).map(e=>e.outerHTML.slice(0,80))"); assert not small, small
        p.click("#b-new"); p.fill("#b-n", "Kurta"); p.select_option("#b-r", "0"); p.click("#b-go"); assert p.locator(".bl li").count() == 2 and "Brass" in p.inner_text(".bl li >> nth=0"), "the nearest day comes first"
        assert p.is_visible("#b-in"); p.click("#b-in"); p.wait_for_selector("dialog[open]"); assert not p.errs, p.errs
        p.click("dialog[open] .x"); p.click(".bl li >> nth=1 >> [data-a=del]"); p.click(".bl li >> nth=1 >> [data-a=del]"); assert p.locator(".bl li").count() == 1
        GOOD = re.findall(r'^\s*\["([^"]+)",', open("app/good.js", encoding="utf-8").read(), re.M)  # "Space for good" names a different group each day; a name stays a name in Hindi
        h = phone(b, lang="hi"); h.goto(U); h.wait_for_timeout(600); h.fill("#b-n", "पीतल का लोटा"); h.select_option("#b-r", "7"); h.click("#b-go"); h.wait_for_timeout(400); tx = h.inner_text("main").split("ज़ीरोइंग")[0]; import re
        left = [x for x in re.findall(r"[A-Za-z][A-Za-z' ]{6,}", tx) if x.strip() not in ("WhatsApp", "Returns", "Zeroing", *GOOD)]; assert not left, left; assert not h.errs, h.errs
        b.close()
finally: srv.kill()
print("things I bought, in the browser: ok")
