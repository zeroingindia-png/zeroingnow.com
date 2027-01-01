"""The building as solid blocks, with what was missing: footings, earth, floor layers, lintels. Bakes soft shade and lamplight, writes one file for the film."""
import sys,json,time,struct; sys.path[:0]=['/home/claude/basera']; import model; from model import *; import numpy as np
T0=time.time(); new(); s=bpy.context.scene
LOG=[]; ob=Mesh.box
def box(self,*a):
    if a[3]-a[0]>.001 and a[4]-a[1]>.001 and a[5]-a[2]>.001: LOG.append((self.n,*a))
    ob(self,*a)
Mesh.box=box; 
_t,_c=model.tree,model.cart; model.tree=lambda *a,**k:None; model.cart=lambda *a,**k:None; build(); model.tree,model.cart=_t,_c
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
B_=[b for b in LOG if b[0] not in('road','foot') and not (b[0]=='floor' and b[3]==0 and b[6]==PL) and b[0]!='b']
# the site is a block you could pick up: road, kerb, footpath, earth, and the building's floor in layers
X0,X1,Y0,Y1=-4.5,28.5,-6.2,18.6; A=[]
add=lambda k,*a:A.append((k,*a))
add('earth',X0,Y0,-1.9,X1,Y1,-.16); add('road',X0,Y0,-.16,X1,-2.6,-.12); add('foot',X0,-2.6,-.16,X1,0,0)
add('foot',X0,0,-.16,0,Y1,-.01); add('foot',24,0,-.16,X1,Y1,-.01); add('foot',0,D,-.16,24,Y1,-.01)
for a in ((0,0,18.75,D),(18.75,Y[2],24,D)):
    add('fill',a[0],a[1],-.16,a[2],a[3],PL-.16); add('slab',a[0],a[1],PL-.16,a[2],a[3],PL-.045); add('floor',a[0],a[1],PL-.045,a[2],a[3],PL)
add('road',18.75,0,-.16,24,Y[2],.04)
add('foot',5.8,-1.5,0,7.4,-.02,PL)
for k in range(2): add('foot',9.6,-.3*(k+1),0,14.4,-.3*k,PL*(2-k)/3)
def foot(x0,y0,x1,y1,t):
    al=y0==y1; S=((.34,PL-.16,-.18),(.46,-.18,-.50),(.58,-.50,-.82)) if t>.2 else ((.23,PL-.16,-.28),)
    for w,zt,zb in S: A.append(('brick',x0-(0 if al else w/2),y0-(w/2 if al else 0),zb,x1+(0 if al else w/2),y1+(w/2 if al else 0),zt))
    w,zt,zb=(.80,-.82,-.97) if t>.2 else (.46,-.28,-.38); A.append(('slab',x0-(0 if al else w/2),y0-(w/2 if al else 0),zb,x1+(0 if al else w/2),y1+(w/2 if al else 0),zt))
for w in G: foot(*w[1:6])
for x,_y in COLS:
    for h,zt,zb in((.24,PL-.16,-.18),(.32,-.18,-.50),(.40,-.50,-.82)): A.append(('brick',x-h,.2-h,zb,x+h,.2+h,zt))
    A.append(('slab',x-.5,-.3,-.97,x+.5,.7,-.82))
# lintels, sills and roof layers
for w in G+F:
    l,x0,y0,x1,y1,t,h,ops=w; b=PL if l==0 else L1; al=y0==y1; top=h or (FF-SL)
    for a,ln,sl,hd,kd in ops:
        if hd<top-.05 and top>2.2:
            q=(a-.12,a+ln+.12); u=t/2+.004; A.append(('slab',x0+q[0],y0-u,b+hd,x0+q[1],y0+u,b+hd+.13) if al else ('slab',x0-u,y0+q[0],b+hd,x0+u,y0+q[1],b+hd+.13))
        if kd=='w' and sl<1.3:
            u=t/2+.03; A.append(('slab',x0+a-.04,y0-u,b+sl-.05,x0+a+ln+.04,y0+u,b+sl+.012) if al else ('slab',x0-u,y0+a-.04,b+sl-.05,x0+u,y0+a+ln+.04,b+sl+.012))
R2=[]
for b in B_:
    if b[0]=='lime' and abs(b[6]-RF)<1e-6 and b[3]>6: 
        R2+=[('slab',*b[1:4],*b[4:6],RF-.02) ,('lime',b[1],b[2],RF-.02,b[4],b[5],RF+.05)]
    else: R2.append(b)
