"""Drive the real app in a browser as each of the 100 personas and record what they got."""
import json
from playwright.sync_api import sync_playwright
with open('tests/personas.json') as fh:
    P=json.load(fh)
res=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":375,"height":780})
    errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)))
    pg.add_init_script("window.BOOT_ENGINE='http://127.0.0.1:8799'; localStorage.setItem('boot:hello','1')")
    pg.goto("http://127.0.0.1:8798/index.html#find"); pg.wait_for_timeout(800)
    for u in P:
        if u['type'] in ('shopper','overseas'):
            pg.evaluate("location.hash='#find'"); pg.click('.tabs [data-tab=find]')
            pg.click(f'[data-k=cat] [data-v="{u["cat"]}"]')
            if pg.query_selector('[data-sift]'): # this person's budget, as the band nearest to it
                pg.click('[data-sift]'); pg.wait_for_selector('.siftd[open]'); pg.evaluate("b=>{const l=[...document.querySelectorAll('.siftd input[data-u]')],x=l.filter(i=>!b||+(i.dataset.u.split('-')[1]||1e9)<=b).pop()||l[0]; if(b&&x)x.click()}", int(u['budget'] or 0)); pg.click('[data-done]'); pg.wait_for_timeout(120)
            items=pg.eval_on_selector_all('.item',"e=>e.map(x=>({brand:x.querySelector('.b').textContent,z:!!x.querySelector('.lab.z'),best:x.classList.contains('best')}))")
            res.append({**u,"results":len(items),"zeroing":sum(i['z'] for i in items),"best":[i['brand'] for i in items if i['best']]})
        else:
            pg.click('.tabs [data-tab=check]'); pg.click('#bmode [data-bm=full]')
            pg.fill('#site', f"brand{u['id']}.in" if u['has_site'] else "")
            pg.select_option('#category',u['category']); pg.select_option('#city_tier',u['tier']); pg.select_option('#goal',u['goal'])
            pg.click('#go'); pg.wait_for_timeout(250)
            ok=pg.is_visible('#results:not(.hidden)'); err=pg.inner_text('#err') if pg.is_visible('#err') else ''
            link=pg.get_attribute('#toClaude','href') or ''
            res.append({**u,"ran":ok,"error":err,"brief_has_goal":u['goal'].replace(' ','%20') in link or u['goal'].replace(' ','+') in link})
            pg.evaluate("document.getElementById('results').classList.add('hidden')")
    b.close()
with open('tests/persona_results.json','w') as fh:
    json.dump(res,fh,indent=1,ensure_ascii=False)
print('page errors:',errs[:3])
