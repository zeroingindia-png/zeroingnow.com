"""python3 render.py a b : frames a..b straight into one H.264 file"""
import sys,subprocess,time,os; from playwright.sync_api import sync_playwright
a,b,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; tmp=out.replace('.mp4','.tmp.mp4')
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=br.new_page(viewport={'width':1080,'height':1920}); g.on('pageerror',lambda e:print('ERR',e,flush=True))
    g.goto('http://localhost:8891/index.html'); g.wait_for_function('window.ready',timeout=120000); g.evaluate('document.fonts.ready'); g.evaluate('frame(1)'); g.evaluate('frame(56)'); g.wait_for_timeout(800)
    f=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-r','30','-g','60',tmp],stdin=subprocess.PIPE); t=time.time()
    for i in range(a,b):
        g.evaluate(f'frame({i/30:.5f})'); f.stdin.write(g.screenshot(type='jpeg',quality=94))
        if i%150==0: print(i,round(time.time()-t),flush=True)
    f.stdin.close(); assert f.wait()==0; os.rename(tmp,out); print('done',flush=True)