ALL=R2+A
for x0,y0,x1,y1 in ((-.02,-.02,24.02,.135),(-.02,D-.135,9.02,D+.02),(14.98,D-.135,24.02,D+.02),(-.02,0,.135,D),(23.865,0,24.02,D),(8.865,Y[2],9.02,D),(14.98,Y[2],15.135,D),(9,Y[2]-.135,15,Y[2]+.02)): ALL.append(('slab',x0,y0,RF+1.05,x1,y1,RF+1.11))
MATS=['earth','fill','road','foot','brick','slab','floor','lime','wood','linen','red','teal','tile','steel','dark','leaf']
print('blocks',len(ALL),{k:sum(a[0]==k for a in ALL) for k in MATS})
# faces -> one mesh with room for a shade map
SZ=4096; FV=[]; DENS=26
def faces(a):
    k,x0,y0,z0,x1,y1,z1=a; m=MATS.index(k)
    return [((x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1),(0,0,1),x1-x0,y1-y0,m),((x0,y1,z0),(x1,y1,z0),(x1,y0,z0),(x0,y0,z0),(0,0,-1),x1-x0,y1-y0,m),
     ((x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1),(0,-1,0),x1-x0,z1-z0,m),((x1,y1,z0),(x0,y1,z0),(x0,y1,z1),(x1,y1,z1),(0,1,0),x1-x0,z1-z0,m),
     ((x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1),(1,0,0),y1-y0,z1-z0,m),((x0,y1,z0),(x0,y0,z0),(x0,y0,z1),(x0,y1,z1),(-1,0,0),y1-y0,z1-z0,m)]
for a in ALL:
    for f in faces(a):
        if a[0]=='earth' and f[4]==(0,0,1): continue
        FV.append(f)
# pack
def pack(dens):
    R=[]
    for i,f in enumerate(FV):
        d=dens if f[7]!=0 else 4
        R.append((max(2,int(np.ceil(f[6]*d))),max(2,int(np.ceil(f[5]*d))),i))
    R.sort(reverse=True); x=y=1; rowh=0; out=[None]*len(FV)
    for h,w,i in R:
        if w>SZ-4: return None
        if x+w+2>SZ: x=1; y+=rowh+2; rowh=0
        if y+h+2>SZ: return None
        out[i]=(x,y,w,h); x+=w+2; rowh=max(rowh,h)
    return out
