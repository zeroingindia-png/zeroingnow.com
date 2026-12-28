"""Boot and the Zeroing app are one road: a check leads on, a product page opens the same thing in the app, a pasted link goes to Boot, and the language stays chosen."""
import os
from playwright.sync_api import sync_playwright
B=os.environ.get("SITE","http://127.0.0.1:8850/"); E="http://127.0.0.1:8799"
gold={"met":9,"of":30,"level":"little","says":"Leaves a lot out","checks":[]}
def res(url,name,brand,price): return {"url":url,"product":{"name":name,"brand":brand,"price":price},"verdict":{"key":"unclear","label":"","line":""},"score":{},"label":{"items":[],"licences":[],"gi":[]},"pricing":{"price":price},"guidelines":[{"key":k,"name":k.title(),"rule":"","why":"","status":"missing","evidence":[],"ask":""} for k in("origin","honesty","craft","design","culture","sustainability","price")],"questions":[{"ask":"Who made it?"}],"limits":[],"gold":gold}
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(390,1280):
        c=b.new_context(viewport={"width":w,"height":860},service_workers="block"); c.route("**/*",lambda r:r.continue_() if "127.0.0.1" in r.request.url else r.abort()); g=c.new_page(); er=[]; g.on("pageerror",lambda e:er.append(str(e)))
        g.goto(B+"boot/?nointake=1#product"); g.wait_for_function("window.BootCore&&document.querySelector('#picks .item')",timeout=20000)
        for k,(u,n,br,pr) in enumerate((("https://somewhere.example.in/p/block-print-cotton-kurta","Block print cotton kurta","Somewhere",1499),("https://mitticool.com/product/clay-cooker-3-liters/","Clay Cooker 3 L","MittiCool",1999),("https://x.example.in/p/zz","Zzyx","X",10),("https://y.example.in/p/steel-kadai","Steel kadai 24 cm","Y",900))):
            g.evaluate("r=>renderProduct(r)",res(u,n,br,pr)); g.wait_for_timeout(300); print(w,n,'|',g.inner_text("#pnext").replace("\n"," / ")[:330]); print('   ',g.evaluate("[...document.querySelectorAll('#pnext a')].map(a=>a.getAttribute('href'))"))
            if k in(0,1): g.locator("#pnext").scroll_into_view_if_needed(); g.locator("#pnext").screenshot(path=f"/tmp/nx{w}_{k}.png")
        assert g.evaluate("document.documentElement.scrollWidth")<=w
        g.evaluate("r=>renderProduct(r)",res("https://somewhere.example.in/p/k","Block print cotton kurta","Somewhere",1499)); h=g.locator("#pnext .nx a").first; t=h.locator(".nt > b").inner_text(); h.click(); g.wait_for_selector("h1"); g.wait_for_timeout(1500); print('   lands on:',g.url.split('/',3)[3][:70],'|',g.inner_text("h1")[:50],'|',t[:40])
        # a product page opens the same thing in the app
        g.goto(B+"boot/guides/mitticool-clay-cooker-3-litres.html"); print('   guide link:',g.locator('.inapp a').first.get_attribute('href')); g.locator('.inapp').first.screenshot(path=f"/tmp/nx{w}_g.png")
        # a pasted link in the app
        g.goto(B+"app/"); g.wait_for_selector(".pc"); g.fill("#q","https://mitticool.com/product/clay-cooker-3-liters/?utm=1"); g.press("#q","Enter"); g.wait_for_timeout(700); print('   known link ->',g.url[-60:])
        g.goto(B+"app/"); g.wait_for_selector(".pc"); g.fill("#q","www.some-shop.in/products/blue-kurta"); g.press("#q","Enter"); g.wait_for_timeout(1500); print('   unknown link ->',g.url[21:130],g.input_value('#purl')); print('   errors',er); c.close()
    c=b.new_context(viewport={"width":390,"height":844},service_workers="block"); g=c.new_page(); L=lambda:g.evaluate("document.documentElement.lang")
    g.goto(B+"boot/?nointake=1"); g.wait_for_timeout(700); g.goto(B+"app/"); g.wait_for_timeout(900); g.evaluate("document.querySelector('[data-act=lang]').click()"); g.goto(B+"boot/?nointake=1"); g.wait_for_timeout(900); a=L(); g.goto(B+"app/"); g.wait_for_timeout(900); print('language kept: boot',a,'app',L()); g.goto(B+"boot/?nointake=1#product"); g.wait_for_timeout(1200); g.evaluate("r=>renderProduct(r)",res("https://a.in/k","cotton kurta","S",1)); g.wait_for_timeout(400); print(g.inner_text('#pnext')[:200])
