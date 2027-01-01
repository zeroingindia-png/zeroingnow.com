import sys,time; from playwright.sync_api import sync_playwright
ts=[float(x) for x in sys.argv[2:]]; out=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page(viewport={'width':1080,'height':1920})
    g.on('console',lambda m:None if 'GPU stall' in m.text else print(m.text[:1500])); g.on('pageerror',lambda e:print('ERR',e)); g.goto('http://localhost:8896/film.html'); g.wait_for_function('window.ready',timeout=90000); g.evaluate('document.fonts.ready'); g.evaluate('frame(1)'); g.wait_for_timeout(600)
    for t in ts:
        a=time.time(); g.evaluate(f'frame({t})'); g.screenshot(path=f'{out}{t:06.2f}.jpg',type='jpeg',quality=90); print(t,round(time.time()-a,2),end=' | ')
