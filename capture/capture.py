import asyncio, os, re, subprocess, math, sys
from playwright.async_api import async_playwright
PAGES = [
 ("01-zeroing-home", "http://zeroingnow.com/"),
 ("02-independent-society", "http://zeroingnow.com/independent-society.html"),
 ("03-the-other-details", "http://zeroingnow.com/the-other-details/"),
 ("04-indso-home", "https://indso.in/"),
 ("05-indso-ingredients", "https://indso.in/pages/ingredients"),
 ("06-take-part", "http://zeroingnow.com/take-part.html"),
 ("07-funding-guide", "http://zeroingnow.com/funding-guide.html"),
 ("08-playbooks", "http://zeroingnow.com/playbooks.html"),
 ("09-vedi-kade", "https://zeroingnow.com/brands/vedi-kade"),
 ("10-ampor", "https://zeroingnow.com/brands/ampor-eyewear"),
 ("11-vedikade-site", "https://vedikade.com/"),
 ("12-ampor-site", "https://ampor.in/"),
]
FPS=30; HOLD=1.5; SCROLL=8.0; END=1.2
HIDE = """
for (const el of document.querySelectorAll('*')) { if (el.shadowRoot && /Join\\s*&\\s*Save|10% off your first/i.test(el.shadowRoot.textContent||'')) el.style.setProperty('display','none','important'); if (el.tagName && /FORMS?-|SHOPIFY-FORMS|KLAVIYO/i.test(el.tagName) && /fixed/.test(getComputedStyle(el).position)) el.style.setProperty('display','none','important'); }
document.querySelectorAll('iframe').forEach(f=>{ const r=f.getBoundingClientRect(); if (/forms|klaviyo|privy/i.test(f.src||'') && r.height>150) f.style.setProperty('display','none','important'); });
for (const el of document.querySelectorAll('body *')) { const cs=getComputedStyle(el); const r=el.getBoundingClientRect(); if (cs.position==='fixed' && r.height>innerHeight*0.3 && r.width>innerWidth*0.6) el.style.setProperty('display','none','important'); }
{ const c=[...document.querySelectorAll('body *')].filter(e=>/^\\s*NEW YEAR EDIT/i.test(e.innerText||'') && e.getBoundingClientRect().height<110 && e.getBoundingClientRect().height>0); c.sort((a,b)=>b.getBoundingClientRect().height-a.getBoundingClientRect().height); if (c[0]) c[0].style.setProperty('display','none','important'); }
document.documentElement.style.overflow='auto'; document.body.style.overflow='auto';
for (const el of document.querySelectorAll('body *')) { const cs=getComputedStyle(el); if ((cs.position==='fixed'||cs.position==='sticky') && /What brings you/i.test(el.innerText||'') && !/Menu/.test((el.innerText||'').slice(0,40))) el.style.setProperty('display','none','important'); }
document.querySelectorAll('dialog,[role=dialog],.announcement-bar,.announcement-bar-section,[class*=announcement],[id*=announcement]').forEach(e=>e.style.setProperty('display','none','important'));
document.documentElement.style.scrollBehavior='auto';
for (const s of ['[id*=cookie]','[class*=cookie]','[class*=popup]','[class*=Popup]','[id*=popup]','[class*=newsletter-modal]','[class*=klaviyo]','.shopify-pc__banner__dialog','#shopify-pc__banner','[aria-modal=true]','.needsclick'])
  document.querySelectorAll(s).forEach(e=>{ if(e.getBoundingClientRect().height<window.innerHeight*1.2) e.style.display='none'; });
"""
async def film(ctx, name, url):
    page = await ctx.new_page()
    try:
        await page.goto(url, wait_until="load", timeout=60000)
    except Exception as e:
        print("FAIL", name, e); return
    await page.wait_for_timeout(2500)
    await page.keyboard.press("Escape")
    await page.wait_for_timeout(1500)
    try:
        await page.get_by_role("button", name=re.compile("close", re.I)).first.click(timeout=1500)
    except Exception: pass
    try:
        await page.get_by_text("Not now", exact=True).first.click(timeout=2500)
    except Exception: pass
    # warm lazy images
    h = await page.evaluate("document.documentElement.scrollHeight")
    for y in range(0, h, 600):
        await page.evaluate(f"window.scrollTo(0,{y})"); await page.wait_for_timeout(120)
    await page.evaluate("window.scrollTo(0,0)"); await page.wait_for_timeout(1500)
    if "/brands/" in url:
        await page.add_style_tag(content=".brand-hero .hero-photo:not(.logo):not(.word){aspect-ratio:1/1!important}.brand-hero .hero-photo:not(.logo):not(.word) img{object-position:50% 12%!important}")
        await page.wait_for_timeout(800)
    await page.evaluate(HIDE)
    vh = await page.evaluate("window.innerHeight")
    h = await page.evaluate("document.documentElement.scrollHeight")
    dist = min(h - vh, vh * 4.2)
    out = f"frames/{name}"; os.makedirs(out, exist_ok=True)
    n_hold, n_scr, n_end = int(HOLD*FPS), int(SCROLL*FPS), int(END*FPS)
    i = 0
    for k in range(n_hold + n_scr + n_end):
        if k < n_hold: t = 0
        elif k < n_hold + n_scr:
            u = (k - n_hold) / (n_scr - 1); t = 0.5 - 0.5*math.cos(math.pi*u)
        else: t = 1
        await page.evaluate(f"window.scrollTo(0,{round(t*dist)})")
        if k % 15 == 0: await page.evaluate(HIDE)
        await page.screenshot(path=f"{out}/{i:04d}.jpg", type="jpeg", quality=90)
        i += 1
    await page.close()
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",f"{out}/%04d.jpg",
        "-c:v","libx264","-crf","17","-preset","medium","-pix_fmt","yuv420p",f"out/{name}.mp4"], check=True)
    print("OK", name, h, dist)
async def main():
    os.makedirs("out", exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2,
              is_mobile=True, has_touch=True,
              user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1")
        only = os.environ.get("ONLY","").split(",") if os.environ.get("ONLY") else None
        for name, url in PAGES:
            if only and name[:2] not in only: continue
            await film(ctx, name, url)
        await b.close()
asyncio.run(main())
# rerun 1797354622
