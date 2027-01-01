"""Makes the building small enough for a web page: 7.8 MB + 3.6 MB becomes about 1 MB. python3 view/pack.py OUTDIR"""
import json,sys,gzip,numpy as np
from PIL import Image
O=sys.argv[1]; H=json.load(open('model.json')); B=open('model.bin','rb').read(); out=bytearray(); N={}
def add(a):
    while len(out)%4: out.append(0)
    o=len(out); out.extend(a.tobytes()); return [o,int(a.size)]
f=lambda r:np.frombuffer(B,'<f4',r[1],r[0]); i=lambda r:np.frombuffer(B,'<u4',r[1],r[0])
def pos(r):
    p=f(r).reshape(-1,3); lo=p.min(0); s=np.maximum(p.max(0)-lo,1e-6); return add(np.round((p-lo)/s*65535).astype('<u2').T.ravel()),lo.round(5).tolist(),s.round(5).tolist()
nor=lambda r:add(np.round(f(r).reshape(-1,3)*127).astype('i1').T.ravel())
def idx(r):
    a=i(r).astype('i8'); d=np.diff(a,prepend=0); z=((d<<1)^(d>>63)).astype('<u4'); b=z.view('u1').reshape(-1,4).T.ravel(); return add(b)
def part(p,main=False):
    q={}; q['p'],q['lo'],q['s']=pos(p['p']); q['n']=nor(p['n']); q['i']=idx(p['i'])
    if main: q['u']=add(np.round(np.clip(f(p['u']),0,1)*65535).astype('<u2').reshape(-1,2).T.ravel()); q['m']=add(f(p['m']).round().astype('u1'))
    else: q['c']=add(np.round(np.clip(f(p['c']),0,1)*255).astype('u1').reshape(-1,3).T.ravel())
    return q
u=f(H['main']['u']); print('uv',u.min(),u.max())
N['main']=part(H['main'],True); N['parts']=[dict(part(p),name=p['name']) for p in H['parts']]; N['mats']=H['mats']; N['boxes']=[[o[0]]+[round(v,3) for v in o[1:]] for o in H['boxes']]
j=json.dumps(N,separators=(',',':')).encode(); j+=b' '*(-len(j)%4)
g=gzip.compress(len(j).to_bytes(4,'little')+j+bytes(out),9,mtime=0); open(O+'/rb-3d.bin','wb').write(g)
Image.open('light.png').convert('RGB').resize((2048,2048),Image.LANCZOS).save(O+'/rb-3d.webp',quality=82,method=6)
import os; print(len(g),os.path.getsize(O+'/rb-3d.webp'))
