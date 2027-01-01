import asyncio,glob,os
from playwright.async_api import async_playwright as P
T='http://127.0.0.1:8871'; bad=0
def ok(n,c,x=''):
    global bad
    if not c: bad+=1; print('FAIL',n,x)
pages=['/'+os.path.relpath(f,'/tmp/todf')[:-5].replace('index','') for f in glob.glob('/tmp/todf/*.html')+glob.glob('/tmp/todf/lab/*.html')]
async def m():
  async with P() as p:
    b=await p.chromium.launch()
    for w in(360,1366):
      cx=await b.new_context(viewport=dict(width=w,height=760),has_touch=w<900)
      await cx.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url or r.request.url.startswith(('data:','blob:')) else r.abort())
      for u in pages:
        g=await cx.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:100])); await g.goto(T+u); await g.wait_for_timeout(300)
        n=f'{w} {u}'; ok(n+' sideways',await g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        await g.evaluate('scrollTo(0,0)'); await g.locator('.tmo-b').click(timeout=5000); ok(n+' opens',await g.locator('.tmd .tg').is_visible())
        ok(n+' panel fits',await g.evaluate("(d=>d.scrollWidth<=d.clientWidth&&d.getBoundingClientRect().width>=innerWidth-20)(document.querySelector('.tmd'))"))
        await g.keyboard.press('Escape'); ok(n+' esc',not await g.locator('.tmd .tg').is_visible()); ok(n+' focus',await g.evaluate("document.activeElement.className.includes('tmo-b')"))
        await g.locator('.tmo-b').click(); await g.locator('.tmd .tmb').click(); ok(n+' close',not await g.locator('.tmd .tg').is_visible() and not await g.evaluate("document.documentElement.classList.contains('tmo')")); ok(n+' err',not er,er)
        await g.close()
      for src in('/lab/gold','/','/lab/'):
        for h,s in(('/#issues','#issues'),('/lab/#lead','#lead'),('/#guess','#guess'),('/#letter','#letter'),('/counts',None),('/lab/papers',None),('/lab/method',None),('/next',None),('/lab/',None)):
          g=await cx.new_page(); await g.goto(T+src); await g.wait_for_timeout(300); await g.locator('.tmo-b').click(); await g.locator(f'.tmd .tg a[href="{h}"]').click(); await g.wait_for_timeout(1300)
          ok(f'{w} {src} to {h}',g.url==T+h,g.url); ok(f'{w} shut after {h}',not await g.locator('.tmd .tg').is_visible())
          if s: 
            y=await g.evaluate("s=>Math.round(document.querySelector(s).getBoundingClientRect().top)",s); ok(f'{w} {src} {s} in view',-60<y<400,y)
          await g.close()
      g=await cx.new_page(); await g.goto(T+'/lab/'); await g.locator('.tmo-b').click(); await g.wait_for_timeout(300); await g.screenshot(path=f'/tmp/p{w}.png'); await g.close()
      for u,s in(('/lab/gold','.tm button'),('/','.gs')):
        g=await cx.new_page(); await g.goto(T+u); await g.wait_for_timeout(500)
        if s=='.gs': await g.evaluate("document.querySelector('.gs').click()")
        else: await g.locator(s).click()
        await g.wait_for_timeout(400); print(w,u,'share says:',await g.locator(s).text_content()); await g.close()
      g=await cx.new_page(); await g.goto(T+'/'); await g.wait_for_timeout(600)
      for k in range(await g.locator('.pin').count()):
        q=g.locator('.pin').nth(k); await q.scroll_into_view_if_needed(); bx=await q.bounding_box(); x,y=bx['x']+24,bx['y']+24
        before=await g.locator('.say b').text_content()
        if w<900: await g.touchscreen.tap(x,y)
        else: await g.mouse.move(5,5); await g.mouse.click(x,y)
        await g.wait_for_timeout(500); lab=await q.get_attribute('aria-label'); ok(f'{w} pin {k}',await g.locator('.say small').text_content()==lab,(lab,await g.locator('.say small').text_content()))
      await g.close()
      g=await cx.new_page(); await g.goto(T+'/lab/rain-basera'); await g.wait_for_timeout(800); q=g.locator('.wh button:visible'); N=await q.count(); print('rain basera buttons',N)
      for k in range(N): await q.nth(k).evaluate("e=>e.scrollIntoView({block:'center'})"); await q.nth(k).click(timeout=20000); await g.wait_for_timeout(200); ok(f'{w} rb {k}',await q.nth(k).get_attribute('aria-pressed')=='true')
      await cx.close()
    await b.close(); print('failures',bad)
asyncio.run(m())
