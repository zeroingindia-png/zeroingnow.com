import json,numpy as np,soundfile as sf,subprocess,librosa,os,re as _r
src=open('/home/claude/hand2/snd2.py').read(); head=src[:src.index('# --- music')]; TL=json.load(open('/home/claude/bus/web/timeline.json')); D0=TL['dur']; K=TL['k']; VT=TL['vo']
exec(head.replace("DUR=81.0+GAP","DUR=%f"%D0).replace("TC=68.55","TC=1e9"))
for _m in _r.findall(r'^def (?:arp|tune)\(.*?(?=^\S)',src,_r.S|_r.M): exec(_m)
os.chdir('/home/claude/bus/film'); G=57; S=lambda k:G+[0,2,3,5,7,9,10,12,14,15,17,19][k]   # a dusty afternoon scale, one tone up from the last film
fade=lambda x,a,b:x*np.clip(np.arange(len(x))/SR/a,0,1)*np.clip((len(x)/SR-np.arange(len(x))/SR)/b,0,1)
def road(d,v,pan=0,c=None):
    t=T(d); c=d*.5 if c is None else c; e=.35+np.exp(-((t-c)/(.22*d))**2); return fade((bp(nz(d),70,520)*.8+bp(nz(d),520,2400)*.18*e)*e,.5,.5)*v
