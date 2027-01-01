import json,numpy as np,soundfile as sf,subprocess,librosa,os
src=open('/home/claude/hand2/snd2.py').read(); head=src[:src.index('# --- music')]
TL=json.load(open('/home/claude/basera/web/timeline.json')); D0=TL['dur']
exec(head.replace("DUR=81.0+GAP","DUR=%f"%D0).replace("TC=68.55","TC=1e9"))
import re as _r
for _m in _r.findall(r'^def (?:arp|tune)\(.*?(?=^\S)',src,_r.S|_r.M): exec(_m)
os.chdir('/home/claude/basera/film'); VT=TL['vo']
fade=lambda x,a,b:x*np.clip(np.arange(len(x))/SR/a,0,1)*np.clip((len(x)/SR-np.arange(len(x))/SR)/b,0,1)
# night road and an auto engine, made here (his clip may have had a radio on, so its own sound is not used)
d=3.2;t=T(d); put('fx',fade(bp(nz(d),90,700)*.5+bp(nz(d),900,2600)*np.exp(-((t-1.7)/.45)**2)*.5,.5,.4),0,.20,.1)
d=5.9;t=T(d); ph=2*np.pi*np.cumsum(31+2.4*np.sin(.9*t)+1.2*np.sin(2.3*t+1))/SR; eng=sum(np.sin(k*ph+.7*k)/k**.8 for k in range(1,16))*(.75+.25*np.sin(ph/2)); put('fx',fade(lp(eng,900)*.06+bp(nz(d),110,1000)*.34+bp(nz(d),1200,4200)*(np.exp(-((t-3.2)/.35)**2)+.5*np.exp(-((t-1.1)/.3)**2))*.22,.3,.5),2.9,.42,0,.05)
d=3.0;t=T(d); put('fx',fade(lp(nz(d),300)*.5+bp(nz(d),300,1100)*.10,.4,.5),8.6,.16,.1); put('fx',fade((np.sin(2*np.pi*5200*t)*np.clip(np.sin(2*np.pi*27*t),0,1)*np.clip(np.sin(2*np.pi*1.3*t),0,1)**2),.5,.5),8.6,.012,.3,.3)
# first part: one low note, almost no music
put('mus',drone(G-12,11.9),0,.75); put('mus',drone(G-5,11.0),.6,.35)
for k,x in enumerate((.35,3.0,5.9,8.7)): put('mus',string(S(0)-12 if k%2==0 else S(4)-12,4.2),x,.34,0,.5)
# the hundred: each who leaves is a soft breath, then the no
for k in range(42): x=13.45+r.uniform(0,1)**.8*1.1; put('fx',tap(r.uniform(900,1700),.04),x,.05,r.uniform(-.7,.7),.3)
put('fx',lp(tap(62,.9),180),13.42,.9); put('mus',drone(G-12,4.6),11.5,.55)
put('fx',brass(f0(S(4)+12)/2,3.4,.5),16.15,.15,0,1.4)     # why: one far ring, then nothing
# papers and proof
put('mus',drone(G-12,25.3),18.5,.55); put('mus',drone(G-5,25),18.7,.3)
put('fx',cloth(.5,.9),18.55,1.1,-.1,.1); put('fx',slide(1.1,.5),19.1,.55,.1)
put('fx',tap(180,.14),22.25,.5,.1,.3); put('fx',tap(1500,.04),22.42,.2,.1,.3); put('fx',tap(1900,.03),22.55,.12,.1,.3)
d=4.2;t=T(d); put('fx',fade(bp(nz(d),120,900)*(.55+.45*np.sin(2*np.pi*3.3*t))*.5+np.sin(2*np.pi*98*t)*.03,.25,.4),25.35,.34)
put('fx',slide(.5,.7),30.5,.8); put('fx',tap(420,.06),30.95,.4); put('fx',slide(.7,.7),31.7,.8); put('fx',tap(300,.08),32.3,.4)
put('fx',cloth(.5,.9),33.75,1.1,.1,.1); put('fx',slide(.7,.5),34.7,.6); put('fx',slide(.4,.5),35.3,.6)
for k,(x,m) in enumerate(((18.9,0),(21.0,3),(23.5,2),(26.3,0),(29.6,-1),(31.8,2),(33.9,4),(36.3,3),(38.9,4),(40.1,5),(41.3,7),(42.5,8))): put('mus',string((S(m) if m>=0 else G-1)-(12 if x<33 else 0),3.6),x,.30,(-1)**k*.25,.45)
# it is built: bricks, quicker and quicker, and the tune begins
bt=43.95; gap=.30
while bt<48.3: put('fx',clay(r.uniform(.5,.9)),bt,.34,r.uniform(-.5,.5),.18); put('fx',tap(r.uniform(150,230),.08),bt+.02,.20,r.uniform(-.5,.5)); gap=max(.07,gap*.95); bt+=gap*r.uniform(.8,1.2)
put('fx',tap(92,.5,1.3),48.35,.9,0,.4)
for m,g,a,b in((G-12,.85,43.6,86.5),(G-5,.6,44,86.5),(G,.45,48,86.5)): put('mus',drone(m,b-a),a,g*.72)
arp(48.6,65.0,[S(0),S(4),S(7),S(9),S(8),S(4),S(6),S(4)],.30); arp(65.4,72.3,[S(5)-12,None,S(2),S(4),S(7),None,S(4),None],.28); arp(72.6,86.2,[S(0),S(4),S(7),S(9),S(8),S(4),S(7),S(11)],.32); arp(86.4,92.4,[S(0),None,S(4),None,S(7),None,S(9),None],.34)
tune(47.6,[(4,.45),(5,.45),(7,1.3)],.18); tune(52.6,[(7,.6),(5,.3),(4,.9)],.15); tune(58.0,[(4,.6),(2,.6),(0,1.2)],.15); tune(63.7,[(4,.45),(5,.45),(7,.9)],.16); tune(70.9,[(5,.6),(4,.6),(2,1.0)],.15); tune(75.3,[(7,.6),(8,.3),(9,.9)],.18); tune(84.6,[(4,.5),(5,.5),(7,.9),(8,.5),(9,.5),(11,1.5)],.22); tune(89.3,[(9,.6),(7,.6),(4,.6),(5,.6),(4,2.2)],.20)
for x in np.arange(50,86,1.2): put('mus',tap(88,.22),x,.20); put('mus',tap(320,.07),x+.6,.07,.2,.2)
# things you see
d=3.0;t=T(d); put('fx',fade((bp(nz(d),90,420)*.6+bp(nz(d),1200,3000)*.10)*(.6+.4*np.sin(2*np.pi*2.6*t)),.4,.5),49.9,.26,.3,.1); put('fx',tap(1300,.05),52.85,.22,.3,.3)
put('fx',slide(2.6,.35),51.3,.5,.1); put('fx',slide(2.4,.35),55.1,.5,-.1)
put('fx',slide(.9,.8),56.05,.8,.2); put('fx',slide(.6,.8),57.62,.8,.2); put('fx',tap(210,.1),58.2,.4,.2)
for x,f in((58.27,1500),(58.40,1050)): put('fx',tap(f,.05,1.2),x,.42,.1,.25)
put('fx',slide(1.5,.55),61.5,.55,-.2,.2); put('fx',tap(135,.28,1.3),63.15,.85,-.1,.35); put('fx',tap(1150,.05,1.2),63.5,.45,-.1,.3)
put('fx',slide(2.2,.8),65.3,.7); put('fx',air(2.4,1.0),67.6,.9,.4,.2); put('fx',air(2.4,1.0),69.3,.9,-.3,.2)
for k in range(16): put('fx',brass(f0([S(4),S(7),S(9),S(11)][k%4]+12),2.2,.5),72.9+k*.16+r.uniform(0,.05),.075,r.uniform(-.7,.7),.7)
d=14;t=T(d); cr=(np.sin(2*np.pi*4150*t)*np.clip(np.sin(2*np.pi*31*t),0,1)*np.clip(np.sin(2*np.pi*1.05*t),0,1)**2); put('fx',fade(cr,2,2),76,.010,.3,.3)
for m,g in((G,1),(G+7,.7),(G+12,.6),(G+16,.5)): put('mus',string(m,4.5),92.0+.04*(m-G)/4,.40*g,0,.5)
# the voice
E=np.zeros(n+SR*6)
for k,s in VT.items(): z,sr=sf.read(f'v/{k}.wav'); z=librosa.resample(z,orig_sr=sr,target_sr=SR); i=int(s*SR); E[i:i+len(z)]+=z
E=sosfilt(butter(2,75,'highpass',fs=SR,output='sos'),E); rv=r.normal(0,1,(int(1.6*SR),2))*np.exp(-np.arange(int(1.6*SR))/SR*4.2)[:,None]; rv/=np.sqrt((rv**2).sum(0))
wet=np.stack([fftconvolve(B['wet'][:,c],rv[:,c])[:len(E)] for c in(0,1)],1)
env=np.convolve(np.abs(E),np.ones(int(.18*SR))/int(.18*SR),'same'); dk=1-.52*np.clip(env/.03,0,1); k_=int(.25*SR); dk=np.convolve(dk,np.ones(k_)/k_,'same')[:,None]
mix=(B['mus']*.85+wet*.30)*dk+B['fx']*(.35+.65*dk)+E[:,None]*1.55; mix=mix[:n]; a=int(1.4*SR); mix[-a:]*=np.linspace(1,0,a)[:,None]**1.5
mix=np.tanh(mix*1.1); sf.write('/tmp/mx.wav',mix,SR); subprocess.run('ffmpeg -v error -y -i /tmp/mx.wav -af "loudnorm=I=-14:TP=-1.5:LRA=9:print_format=none,alimiter=limit=0.84:level=0" -ar 48000 sound.wav',shell=True,check=True); print(subprocess.run('ffmpeg -i sound.wav -af ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "I:|Peak:|LRA:"',shell=True,capture_output=True,text=True).stdout)
