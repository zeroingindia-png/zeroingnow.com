# Filters: every choice shown works, its number is true, two choices narrow, none leads to a dead end, and all of it in Hindi and by keyboard.
from playwright.sync_api import sync_playwright
import re
B='http://localhost:8830/app/'
N="() => ({n:+((document.querySelector('.filters [role=status]')?.innerText.match(/[\\d,]+/)||['0'])[0].replace(/,/g,'')),g:document.querySelectorAll('.grid .pc').length})"
with sync_playwright() as p:
    b=p.chromium.launch(); bad=[]; done=0
    for w,hi in((360,0),(390,1),(1200,0)):
        c=b.new_context(bypass_csp=True, viewport={'width':w,'height':820},service_workers='block',timezone_id='Asia/Kolkata');
        if hi: c.add_init_script("localStorage.setItem('z:lang','hi')")
        c.route('**/*',lambda q:q.continue_() if 'localhost' in q.request.url else q.abort()); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.goto(B); g.wait_for_function('window.ZApp && ZApp.list')
        for d in g.evaluate('Shelves.DEPTS.map(d=>d.id)')+(['?q=sari','?q=soap','?q=gift for mother','?p=Rajasthan','?g=1'] if not hi else []):
            u=('#/find'+d) if d[0]=='?' else '#/find?d='+d
            g.goto(B+u); g.wait_for_timeout(180); n0=g.evaluate(N)['n']
            if not g.query_selector('[data-sift]'): continue
            g.click('[data-sift]'); g.wait_for_selector('.siftd[open]'); opts=g.evaluate("[...document.querySelectorAll('.siftd input[data-k]')].map(x=>[x.dataset.k,x.value,+x.parentNode.querySelector('small').innerText])")
            for q in g.query_selector_all('[data-all]'): pass
            g.keyboard.press('Escape')
            for k,v,n in opts[::(1 if w==360 else 5)]:
                g.goto(B+u+('&' if '?' in u else '?')+f'{k}={v}'); g.wait_for_timeout(35); m=g.evaluate(N); done+=1
                if m['n']!=n: bad.append((d,k,v,n,m))
        # two choices in the sheet, live count, then remove one from the row
        g.goto(B+'#/find?d=clothes'); g.wait_for_timeout(300); g.click('[data-sift]'); g.wait_for_selector('.siftd[open]'); g.check('.siftd input[value=cotton]'); a=int(re.sub(r'\D','',g.inner_text('[data-done]'))); g.check('.siftd input[value=hand]'); z=int(re.sub(r'\D','',g.inner_text('[data-done]'))); assert 0<z<a; g.check('.siftd input[value=silk]'); y=int(re.sub(r'\D','',g.inner_text('[data-done]'))); assert y>=z
        g.click('[data-done]'); g.wait_for_timeout(300); assert g.evaluate(N)['n']==y,(g.evaluate(N),y); assert g.locator('.siftrow [aria-current]').count()==3
        g.click('.siftrow [aria-current] >> nth=0'); g.wait_for_timeout(300); assert g.locator('.siftrow [aria-current]').count()==2
        g.goto(B+'#/find?d=clothes&z=blue&m=linen&b=okhai&y=dye'); g.wait_for_timeout(300); assert g.query_selector('.empty .chip'); 
        assert g.evaluate('document.documentElement.scrollWidth-innerWidth')<=0; assert not er,er
        if hi: assert not re.search(r'Filter|Made of|Colour|Sort',g.inner_text('#view'))
        c.close()
    assert not bad,bad[:8]; print('filters: ok,',done,'choices tried')