def horn(t0,f,d,v,p): t=T(d); put('fx',fade(sum(np.sign(np.sin(2*np.pi*f*q*t))*.5/q for q in(1,1.26))*.5,.01,.05),t0,v,p,.5)
def cicada(t0,d,v): t=T(d); put('fx',fade(bp(nz(d),4200,7800)*(.55+.45*np.sin(2*np.pi*43*t))*(.6+.4*np.sin(2*np.pi*.21*t+1)),1.2,1.0),t0,v,.2,.1)
def busby(t0,d,v,p): t=T(d); c=d*.5; e=np.exp(-((t-c)/(.24*d))**2); ph=2*np.pi*np.cumsum(46-6*np.tanh((t-c)*1.6))/SR; put('fx',fade((sum(np.sin(k*ph+k)/k for k in range(1,10))*.10+bp(nz(d),90,900)*.55+bp(nz(d),1500,4200)*.10)*e,.3,.4),t0,v,p,.12)
# heat, a crowd far away, her cloth
put('fx',road(5.6,.16),0,1,0,.1); cicada(0,5.6,.05); put('fx',cloth(1.1,1),2.9,1.3,.1,.2); put('fx',cloth(.8,.7),4.1,1.0,-.1,.2)
put('mus',drone(G-12,15.6),0,.62); put('mus',drone(G-5,14.6),.8,.28); put('mus',string(S(0),4),2.85,.34,0,.5)
# the bus leaves. then the road
busby(4.9,4.6,.62,-.3); put('fx',air(.8,1),5.2,.7,-.2,.2); horn(9.0,410,.16,.03,.4); horn(9.24,410,.22,.03,.4)
put('fx',road(5.5,.26,0,2.6),10.1,1,.1,.1); busby(11.2,4.2,.42,.2); horn(12.5,520,.12,.025,-.5); horn(14.1,350,.3,.022,.5)
for k,(x,m) in enumerate(((5.5,2),(7.2,4),(8.8,3),(10.4,0),(12.8,4),(14.3,1))): put('mus',string(S(m),3.6),x,.26,(-1)**k*.25,.45)
# noon to five: a clock that turns, and the shade slides
cicada(15.3,13.6,.055); put('mus',drone(G-12,13.6),15.3,.6); put('mus',drone(G-5,12.6),15.8,.3); put('fx',tap(160,.2,1),15.55,.5,0,.3)
for k in range(5): put('fx',tap(1250-90*k,.045,1),K['sun0']+.45+k*.72,.34,-.3+.15*k,.3); put('mus',string(S(7-k),3.2),K['sun0']+.45+k*.72,.30,-.3+.15*k,.5)
put('fx',slide(4.0,.45),K['sun0']+.1,.55,.2,.1); put('fx',slide(1.2,.8),K['sun1']+.85,.8,-.1,.2); put('fx',tap(210,.14),K['sun1']+2.05,.5,-.3,.3)
put('mus',string(S(0)-12,4.5),22.2,.36,0,.5); put('mus',string(S(3)-12,4.5),25.1,.32,0,.5); put('mus',string(S(2)-12,4.5),27.0,.30,0,.6)
# 231 stops land, 39 lose the roof
for k in range(60): x=K['grid']+.1+(r.uniform(0,1)**.7)*.9; put('fx',tap(r.uniform(500,1100),.035),x,.055,r.uniform(-.7,.7),.15)
for k in range(39): x=VT['h2']-.1+r.uniform(0,1)*1.0; put('fx',tap(r.uniform(170,300),.09),x,.13,r.uniform(-.7,.7),.25)
put('fx',lp(tap(60,.9),180),VT['h2']-.05,.8); put('mus',drone(G-12,8.2),28.3,.55); put('mus',string(S(4)-12,4),28.9,.3,0,.5); put('mus',string(S(1)-12,4),32.5,.3,0,.5)
# night, alone
put('mus',drone(G-14,6.9),35.9,.85); d=6.4; t=T(d); put('fx',fade((np.sin(2*np.pi*4250*t)*np.clip(np.sin(2*np.pi*29*t),0,1)*np.clip(np.sin(2*np.pi*1.1*t),0,1)**2),.6,.6),35.9,.013,.3,.3)
d=4.4; t=T(d); put('fx',fade((bp(nz(d),100,800)*.7+bp(nz(d),900,2600)*.3)*np.exp(-((t-1.75)/.6)**2),.1,.2),36.2,.40,.1,.1); put('mus',string(S(0)-12,4.5),36.3,.3,0,.6); put('mus',string(S(2)-12,4.5),39.3,.28,0,.6)
# the manual
put('fx',cloth(.5,.9),K['rule'],1.1,.1,.1); put('mus',drone(G-12,5),K['rule'],.5)
for k in range(4): put('fx',tap(300+40*k,.06),K['rule']+.55+k*.62,.36,-.2+.12*k,.2); put('mus',string(S((0,2,4,7)[k]),3),K['rule']+.55+k*.62,.28,0,.45)
# it is built, and the tune begins
b=K['build']; bt=b+.2; gap=.28
while bt<b+3.8: put('fx',clay(r.uniform(.5,.9)),bt,.32,r.uniform(-.5,.5),.18); put('fx',tap(r.uniform(150,230),.08),bt+.02,.2,r.uniform(-.5,.5)); gap=max(.07,gap*.95); bt+=gap*r.uniform(.8,1.2)
put('fx',tap(92,.5,1.3),b+3.85,.9,0,.4); G=57; S=lambda k:G+[0,2,4,5,7,9,11,12,14,16,17,19][k]
for m,g,a in((G-12,.72,b-.4),(G-5,.45,b),(G,.34,b+3)): put('mus',drone(m,D0-a+1),a,g)
pat=[S(0),S(4),S(7),S(9),S(8),S(4),S(6),S(4)]; arp(b+1.2,K['slat']-.1,pat,.28); arp(K['slat'],K['seat'],[S(0),None,S(4),S(7),None,S(8),S(4),None],.28); arp(K['seat']+.1,K['dark']-.1,pat,.30); arp(K['dark']+.2,K['cmp']-.2,[S(5)-12,None,S(0),S(4),S(7),None,S(4),None],.28); arp(K['end0'],D0-3.4,[S(0),S(4),S(7),S(9),S(8),S(4),S(7),S(11)],.34)
tune(b+2.2,[(4,.45),(5,.45),(7,1.3)],.16); tune(K['roof']+1.4,[(7,.5),(5,.3),(4,.9)],.13); tune(K['seat']+3.0,[(4,.45),(5,.45),(7,.9)],.14); tune(K['dark']+3.0,[(5,.6),(4,.6),(2,1.0)],.13); tune(K['end0']+3.4,[(4,.45),(5,.45),(7,.9),(9,.6),(7,1.5)],.19)
for x in np.arange(b+4.2,K['cmp']-.3,1.2): put('mus',tap(88,.22),x,.2); put('mus',tap(320,.07),x+.6,.07,.2,.2)
# things you see
s0=K['slat']; put('fx',slide(.9,.6),s0-.4,.7,.1,.2); 
for k in range(5): put('fx',brass(f0([S(4),S(5),S(7),S(9),S(11)][k]+12),1.6,.5),s0+.9+k*.12,.06,.5,.6); put('fx',tap(700+60*k,.05),s0+1.5+k*.05,.16,.2,.2)
put('fx',slide(1.0,.5),s0+1.9,.5,.3,.2); put('fx',brass(f0(S(7)+12),2.0,.5),s0+2.9,.07,0,.6); busby(s0+3.9,3.9,.60,0)
put('fx',slide(1.0,.7),K['seat']-.1,.6,0,.2); put('fx',tap(200,.14),K['seat']+1.5,.45,.2,.3); put('fx',tap(1100,.04),K['seat']+1.9,.2,-.2,.3)
d=1.7; t=T(d); dr=np.zeros(len(t))
for q in range(26): i=int(r.uniform(0,1.5)*SR); z=T(.09); f=r.uniform(700,1700); w=np.sin(2*np.pi*(f+f*5*z)*z)*np.exp(-z*60); dr[i:i+len(w)]+=w[:len(dr)-i]*r.uniform(.3,1)
put('fx',fade(dr*.3+bp(nz(d),900,3800)*.16,.2,.4),K['water']+.25,.42,.1,.2); put('fx',tap(1500,.05,1),K['water']+2.0,.3,.3,.3); put('fx',tap(1900,.05,1),K['water']+2.14,.24,.3,.3)
for k in range(12): put('fx',brass(f0([S(4),S(7),S(9),S(11)][k%4]+12),2.2,.5),K['dark']+.5+k*.13+r.uniform(0,.05),.07,r.uniform(-.7,.7),.7)
d=5.5; t=T(d); put('fx',fade((np.sin(2*np.pi*4150*t)*np.clip(np.sin(2*np.pi*31*t),0,1)*np.clip(np.sin(2*np.pi*1.05*t),0,1)**2),1,1),K['dark']+.3,.011,.3,.3)
cicada(K['cmp'],9.2,.05); put('fx',tap(160,.2,1),K['cmp']+.02,.5,0,.3); put('fx',tap(200,.2,1),K['cmp']+.35,.4,0,.3); put('mus',string(S(0)-12,4.5),K['cmp']+.1,.36,0,.5); put('mus',string(S(4)-12,4.5),K['cmp']+3.9,.3,0,.5)
d=5.2; t=T(d); e=1-np.exp(-((t-2.2)/1.6)**2*0)*np.clip((t-3.2)/1.2,0,1); ph=2*np.pi*np.cumsum(30+22*np.exp(-t/1.5))/SR; put('fx',fade((sum(np.sin(k*ph+k)/k for k in range(1,10))*.10+bp(nz(d),80,700)*.45)*np.clip(t/1.5,0,1)*np.exp(-np.clip(t-3.2,0,9)*1.1),.3,.5),K['end0']-.3,.42,-.3,.15); put('fx',bp(nz(.9),1400,6000)*np.exp(-T(.9)*5)*.3,K['end0']+3.7,.5,-.1,.3); put('fx',tap(130,.25,1),K['end0']+4.3,.5,0,.3)
for m,g in((G,1),(G+7,.7),(G+12,.6),(G+16,.5)): put('mus',string(m,4.5),D0-3.3+.04*(m-G)/4,.40*g,0,.5)
E=np.zeros(n+SR*6)
for k,s in VT.items(): z,sr=sf.read(f'v/{k}.wav'); z=librosa.resample(z,orig_sr=sr,target_sr=SR); i=int(s*SR); E[i:i+len(z)]+=z
E=sosfilt(butter(2,75,'highpass',fs=SR,output='sos'),E); rv=r.normal(0,1,(int(1.6*SR),2))*np.exp(-np.arange(int(1.6*SR))/SR*4.2)[:,None]; rv/=np.sqrt((rv**2).sum(0))
wet=np.stack([fftconvolve(B['wet'][:,c],rv[:,c])[:len(E)] for c in(0,1)],1)
env=np.convolve(np.abs(E),np.ones(int(.18*SR))/int(.18*SR),'same'); dk=1-.55*np.clip(env/.03,0,1); k_=int(.25*SR); dk=np.convolve(dk,np.ones(k_)/k_,'same')[:,None]
mix=(B['mus']*.85+wet*.30)*dk+B['fx']*(.35+.65*dk)+E[:,None]*1.6; mix=mix[:n]; a=int(1.4*SR); mix[-a:]*=np.linspace(1,0,a)[:,None]**1.5
def rms(x): return 20*np.log10(np.sqrt((x**2).mean())+1e-9)
v=E[:n]!=0; print('voice over rest dB',round(rms(E[:n][env[:n]>.02]*1.6)-rms(((B['mus'][:n]*.85+wet[:n]*.3)*dk[:n]+B['fx'][:n]*(.35+.65*dk[:n]))[env[:n]>.02]),1))
mix=np.tanh(mix*1.1); sf.write('/tmp/mxb.wav',mix,SR); subprocess.run('ffmpeg -v error -y -i /tmp/mxb.wav -af "loudnorm=I=-14:TP=-1.5:LRA=9:print_format=none,alimiter=limit=0.84:level=0" -ar 48000 sound.wav',shell=True,check=True)
print(subprocess.run('ffmpeg -hide_banner -i sound.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2',shell=True,capture_output=True,text=True).stdout)
