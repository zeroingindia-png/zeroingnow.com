# Names India protects: the page, a state, the box on a state's makers page, Hindi, and no broken links back.
from playwright.sync_api import sync_playwright
B='http://localhost:8830/app/'
with sync_playwright() as p:
    b=p.chromium.launch()
    for lang in('en','hi'):
        c=b.new_context(viewport={'width':360,'height':800},service_workers='block');g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
        g.goto(B+'#/names');g.wait_for_timeout(1500)
        if lang=='hi': g.evaluate("(()=>{for(const k of Object.keys(localStorage));})()");x=g.query_selector('[data-lang="hi"],[data-act="hi"]');x and x.click();g.wait_for_timeout(900)
        assert len(g.query_selector_all('.nxt li'))==30; assert len(g.query_selector_all('.chips.mini .chip'))>25
        assert not g.evaluate("/undefined|null|\\{[a-z]\\}/.test(document.body.innerText)")
        if lang=='en': t=g.inner_text('.nxt');assert all(x in t for x in('Chappers','Neytt','Nolwa','Maati Ghar'));assert 'Nobody here' not in t and 'lotus' not in t and 'since' not in t
        g.goto(B+'#/names/Bihar');g.wait_for_timeout(700);assert len(g.query_selector_all('.gin li'))>=10
        g.goto(B+'#/from/Assam');g.wait_for_timeout(900);assert len(g.query_selector_all('[data-gi] .gin li'))==6
        g.goto(B+'#/names/Nowhere');g.wait_for_timeout(500);assert not g.query_selector('.gin')
        assert g.evaluate('document.documentElement.scrollWidth-innerWidth')<=0 and not er,er; c.close()
print('protected names: ok')