P=None
while P is None: P=pack(DENS); DENS-=(P is None)
print('faces',len(FV),'texels per metre',DENS)
V=np.array([[*f[j]] for f in FV for j in range(4)],np.float32); N=np.array([f[4] for f in FV for _ in range(4)],np.float32); M=np.array([f[7] for f in FV for _ in range(4)],np.float32)
U=np.array([[(x+u*(w-1)+.5)/SZ,(y+v*(h-1)+.5)/SZ] for (x,y,w,h) in P for u,v in((0,0),(1,0),(1,1),(0,1))],np.float32)
I=(np.arange(len(FV))[:,None]*4+np.array([[0,1,2,0,2,3]])).astype(np.uint32)
me=bpy.data.meshes.new('all'); me.from_pydata(V.tolist(),[],(np.arange(len(V)).reshape(-1,4)).tolist()); uv=me.uv_layers.new(name='L'); uv.data.foreach_set('uv',U.ravel())
COL=dict(earth=(140,112,86),fill=(168,150,126),road=(118,112,104),foot=(190,182,168),brick=(164,98,73),slab=(206,198,184),floor=(196,176,150),lime=(236,228,212),wood=(120,82,52),linen=(233,226,212),red=(169,44,34),teal=(47,127,120),tile=(214,220,214),steel=(120,124,124),dark=(74,56,46),leaf=(92,116,66))
for k in MATS: me.materials.append(mat('m_'+k,COL[k]))
me.polygons.foreach_set('material_index',np.array([f[7] for f in FV],np.int32)); O=bpy.data.objects.new('all',me); bpy.context.collection.objects.link(O)
# loose things: tree, carts, people
EX=[]; 
def grab(name,fn,join=True):
    a=set(bpy.data.objects); fn(); bpy.context.view_layer.update(); n=[o for o in bpy.data.objects if o not in a]; dg=bpy.context.evaluated_depsgraph_get(); vs=[];ns=[];cs=[];ix=[]; base=0
    for o in n:
        if o.type!='MESH' or o.location.z<-40: continue
        ev=o.evaluated_get(dg); m=ev.to_mesh(); m.calc_loop_triangles(); mw=np.array(o.matrix_world); nv=len(m.vertices); co=np.empty(nv*3,np.float32); m.vertices.foreach_get('co',co); co=co.reshape(-1,3)@mw[:3,:3].T+mw[:3,3]; t=np.empty(len(m.loop_triangles)*3,np.int32); m.loop_triangles.foreach_get('vertices',t)
        c=(.5,.5,.5); mt=o.data.materials[0] if o.data.materials else None
        if mt: c=tuple(mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value)[:3]
        t=t.reshape(-1,3); fl=name.startswith('tree')
        sm=(not fl) and name.startswith(('p_','s_'))
        if sm: no=np.empty(nv*3,np.float32); m.vertices.foreach_get('normal',no); no=no.reshape(-1,3)@np.linalg.inv(mw[:3,:3]); no/=np.linalg.norm(no,axis=1,keepdims=True)+1e-9; vs.append(co);ns.append(no);ix.append(t+base);cs.append(np.tile(c,(nv,1)));base+=nv
        else:
            q=co[t.ravel()]; e1=q[1::3]-q[::3];e2=q[2::3]-q[::3]; no=np.cross(e1,e2); no/=np.linalg.norm(no,axis=1,keepdims=True)+1e-9; vs.append(q);ns.append(np.repeat(no,3,0));ix.append(np.arange(len(q)).reshape(-1,3)+base);cs.append(np.tile(c,(len(q),1)));base+=len(q)
    for o in n:
        if name.startswith('tree'): continue
        bpy.data.objects.remove(o)
    EX.append((name,np.concatenate(vs).astype(np.float32),np.concatenate(ns).astype(np.float32),np.concatenate(cs).astype(np.float32),np.concatenate(ix).astype(np.uint32))); print(name,len(EX[-1][1]))
grab('tree',lambda:tree(12.2,10.1,PL)); grab('cart',lambda:cart(0,0,0))
def asleep(c,hair=(44,36,32)):
    """Lying on one side, knees bent, a blanket up to the shoulder, face turned away."""
    b=bpy.data.metaballs.new('Z'); b.resolution=.04; b.render_resolution=.035; b.threshold=.35; o=bpy.data.objects.new('Z',b); bpy.context.collection.objects.link(o)
    def ln(p,q,r0,r1,k=12):
        for t in range(k+1): u=t/k; e=b.elements.new(); e.co=[p[a]+(q[a]-p[a])*u for a in range(3)]; e.radius=(r0+(r1-r0)*u)*1.72
    ln((.02,.52,.16),(-.03,.02,.15),.155,.15); ln((-.03,.02,.14),(.20,-.34,.13),.14,.10); ln((.20,-.34,.12),(-.10,-.70,.09),.10,.07); ln((-.14,.5,.06),(.16,.5,.06),.07,.07)
    bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.convert(target='MESH'); q=bpy.context.object; q.data.materials.clear(); q.data.materials.append(mat('bl',c)); q.select_set(False)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18,ring_count=12,radius=.105,location=(.03,.80,.14)); h=bpy.context.object; h.scale=(.92,1.08,1); h.data.materials.append(mat('hr',hair)); bpy.ops.object.shade_smooth()
