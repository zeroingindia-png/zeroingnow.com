"""A person asleep under a blanket: cloth draped over a body lying on one side, hair on a pillow, a bag by the head."""
import numpy as np,json
def drape(seed,flip=1):
    r=np.random.default_rng(seed); nx,ny=58,92; X=np.linspace(-.40,.40,nx); Y=np.linspace(-.90,.56,ny); x,y=np.meshgrid(X,Y)
    P=np.array([(.02,.60,.135),(.0,.42,.165),(-.04,.10,.15),(-.02,-.10,.165),(.13,-.32,.125),(.19,-.42,.11),(.02,-.60,.085),(-.10,-.76,.075)]); P[:,0]*=flip
    h=np.zeros_like(x)
    for a,b in zip(P[:-1],P[1:]):
        for u in np.linspace(0,1,14): c=a+(b-a)*u; d=np.hypot(x-c[0],y-c[1]); R=c[2]*1.25; h=np.maximum(h,np.where(d<R,np.sqrt(np.clip(1-(d/R)**2,0,1))*c[2]*1.95,0))
    # cloth hangs between high points and the ground
    for _ in range(26): g=(np.roll(h,1,0)+np.roll(h,-1,0)+np.roll(h,1,1)+np.roll(h,-1,1))/4; h=np.maximum(h*.985,g*.97)
    for _ in range(5): h=(h*2+np.roll(h,1,0)+np.roll(h,-1,0)+np.roll(h,1,1)+np.roll(h,-1,1))/6
    f=0
    for k in range(6): an=r.uniform(-.5,.5)+(k%2)*1.1; w=r.uniform(.05,.09); f=f+np.sin((x*np.cos(an)+y*np.sin(an)+.02*np.sin(y*9+k))/w*2+r.uniform(0,6))*r.uniform(.3,1)
    h=h+f*.0032*(1+np.clip(h*9,0,1.6))+.014
    ex=np.minimum(np.minimum(x+.40,.40-x),np.minimum(y+.90,.56-y)); h=h*np.clip(ex/.035,0,1)**.5+.003
    wob=.012*np.sin(y*14+seed)+.008*np.sin(x*17+seed*2); X2=x*(1+.05*np.sin(y*5+seed))+wob*(abs(x)>.3); Y2=y+.012*np.sin(x*13+seed)
    gy,gx=np.gradient(h,Y,X); n=np.dstack([-gx,-gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True); i=np.arange(nx*ny).reshape(ny,nx); q=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[:-1,:-1],i[1:,1:],i[1:,:-1]],-1).reshape(-1,3)
    return np.dstack([X2,Y2,h]).reshape(-1,3).astype(np.float32),n.reshape(-1,3).astype(np.float32),q.astype(np.uint32)
def ball(c,s,k=22):
    u,v=np.meshgrid(np.linspace(0,2*np.pi,k),np.linspace(0,np.pi,k//2+2)); n=np.dstack([np.cos(u)*np.sin(v),np.sin(u)*np.sin(v),np.cos(v)]).reshape(-1,3); p=n*np.array(s)+np.array(c); m=n/np.array(s); m/=np.linalg.norm(m,axis=1,keepdims=True); H=k//2+2; i=np.arange(k*H).reshape(H,k); q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,3); return p.astype(np.float32),m.astype(np.float32),q.astype(np.uint32)
def pillow():
    k=30; X=np.linspace(-1,1,k); x,y=np.meshgrid(X,X); h=.055*(1-np.abs(x)**3.2)**.6*(1-np.abs(y)**3.2)**.6-.030*np.exp(-((x*.9)**2+(y+.1)**2)/.12); px,py=x*.25*(1-.05*y*y),.72+y*.15*(1-.06*x*x); gy,gx=np.gradient(h,X*.15,X*.25); n=np.dstack([-gx,-gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True); i=np.arange(k*k).reshape(k,k); q=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[:-1,:-1],i[1:,1:],i[1:,:-1]],-1).reshape(-1,3); return np.dstack([px,py,h+.004]).reshape(-1,3).astype(np.float32),n.reshape(-1,3).astype(np.float32),q.astype(np.uint32)
def merge(L):
    p=[];n=[];c=[];i=[];b=0
    for (a,m,q),col in L: p.append(a);n.append(m);c.append(np.tile(np.array(col,np.float32),(len(a),1)));i.append(q+b);b+=len(a)
    return np.concatenate(p),np.concatenate(n),np.concatenate(c).astype(np.float32),np.concatenate(i)
if __name__=='__main__':
    W='/home/claude/basera/web/'; H=json.load(open(W+'model.json')); buf=open(W+'model.bin','rb').read(); H['parts']=[p for p in H['parts'] if not p['name'].startswith(('b_','hd_'))]
    def putb(a):
        global buf; o=len(buf); b=a.tobytes(); buf+=b+b'\0'*((4-len(b)%4)%4); return [o,a.size]
    lin=lambda v:[((c/255+.055)/1.055)**2.4 for c in v]
    for j,(s,f) in enumerate(((3,1),(8,-1),(14,1),(21,-1))):
        p,n,q=drape(s,f); c=np.ones_like(p); H['parts'].append(dict(name=f'b_{j}',p=putb(p),n=putb(n),c=putb(c),i=putb(q.ravel())))
        p,n,c,q=merge([(pillow(),lin((226,214,192))),(ball((.02*f,.735,.115),(.088,.108,.085)),lin((38,31,28))),(ball((.045*f,.655,.085),(.045,.05,.045)),lin((134,90,66)))]); H['parts'].append(dict(name=f'hd_{j}',p=putb(p),n=putb(n),c=putb(c),i=putb(q.ravel())))
    open(W+'model.bin','wb').write(buf); json.dump(H,open(W+'model.json','w')); print('blankets in')
