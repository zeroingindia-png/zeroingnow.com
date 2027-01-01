import json,numpy as np,soundfile as sf,subprocess,librosa,os,re as _r
src=open('/home/claude/hand2/snd2.py').read(); head=src[:src.index('# --- music')]; TL=json.load(open('/home/claude/loomhouse/web/timeline.json')); D0=TL['dur']; K=TL['k']; VT=TL['vo']
exec(head.replace("DUR=81.0+GAP","DUR=%f"%D0).replace("TC=68.55","TC=1e9"))
for _m in _r.findall(r'^def (?:arp|tune)\(.*?(?=^\S)',src,_r.S|_r.M): exec(_m)
os.chdir('/home/claude/loomhouse/film'); G=53; MAJ=[0,2,4,5,7,9,11,12,14,16,17,19]; S=lambda k:G+MAJ[k]
fade=lambda x,a,b:x*np.clip(np.arange(len(x))/SR/a,0,1)*np.clip((len(x)/SR-np.arange(len(x))/SR)/b,0,1)
def loom(t0,t1,v,per=1.0,wet=.2):   # shuttle across, reed in: two sounds a pick
    t=t0; i=0
    while t<t1: p=(-1)**i*.35; put('fx',slide(.20,.8),t,v*.55,p,wet); put('fx',tap(520,.05,1),t+.19,v*.55,-p,wet); put('fx',tap(150,.16,1.2),t+.52,v*.95,0,wet); put('fx',tap(1150,.03,.8),t+.53,v*.3,0,wet); t+=per+r.normal(0,.012); i+=1
def rainy(t0,d,v,wet=.15): t=T(d); x=bp(nz(d),700,6500)*.5+bp(nz(d),180,700)*.35; put('fx',fade(x,.5,.6)*(.8+.2*np.sin(2*np.pi*.4*t)),t0,v,0,wet); [put('fx',tap(r.uniform(900,2600),.03),t0+.3+r.uniform(0,d-.8),v*.5*r.uniform(.3,1),r.uniform(-.8,.8),.3) for _ in range(int(d*9))]
def tinny(d,v): t=T(d); return v*(sum(np.sin(2*np.pi*f*t*(1+.004*np.sin(2*np.pi*6*t)))*a for f,a in((410,.5),(873,.4),(1490,.3),(2310,.22),(3620,.12)))*(.25+.75*np.abs(lp(nz(d),22))*9)*.22+bp(nz(d),1200,7000)*.20)*np.sin(np.pi*np.clip(t/d,0,1))**.7
def birds(t0,d,v): 
    for _ in range(int(d*1.3)): x=t0+r.uniform(0,d-.5); f=r.uniform(2600,3900); q=T(.11); [put('fx',np.sin(2*np.pi*(f+700*np.sin(2*np.pi*9*q))*q)*np.sin(np.pi*q/.11)**2,x+j*.14,v,r.uniform(-.8,.8),.5) for j in range(int(r.integers(2,5)))]
