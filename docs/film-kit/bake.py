"""Any set of solid blocks (kind,x0,y0,z0,x1,y1,z1) becomes a lit model for film and page. Used with exec: set ALL, LAMPS, W, DENS0, AOS, LPS, AOD, extra first."""
MATS=['earth','fill','road','foot','brick','slab','floor','lime','wood','linen','red','teal','tile','steel','dark','leaf']
print('blocks',len(ALL),{k:sum(a[0]==k for a in ALL) for k in MATS})
# faces -> one mesh with room for a shade map
SZ=4096; FV=[]; DENS=DENS0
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
extra(grab)
PC=[(63,84,110),(196,142,60),(150,62,48),(228,214,190),(74,104,92),(96,78,96)]
for i,c in enumerate(PC): grab(f'p_stand{i}',lambda:person(0,0,0,'stand',0,1.64,c))
for i,c in enumerate(PC[:3]): grab(f'p_sit{i}',lambda:person(0,0,0,'sit',0,1.62,PC[(i+3)%6]))
from PIL import Image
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
sky((1,1,1),1); s.world.light_settings.distance=AOD; s.cycles.samples=AOS; t=time.time(); bpy.ops.object.bake(type='AO'); ao=get()[:,:,0]; print('shade',round(time.time()-t),float(ao.mean()))
for o in [o for o in bpy.data.objects if o.type=='LIGHT']: bpy.data.objects.remove(o)
sky((0,0,0),0); s.cycles.samples=LPS; s.cycles.max_bounces=2; s.cycles.diffuse_bounces=2
for l in LAMPS: lamp(*l[:3],l[3],r=.16)
Image.fromarray(np.dstack([np.clip(ao,0,1)*255,0*ao,0*ao]).astype(np.uint8)).save(W+'light.png'); SZ=2048; img2=bpy.data.images.new('L2',SZ,SZ,float_buffer=True); [setattr(n,'image',img2) for m in O.data.materials for n in m.node_tree.nodes if n.type=='TEX_IMAGE']; img=img2
t=time.time(); s.render.bake.use_pass_direct=True; s.render.bake.use_pass_indirect=True; s.render.bake.use_pass_color=False; bpy.ops.object.bake(type='DIFFUSE'); nt=get(); print('lamps',round(time.time()-t),float(nt.mean()),float(nt.max()))
np.save(W+'ao.npy',ao); np.save(W+'nt.npy',nt)
from PIL import Image
g=nt.mean(2); k=np.clip(np.sqrt(np.clip(g,0,None)/6),0,1)   # one channel is enough: every lamp has the same colour
k=np.repeat(np.repeat(k,2,0),2,1); SZ=4096
im=np.zeros((SZ,SZ,3),np.uint8); im[:,:,0]=np.clip(ao,0,1)*255; im[:,:,1]=k*255; Image.fromarray(im).save(W+'light.png')
print('all',round(time.time()-T0))
