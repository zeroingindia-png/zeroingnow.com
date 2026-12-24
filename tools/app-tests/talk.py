# Under a review: comment, helpful, share, report, take down; a shared review opens where it is. In the app and in Boot, English and Hindi, over the real worker.
from playwright.sync_api import sync_playwright
import subprocess, time, json, urllib.request, re
E="http://localhost:8795"; srv=subprocess.Popen(["node","--no-warnings","tests/account_server.mjs"],cwd="/home/claude/zeroing-boot"); time.sleep(1.5)
def post(p,b): return json.load(urllib.request.urlopen(urllib.request.Request(E+p,json.dumps(b).encode(),{"content-type":"application/json"})))
G="ampor-enso-french-blue"; bad=[]; ok=lambda c,m: None if c else bad.append(m)
try:
    a=post("/api/review",{"item":"guide:"+G,"cat":"Accessories","kind":"review","scores":{"matches_page":4,"build":5,"comfort":4,"value":4},"body":"Light on the nose, and the case is <b>solid</b>. Worn for two months.","name":"Test buyer"}); ok(a.get("id"),str(a))
    with sync_playwright() as p:
        b=p.chromium.launch()
        for hi in(0,1):
            for w,u in((360,f"app/#/t/{G}"),(360,f"boot/guides/{G}.html"),(1200,f"app/#/t/{G}")):
                c=b.new_context(viewport={"width":w,"height":800},service_workers="block",bypass_csp=True,timezone_id="Asia/Kolkata"); c.add_init_script(f"window.ZENGINE='{E}';Object.defineProperty(window,'BOOT_ENGINE',{{value:'{E}',writable:false}});"+("localStorage.setItem('z:lang','hi');localStorage.setItem('boot:lang','hi');" if hi and 'boot' not in u else ""))
                g=c.new_page(); er=[]; g.on("pageerror",lambda e:er.append(str(e))); n=f"{w}{u[:4]}{hi} "
                g.goto("http://127.0.0.1:8830/"+u); g.wait_for_timeout(1500); g.evaluate("(document.querySelector('[data-rv],[data-reviews]')||document.body).scrollIntoView()"); g.wait_for_selector("[data-tk]",timeout=9000); T=g.locator("[data-tk]").first
                ok("<b>solid</b>" in g.inner_text("body"),n+"markup is text"); T.locator(".tk-a [data-tw]").click(); g.fill("[data-tf] textarea",f"Does it slip when you run? {n}"); g.fill("[data-tf] [name=name]","Ravi"); g.click("[data-tf] .tk-go"); g.wait_for_selector(f"text=Does it slip when you run? {n.strip()}",timeout=6000)
                ok(T.locator(".tk-l [data-td]").count()==1,n+"mine can be taken down"); ok(g.evaluate("document.documentElement.scrollWidth-innerWidth")<=0,n+"sideways"); w==360 and not hi and g.screenshot(path=f"/tmp/talk-{u[:4].strip('/')}.png")
                g.evaluate("Object.defineProperty(navigator,'share',{value:undefined,configurable:true})"); T.locator("[data-ts]").click(); g.wait_for_selector(".tk-o a",timeout=9000); x=g.evaluate("decodeURIComponent(document.querySelector('.tk-o a').href)"); ok(f"{G}.html?r={a['id']}" in x and "zeroingnow.com/"+u[:4].strip('/') in x,n+x); ok(T.locator("[data-p]").count()==1,n+"picture")
                if hi and 'boot' not in u: ok(not re.search("Comment|Share|Report|Helpful",T.inner_text()),n+T.inner_text())
                T.locator(".tk-a [data-tr]").click(); g.fill(".tk-q input","Testing"); g.click(".tk-q .tk-go"); g.wait_for_timeout(500); ok(T.locator(".tk-s").count()==1,n+"report answered")
                T.locator(".tk-l [data-td]").first.click(); g.click(".tk-q .tk-go"); g.wait_for_timeout(600); ok(T.locator(".tk-l [data-td]").count()==0,n+"taken down"); ok(not er,n+str(er)); c.close()
        c=b.new_context(viewport={"width":360,"height":800},service_workers="block",bypass_csp=True); c.add_init_script(f"window.ZENGINE='{E}';Object.defineProperty(window,'BOOT_ENGINE',{{value:'{E}',writable:false}})"); g=c.new_page()
        for u in(f"app/#/t/{G}?r={a['id']}",f"boot/guides/{G}.html?r={a['id']}"):
            g.goto("about:blank"); g.goto("http://127.0.0.1:8830/"+u); g.wait_for_timeout(3000); 
            if "app/" in u: g.evaluate("document.querySelector('[data-rv]')?.scrollIntoView()"); g.wait_for_timeout(900)
            ok(g.evaluate("(()=>{const e=document.querySelector('.tk-hi');if(!e)return 0;const r=e.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0})()"),u+" opens at the review")
finally: srv.terminate()
print("comments: ok" if not bad else "\n".join(bad))