pat=[S(0),S(4),S(7),S(9),S(8),S(4),S(6),S(4)]; soft=[S(0),None,S(4),S(7),None,S(8),S(4),None]
# real hands at a loom
for m,g in((G-12,.75),(G-5,.45),(G,.3)): put('mus',drone(m,45.6),0,g)
loom(.35,9.0,.52,1.04,.15); arp(1.0,9.0,soft,.26); put('mus',string(S(0)-12,4),.2,.34,0,.5)
# the street, then the house is cut open
birds(9.2,7,.018); put('fx',tap(92,.5,1.2),9.15,.5,0,.3); arp(9.3,22.6,pat,.30); tune(9.9,[(4,.45),(5,.45),(7,1.3)],.15); put('fx',slide(1.1,.9),K['sec']-.1,1.0,.1,.2); put('fx',tap(92,.5,1.3),K['sec']+1.0,.8,0,.4)
loom(K['hall']+1.6,K['up']-.1,.30,1.04,.3); tune(18.2,[(7,.6),(5,.3),(4,.9)],.13)
# a hole. in the roof.
arp(K['up']+.2,26.3,soft,.26); put('fx',air(1.6,1),K['up']+.4,.7,0,.3); put('fx',brass(f0(S(4)+12),4,.7),26.95,.24,0,1.2); birds(26.7,2.2,.02)
arp(K['top']+.2,K['beam']-.1,pat,.28); put('fx',slide(1.2,.5),K['top']+.5,.4,-.2,.2); put('fx',slide(.8,.5),K['top']+1.5,.35,.2,.2)
for k in range(5): put('fx',brass(f0([S(4),S(7),S(9),S(11),S(8)][k]+12),2.6,.5),K['top']+3.0+k*.15,.09,r.uniform(-.6,.6),.9)
for k in range(9): put('fx',brass(f0([S(4),S(7),S(9),S(11)][k%4]+12),2.2,.5),K['beam']+.3+k*.13,.065,r.uniform(-.7,.7),.8)
arp(K['beam']+.1,39.5,pat,.30); loom(K['beam']+1.0,39.3,.20,1.04,.35); put('fx',air(2.2,1),K['beam']+2.6,.9,-.3,.2); put('fx',air(2.2,1),K['beam']+3.7,.8,.3,.2); tune(35.4,[(5,.6),(4,.6),(2,1.0)],.13)
rainy(39.45,4.75,.34); arp(39.7,43.9,[S(5)-12,None,S(0),S(4),None,S(2),None,None],.24)
d=2.6; t=T(d); put('fx',fade((bp(nz(d),300,1400)*.5+np.sin(2*np.pi*(260+60*np.sin(2*np.pi*5*t))*t)*.05)*(.6+.4*np.sin(2*np.pi*7*t)),.3,.5),41.5,.35,.2,.3); put('fx',tap(210,.3,1),43.75,.35,.2,.9)
# tin over the court: the music loses its high notes, then almost stops
put('mus',string(S(0)-12,4),K['cover'],.34,0,.5); put('mus',string(S(3)-12,4),46.0,.3,0,.5); put('fx',tinny(2.1,1.0),K['cover']+2.9,.85,.2,.25); put('fx',tap(118,.5,1.4),K['cover']+4.85,.95,0,.5); put('fx',tinny(.5,1.0),K['cover']+4.85,.7,0,.5)
put('mus',drone(G-14,15.0),44.6,.62); put('mus',drone(G-12,9),49.4,.3); put('mus',string(S(1)-12,4.5),K['dim']+.3,.3,0,.6); put('mus',string(G-15,4.5),K['dim']+2.3,.3,0,.6); loom(K['dim']+.2,K['silk']-.3,.13,1.25,.5)
for k in range(5): put('fx',tap(1500-70*k,.05,1.3),K['silk']+1.15+k*.52,.45,(-1)**k*.2,.9); put('fx',tap(420,.07,1),K['silk']+1.2+k*.52,.2,(-1)**k*.2,.7)
put('mus',string(S(0)-12,4.5),K['silk']+.1,.28,0,.6)
# it is given back
put('mus',string(S(0)-12,4.5),K['back']+.1,.34,0,.5); put('fx',tinny(1.9,.9),K['back']+2.9,.75,-.2,.25)
for k in range(10): put('fx',brass(f0([S(4),S(7),S(9),S(11)][k%4]+12),2.6,.5),K['back']+3.7+k*.12,.085,r.uniform(-.7,.7),.9)
for m,g in((G-12,.8),(G-5,.5),(G,.38)): put('mus',drone(m,D0-62.0+1),62.0,g)
birds(62.6,1.6,.018); arp(K['back']+3.9,K['room'],pat,.30); loom(K['ours']+.6,K['ours']+2.7,.18,1.04,.35); rainy(K['ours']+2.9,2.5,.30); put('fx',tap(1250,.06,1.1),K['ours']+1.45,.5,0,.5); loom(K['ours']+5.5,K['room']+1,.20,1.04,.35); put('fx',air(1.8,1),K['ours']+6,.8,.2,.2)
bt=K['room']+.3; 
while bt<K['room']+2.4: put('fx',clay(r.uniform(.5,.9)),bt,.30,r.uniform(-.5,.5),.18); bt+=r.uniform(.07,.2)
put('fx',tap(92,.5,1.3),K['room']+2.45,.8,0,.4); arp(K['room'],K['sari'],pat,.32); tune(K['room']+1.0,[(4,.45),(5,.45),(7,.9),(9,.9)],.16); birds(K['room']+3,2.6,.016)
for x in np.arange(K['ours'],K['sari']-.3,1.2): put('mus',tap(88,.22),x,.18); put('mus',tap(320,.07),x+.6,.06,.2,.2)
# the sari, the sky inside it, the name
put('fx',cloth(1.6,1.1),K['sari']+.1,1.3,-.2,.25); put('fx',cloth(1.1,.8),K['sari']+1.8,1.0,.2,.25); arp(K['sari']+.1,D0-3.6,[S(0),S(4),S(7),S(9),S(8),S(4),S(7),S(11)],.34); put('fx',slide(1.0,.5),K['piece']+.1,.45,0,.3); put('fx',brass(f0(S(4)+12),4,.6),K['piece']+1.9,.2,0,1.1)
tune(K['end0']+2.7,[(4,.45),(5,.45),(7,.9),(9,.6),(7,1.4)],.2)
for m,g in((G,1),(G+7,.7),(G+12,.6),(G+16,.5)): put('mus',string(m,4.5),D0-3.4+.04*(m-G)/4,.42*g,0,.5)
b=open('/home/claude/bus/film/snd.py').read(); exec(b[b.index("E=np.zeros(n+SR*6)"):].replace('/tmp/mxb.wav','/tmp/mxl.wav'))
