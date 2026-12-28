"""Found in the rehearsal of 28 December 2026, a phone in a real browser: the menu and Back, the picture that opens at once, the first checkout, the gift questions, the promise tag, Hindi messages. Needs the site on 8850."""
from playwright.sync_api import sync_playwright
import os; H=os.environ.get("AT","http://127.0.0.1:8850")
bad=[]
def ok(n,x):
    if not x: bad.append(n)
def eng(r):
    u=r.request.url
    if 'account/me' in u: return r.fulfill(json={"codes":True,"account":None},headers={"access-control-allow-origin":"*"})
    return r.fulfill(json={},headers={"access-control-allow-origin":"*"})
HOLD=None  # lists kept back, to play a slow phone
with sync_playwright() as p:
    b=p.chromium.launch()
    def ctx(**k):
        c=b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,service_workers="block",timezone_id="Asia/Kolkata",locale="en-IN",**k); c.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})")
        def f(r):
            u=r.request.url
            if 'workers.dev' in u: return eng(r)
            if '127.0.0.1' not in u: return r.abort()
            if HOLD is not None and '/catalog.json' in u: return HOLD.append(r)  # a slow phone: the list is still on its way
            r.continue_()
        c.route("**/*",f); return c
    # menu: back closes, double tap stays open, link then one back
    c=ctx(); g=c.new_page(); g.goto(H+'/',wait_until='domcontentloaded'); g.wait_for_timeout(1200); u0=g.url
    g.tap('#menu-open'); g.wait_for_timeout(80); g.evaluate("document.getElementById('menu-close').click()"); g.wait_for_timeout(200); ok('a double tap keeps the menu',g.is_visible('#overlay')); g.go_back(); g.wait_for_timeout(300); ok('back shuts the menu',not g.is_visible('#overlay') and g.url==u0)
    g.tap('#menu-open'); g.wait_for_timeout(600); g.tap('#menu-close'); g.wait_for_timeout(300); ok('close',not g.is_visible('#overlay')); g.tap('#menu-open'); g.wait_for_timeout(600); g.locator('#overlay nav a',has_text='Shop the brands').tap(); g.wait_for_timeout(1200); ok('a menu link',g.url.rstrip('.html').endswith('/shop')); g.go_back(); g.wait_for_timeout(800); ok('one back is enough',g.url==u0 and not g.is_visible('#overlay'))
    # consent on product: hidden; peek
    c=ctx(); g=c.new_page(); g.goto(H+'/',wait_until='domcontentloaded'); g.wait_for_timeout(1500)
    g.evaluate("sessionStorage.setItem('zeroing:peek',JSON.stringify({id:'vedi-kade-coastal-marigold-stripe-handloom-saree',n:'Coastal Marigold saree',b:'Vedi Kade',p:'Tirunelveli',w:'Madras checks, worn as a saree.',i:'https://x.in/a.jpg'}))")
    HOLD=[]; g.goto(H+'/app/#/t/vedi-kade-coastal-marigold-stripe-handloom-saree',wait_until='commit'); g.wait_for_selector('#view .pkbox',timeout=6000); ok('the tapped picture waits','Vedi Kade, Tirunelveli' in g.inner_text('#view .pkbox')); late,HOLD=HOLD,None; [r.continue_() for r in late]; g.wait_for_timeout(3000); ok('the whole page follows',not g.query_selector('#view .pkbox') and bool(g.inner_text('#view h1'))); ok('no cookie box over a product',not g.evaluate("!!document.getElementById('zconsent')&&getComputedStyle(document.getElementById('zconsent')).display!=='none'"))
    # bag -> pay -> skip -> opens shop
    c=ctx(); g=c.new_page(); g.goto(H+'/app/#/t/vedi-kade-coastal-marigold-stripe-handloom-saree',wait_until='domcontentloaded'); g.wait_for_timeout(1800); g.locator('[data-bag]:visible').first.tap(); g.wait_for_timeout(400); g.goto(H+'/app/#/bag'); g.wait_for_timeout(700); g.locator('[data-pay]').first.tap(); g.wait_for_timeout(500); ok('asked once',g.url.endswith('/join?next=bag')); 
    try:
        with c.expect_page(timeout=4000) as np: g.tap('[data-j=skip]')
    except Exception: ok('skipping opens the shop',False)
    # chooser
    g.goto(H+'/app/#/choose'); g.wait_for_timeout(600)
    for k in range(3): g.locator('.askq .chips').nth(k).locator('a').nth(1).tap(); g.wait_for_timeout(700)
    ok('the ideas come up',g.evaluate("document.querySelector('.trio').getBoundingClientRect().top")<500)
    # promise
    g.goto(H+'/app/#/promise'); g.wait_for_timeout(1200); ok('nothing to undo',g.evaluate("[...document.querySelectorAll('#undos button')].every(b=>b.disabled)&&document.querySelectorAll('#undos button').length===2"))
    # hindi letter
    c=ctx(); g=c.new_page(); g.goto(H+'/letter/?lang=hi',wait_until='domcontentloaded'); g.wait_for_timeout(1500); g.locator('.lt-form button').tap(); g.wait_for_timeout(400); ok('Hindi',g.inner_text('.lt h1').startswith('हर') and 'ईमेल' in g.inner_text('.lt-form .status'))
    b.close()
print('opening day:', 'ok' if not bad else bad); raise SystemExit(bool(bad))
