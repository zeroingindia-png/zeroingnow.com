"""Things real people do: ask in plain words, press Back, paste the wrong link, use a small phone at night."""
import subprocess
import time

from playwright.sync_api import sync_playwright

srv = subprocess.Popen(["node", "--no-warnings", "tests/account_server.mjs"])
time.sleep(1.5)
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        c = b.new_context(viewport={"width": 360, "height": 740}, is_mobile=True, has_touch=True, color_scheme="dark", service_workers="block")
        c.add_init_script("Object.defineProperty(window,'BOOT_ENGINE',{value:'http://localhost:8795',writable:false});try{localStorage.setItem('z:consent','no')}catch(e){}")
        pg = c.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto("http://localhost:8798/?nointake=1")
        pg.wait_for_selector("#picks .item")

        def search(q):
            pg.fill("#q", q)
            pg.wait_for_timeout(450)
            return pg.evaluate("[...document.querySelectorAll('#picks .item')].map(i=>[i.querySelector('.n').textContent,+(i.querySelector('.pr')?.firstChild.textContent.replace(/\\D/g,'')||0)])")

        for q, most in {"gift for mother under 1000": 1000, "500 से कम साबुन": 500, "soap below ₹300": 300, "coffee under 2k": 2000}.items():
            got = search(q)
            assert got and all(x[1] <= most for x in got), (q, got[:4])
            assert not pg.is_visible("#mixes"), "results come first"
        got = search("1000 से कम साड़ी")  # none that cheap: say so, and show the closest first
        assert got and got[0][1] == min(x[1] for x in got) and "₹1,000" in pg.inner_text("#picks .near"), got[:3]
        top = search("सूती साड़ी")[0][0].lower()
        assert "saree" in top or "sari" in top
        assert search("birthday gift for her"), "a gift search never comes back empty"
        pg.fill("#q", "")
        pg.wait_for_timeout(450)

        # Back closes what is on top, then returns to the last tab, and never leaves Boot while there is somewhere to go
        pg.click("[data-sift]"); pg.wait_for_selector(".siftd[open]")
        pg.go_back()
        pg.wait_for_function("!document.querySelector('.siftd[open]')")
        pg.locator(".mx").first.click()
        pg.wait_for_selector("dialog[open]")
        pg.go_back()
        pg.wait_for_function("!document.querySelector('dialog[open]')")
        pg.click('[data-tab="product"]')
        pg.click('[data-tab="more"]')
        pg.go_back()
        pg.wait_for_selector("#v-product.on")

        pg.fill("#purl", "https://www.instagram.com/p/abc123/")
        pg.click("#pgo")
        assert "a post, not a product page" in pg.inner_text("#perr")
        assert pg.is_hidden("#pload"), "no free check is spent on it"
        assert not errs, errs
        b.close()
    print("human: ok")
finally:
    srv.kill()
