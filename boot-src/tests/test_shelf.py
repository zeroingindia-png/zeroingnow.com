"""The shelf in Boot: what you chose is in the address and Back undoes it one step at a time; things that are gone are gone; and Hindi is Hindi from the first moment."""
import json, os, pathlib, re
from playwright.sync_api import sync_playwright

B = f"http://localhost:{os.environ.get('BOOT_PORT', '8798')}/"
C = json.loads((pathlib.Path(__file__).resolve().parents[1] / "app/catalog.json").read_text())["items"]; LIVE = [i for i in C if not i.get("gone")]; GONE = [i for i in C if i.get("gone")]
with sync_playwright() as p:
    b = p.chromium.launch(); bad = []
    def ok(c, m): c or bad.append(m)
    def ctx(hi=False, **k):
        c = b.new_context(viewport={"width": 390, "height": 800}, service_workers="block", **k); c.route("**/*", lambda r: r.continue_() if "localhost" in r.request.url else r.abort())
        if hi: c.add_init_script("try{localStorage.setItem('boot:lang','hi');localStorage.setItem('z:lang','hi')}catch{}")
        g = c.new_page(); g.er = []; g.on("pageerror", lambda e: g.er.append(str(e))); return c, g
    def home(g, u=""): g.goto("about:blank"); g.goto(B + "?nointake=1" + u); g.wait_for_selector("#picks .item"); g.wait_for_timeout(250)
    see = lambda g: g.evaluate("({ hash: decodeURIComponent(location.hash).replace(/\\+/g, ' '), q: document.getElementById('q').value, cat: document.querySelector('[data-k=cat] [aria-pressed=true]').dataset.v, on: [...document.querySelectorAll('#bsift .chip[aria-current]')].map(x => x.innerText.trim()), n: +(document.querySelector('#count b')?.textContent || 0), sort: document.getElementById('sort').value, tab: document.querySelector('.view.on').id })")
    def back(g): g.go_back(); g.wait_for_timeout(250); return see(g)

    # one step at a time, there and back
    c, g = ctx(); home(g); s0 = see(g)
    g.click('[data-k="cat"] [data-v="Clothing"]'); g.wait_for_timeout(150); s1 = see(g); ok(s1["hash"] == "#find?c=Clothing" and s1["n"] < s0["n"] or s1["cat"] == "Clothing", f"category: {s1}")
    g.click("[data-sift]"); g.wait_for_selector(".siftd[open]"); g.check('.siftd input[value="cotton"]'); g.click("[data-done]"); g.wait_for_timeout(300); s2 = see(g); ok("m=cotton" in s2["hash"] and "c=Clothing" in s2["hash"] and s2["on"] == ["Cotton"] and s2["n"] < s1["n"], f"filter: {s2}")
    g.select_option("#so", "low"); g.wait_for_timeout(150); s3 = see(g); ok("s=low" in s3["hash"] and s3["sort"] == "low", f"order: {s3}")
    g.locator("#q").press_sequentially("kurta", delay=240); g.wait_for_timeout(350); s4 = see(g); ok("q=kurta" in s4["hash"], f"search: {s4}")
    ok((x := back(g)) == s3, f"Back from the search, one step for all its letters: {x}"); ok((x := back(g)) == s2, f"Back from the order: {x}"); ok((x := back(g)) == s1, f"Back from the filter: {x}"); ok(not g.query_selector("dialog[open]"), "no filter sheet left open")
    ok((x := back(g))["cat"] == "" and x["n"] == s0["n"], f"Back from the category: {x}"); g.go_forward(); g.wait_for_timeout(250); ok(see(g) == s1, "Forward")
    # a sheet opened and shut leaves no step behind
    g.click("[data-sift]"); g.wait_for_selector(".siftd[open]"); g.click(".sf-x"); g.wait_for_timeout(300); ok(see(g) == s1, "shut without choosing"); ok((x := back(g))["cat"] == "", f"then one Back: {x}")
    # tabs still work, and the shelf is as it was left
    g.click('[data-k="cat"] [data-v="Food"]'); g.wait_for_timeout(120); f1 = see(g); g.click('.tabs [data-tab="product"]'); g.wait_for_timeout(120); ok(g.evaluate("location.hash") == "#product", "the other tabs keep a plain address"); ok(back(g) == f1, "Back to the shelf"); g.click('.tabs [data-tab="more"]'); g.click('.tabs [data-tab="find"]'); g.wait_for_timeout(150); ok(see(g) == f1, f"the tab returns to the shelf: {see(g)}")
    # read on arrival, on reload, and when it is nonsense
    home(g, "#find?q=soap&c=Hair+and+body&u=500&s=high"); a = see(g); ok(a["q"] == "soap" and a["cat"] == "Hair and body" and a["sort"] == "high" and a["on"] == ["Under ₹500"], f"on arrival: {a}"); g.reload(); g.wait_for_selector("#picks .item"); g.wait_for_timeout(250); ok(see(g) == a, "on reload")
    home(g, "#find?c=Nonsense&z=teal&u=abc&s=zz&o=x&y=constructor"); z = see(g); ok(z["cat"] == "" and z["on"] == [] and z["n"] and "NaN" not in g.inner_text("#v-find"), f"nonsense: {z}")
    home(g, "&q=tea"); a = see(g); ok(a["q"] == "tea" and "q=tea" in a["hash"] and "q=tea" not in g.evaluate("location.search") and "nointake" in g.evaluate("location.search"), f"a shared search moves behind the #: {a} {g.url}")
    g.evaluate("document.querySelector('.stdl').href = 'how.html'; document.querySelector('.stdl').removeAttribute('target')"); g.click(".stdl"); g.wait_for_url("**/how.html"); ok("tea" not in g.evaluate("document.referrer"), "the next page is not told what was searched")
    ok(not g.er, f"errors: {g.er}"); c.close()

    # gone things
    c, g = ctx(); c.add_init_script("try{localStorage.setItem('boot:saved', JSON.stringify([%s]))}catch{}" % json.dumps({"k": re.sub(r"^https?://(www\.)?", "", GONE[0]["url"].split("?")[0]).rstrip("/"), "url": GONE[0]["url"], "name": GONE[0]["name"], "brand": GONE[0]["brand"], "price": 1, "at": "2026-12-01"}))
    home(g); ok(f"{len(LIVE):,} products" in g.inner_text("#count"), f"the total: {g.inner_text('#count')} (live {len(LIVE)})")
    while g.query_selector("#more"): g.evaluate("document.getElementById('more').click()")
    on = set(g.evaluate("[...document.querySelectorAll('#picks .item .hit')].map(x => x.getAttribute('href'))")); ok(len(on) == len({i["url"] for i in LIVE}) and not on & {i["url"] for i in GONE}, f"on the shelf: {len(on)}, gone but shown: {len(on & {i['url'] for i in GONE})}")
    for cat in sorted({i["category"] for i in GONE}):
        g.evaluate("c => document.querySelector(`[data-k=cat] [data-v=\"${c}\"]`).click()", cat); g.wait_for_timeout(120); want = sum(i["category"] == cat for i in LIVE); ok(f"{want} of {len(LIVE):,}" in g.inner_text("#count"), f"{cat}: {g.inner_text('#count')}, not {want}")
    g.click("#savedb"); g.wait_for_timeout(200); t = g.inner_text("#picks"); ok(GONE[0]["name"][:20] in t and "No longer in the brand's shop" in t and "Buy from" not in t, f"saved and gone: {t[:120]}"); ok(not g.er, f"errors: {g.er}"); c.close()

    # Hindi: watched from the first moment the filters are on the page
    c, g = ctx(hi=True); g.add_init_script("window.__s = []; new MutationObserver(() => { const t = document.getElementById('bsift')?.innerText.trim(); if (t) __s.push(t); }).observe(document, { childList: true, subtree: true, characterData: true })")
    home(g); seen = g.evaluate("__s"); en = [t for t in seen if re.search(r"Filter|Sort|Under|Price|Made|Women", t)]; ok(seen and not en, f"English filters first: {en[:1]}")
    cats = g.evaluate("[...document.querySelectorAll('[data-k=cat] button')].map(x => x.textContent)"); ok(not [x for x in cats if re.search("[A-Za-z]", x)], f"shelves still in English: {[x for x in cats if re.search('[A-Za-z]', x)]}")
    ok(not re.search(r"[A-Za-z]{3}", g.inner_text("#count")), f"the count: {g.inner_text('#count')}")
    ok(g.evaluate("BootI18n.t(\"Couldn't reach Boot. Check your connection and try again.\")").startswith("Boot तक"), "no internet, in Hindi"); ok(not g.er, f"errors: {g.er}"); c.close()
    c, g = ctx(); home(g); g.click("#langbtn"); g.wait_for_timeout(200); ok("छाँटिए" in g.inner_text("#bsift"), f"turned to Hindi while open: {g.inner_text('#bsift')[:40]}"); c.close(); b.close()
assert not bad, "\n  ".join(["shelf:"] + bad)
print("shelf: ok")
