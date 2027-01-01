from playwright.sync_api import sync_playwright; import base64,sys
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page(viewport={'width':1080,'height':1920}); g.on('pageerror',lambda e:print('ERR',e))
    g.goto('http://localhost:8896/film.html'); g.wait_for_function('window.ready',timeout=90000)
    for k,w,h in (('plan0',1760,1240),('plan1',1760,1240),('sec',2000,1000)):
        g.evaluate(f"still('{k}',{w},{h})"); d=g.evaluate("document.getElementById('c').toDataURL('image/png')"); open(f'/tmp/st_{k}.png','wb').write(base64.b64decode(d.split(',')[1]))
