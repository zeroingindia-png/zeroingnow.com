# Link preview pictures for the map pages, one for India and one for each state. python3 scripts/build-map-pictures.py
import json,os
from playwright.sync_api import sync_playwright
R=os.path.join(os.path.dirname(__file__),'../app/india/');I=json.load(open(R+'india.json'));F=os.path.abspath(R+'../fonts')
def html(n,box,paths,sub):
    x,y,w,h=box;m=max(w,h)*.04
    return f'''<style>@font-face{{font-family:B;src:url(file://{F}/bricolage-wght.woff2);font-weight:200 800}}@font-face{{font-family:A;src:url(file://{F}/anek-latin-wght.woff2);font-weight:100 800}}body{{margin:0;width:1200px;height:630px;background:#f6f2ea;color:#24211d;display:grid;grid-template-columns:520px 1fr;font-family:A}}div{{padding:64px 0 0 64px;position:relative}}h1{{font:600 {68 if len(n)<16 else 50}px/1.05 B;margin:0 0 18px}}p{{font-size:32px;line-height:1.3;color:#625c53;margin:0}}b{{position:absolute;bottom:56px;font:600 32px B;display:flex;gap:14px;align-items:center}}img{{height:40px}}svg{{width:640px;height:590px;margin:20px}}path{{fill:#dcd6cc;stroke:#8c8579;stroke-width:1;vector-effect:non-scaling-stroke}}path.a{{fill:#2b4170}}</style><div><h1>{n}</h1><p>{sub}</p><b><img src="file://{os.path.abspath(R+'../zeroing-mark.png')}">Zeroing</b></div><svg viewBox="{x-m} {y-m} {w+2*m} {h+2*m}">{paths}</svg>'''
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport=dict(width=1200,height=630))
    def go(f,h): open('/tmp/og.html','w').write('<meta charset=utf-8>'+h);g.goto('file:///tmp/og.html');g.wait_for_timeout(120);g.screenshot(path=R+f'og/{f}.jpg',type='jpeg',quality=78)
    go('india',html('What is your district known for?',I['vb'],''.join(f'<path d="{s["p"]}"/>' for s in I['s']),'Tap a state, then a district.'))
    for s in I['s']:
        d=json.load(open(R+f'd/{s["id"]}.json'))['d']; go(s['id'],html(s['n'],s['b'],''.join(f'<path d="{x["p"]}"/>' for x in d),'What each district is known for.' if len(d)>1 else 'What it is known for.'))