for n_,c in(('red',(169,44,34)),('grey',(150,142,130))): grab('s_'+n_,lambda:asleep(c))
PC=[(63,84,110),(196,142,60),(150,62,48),(228,214,190),(74,104,92),(96,78,96)]
for i,c in enumerate(PC): grab(f'p_stand{i}',lambda:person(0,0,0,'stand',0,1.64,c))
for i,c in enumerate(PC[:3]): grab(f'p_sit{i}',lambda:person(0,0,0,'sit',0,1.62,PC[(i+3)%6]))
W='/home/claude/basera/web/'; from PIL import Image
LAMPS=[(x,1.2,PL+2.75,30) for x in (2,5.6,9.4,13,16.8)]+[(x,1.2,L1+2.75,18) for x in (1.9,7.2,12,16.8,22)]+[(12,4.2,PL+2.7,55),(12,14.8,PL+2.6,35),(21.4,3,2.8,38),(2.6,4.2,PL+2.5,26),(7,4,PL+2.5,18),(16.9,4,PL+2.5,18),(16.9,9.9,PL+2.6,40),(7.1,9.9,PL+2.5,28),(2.6,8,PL+2.5,20),(2.6,11.8,PL+2.5,18),(21.4,8,PL+2.5,20),(21.4,11.8,PL+2.5,18),(4.5,14.8,PL+2.5,22),(19.5,14.8,PL+2.5,22)]+[(1.9,y,L1+2.5,20) for y in(4.3,8,11.8)]+[(7.1,y,L1+2.6,20) for y in(8,11.8)]+[(4.5,8,L1+2.6,14),(19.5,8,L1+2.6,14),(12,4.2,L1+2.5,16),(4.5,14.8,L1+2.5,18),(19.5,14.8,L1+2.5,18)]+[(x,y,L1+2.6,20) for x in(16.9,22.1) for y in(8,11.8)]+[(22.1,4.3,L1+2.6,20)]
buf=b''; H=dict(mats=MATS,boxes=[[MATS.index(a[0]),*[round(float(v),4) for v in a[1:]]] for a in ALL],lamps=LAMPS,parts=[])
def putb(a):
    global buf; o=len(buf); b=a.tobytes(); buf+=b+b'\0'*((4-len(b)%4)%4); return [o,a.size]
H['main']=dict(p=putb(V),n=putb(N),u=putb(U),m=putb(M),i=putb(I.ravel()))
for n,p,nn,c,i in EX: H['parts'].append(dict(name=n,p=putb(p),n=putb(nn),c=putb(c),i=putb(i.ravel())))
open(W+'model.bin','wb').write(buf); json.dump(H,open(W+'model.json','w')); print('all',round(time.time()-T0),'s',len(buf)//1024,'kB')
# bake
s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.use_denoising=False; img=bpy.data.images.new('L',SZ,SZ,float_buffer=True)
for m in O.data.materials:
    n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=img; m.node_tree.nodes.active=n
for o in bpy.data.objects: o.select_set(False)
O.select_set(True); bpy.context.view_layer.objects.active=O; s.render.bake.margin=2; s.render.bake.use_clear=True
def get(): a=np.empty(SZ*SZ*4,np.float32); img.pixels.foreach_get(a); return a.reshape(SZ,SZ,4)[:,:,:3].copy()
import bpy.types
sky((1,1,1),1); s.world.light_settings.distance=1.6; s.cycles.samples=24; t=time.time(); bpy.ops.object.bake(type='AO'); ao=get()[:,:,0]; print('shade',round(time.time()-t),float(ao.mean()))
for o in [o for o in bpy.data.objects if o.type=='LIGHT']: bpy.data.objects.remove(o)
sky((0,0,0),0); s.cycles.samples=28; s.cycles.max_bounces=2; s.cycles.diffuse_bounces=2
for l in LAMPS: lamp(*l[:3],l[3],r=.16)
Image.fromarray(np.dstack([np.clip(ao,0,1)*255,0*ao,0*ao]).astype(np.uint8)).save(W+'light.png'); SZ=2048; img2=bpy.data.images.new('L2',SZ,SZ,float_buffer=True); [setattr(n,'image',img2) for m in O.data.materials for n in m.node_tree.nodes if n.type=='TEX_IMAGE']; img=img2
t=time.time(); s.render.bake.use_pass_direct=True; s.render.bake.use_pass_indirect=True; s.render.bake.use_pass_color=False; bpy.ops.object.bake(type='DIFFUSE'); nt=get(); print('lamps',round(time.time()-t),float(nt.mean()),float(nt.max()))
np.save('/tmp/ao.npy',ao); np.save('/tmp/nt.npy',nt)
from PIL import Image
g=nt.mean(2); k=np.clip(np.sqrt(np.clip(g,0,None)/6),0,1)   # one channel is enough: every lamp has the same colour
k=np.repeat(np.repeat(k,2,0),2,1); SZ=4096
im=np.zeros((SZ,SZ,3),np.uint8); im[:,:,0]=np.clip(ao,0,1)*255; im[:,:,1]=k*255; Image.fromarray(im).save(W+'light.png')
print('all',round(time.time()-T0))
