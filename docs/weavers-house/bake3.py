SZ=4096; FV=[]; RNG={}
def nrm(p): a=np.subtract(p[1],p[0]); b=np.subtract(p[3],p[0]); n=np.cross(a,b); return tuple(n/np.linalg.norm(n)),float(np.linalg.norm(a)),float(np.linalg.norm(b))
def faces(a):
    k,x0,y0,z0,x1,y1,z1=a; m=MATS.index(k)
    return [((x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1),(0,0,1),x1-x0,y1-y0,m),((x0,y1,z0),(x1,y1,z0),(x1,y0,z0),(x0,y0,z0),(0,0,-1),x1-x0,y1-y0,m),
     ((x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1),(0,-1,0),x1-x0,z1-z0,m),((x1,y1,z0),(x0,y1,z0),(x0,y1,z1),(x1,y1,z1),(0,1,0),x1-x0,z1-z0,m),
     ((x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1),(1,0,0),y1-y0,z1-z0,m),((x0,y1,z0),(x0,y0,z0),(x0,y0,z1),(x0,y1,z1),(-1,0,0),y1-y0,z1-z0,m)]
for (nm,a0,q0),(_,a1,q1) in zip(RG,RG[1:]):
    s0=len(FV)
    for a in ALL[a0:a1]:
        if a[1]<a[4] and a[2]<a[5] and a[3]<a[6]: FV+=faces(a)
    sb=len(FV)
    for k,p in QU[q0:q1]: n,w,h=nrm(p); FV.append((*[tuple(map(float,c)) for c in p],n,w,h,MATS.index(k)))
    RNG[nm]=[s0*6,(len(FV)-s0)*6,sb*6]
def pack(dens):
    R=[(max(2,int(np.ceil(f[6]*(dens if f[7]!=0 else 3)))),max(2,int(np.ceil(f[5]*(dens if f[7]!=0 else 3)))),i) for i,f in enumerate(FV)]; R.sort(reverse=True); x=y=1; rowh=0; out=[None]*len(FV)
    for h,w,i in R:
        if w>SZ-4: return None
        if x+w+2>SZ: x=1; y+=rowh+2; rowh=0
        if y+h+2>SZ: return None
        out[i]=(x,y,w,h); x+=w+2; rowh=max(rowh,h)
    return out
DENS=40; P=None
while P is None: P=pack(DENS); DENS-=(P is None)
print('faces',len(FV),'texels per metre',DENS,RNG,flush=True)
V=np.array([[*f[j]] for f in FV for j in range(4)],np.float32); N=np.array([f[4] for f in FV for _ in range(4)],np.float32); M=np.array([f[7] for f in FV for _ in range(4)],np.float32)
U=np.array([[(x+u*(w-1)+.5)/SZ,(y+v*(h-1)+.5)/SZ] for (x,y,w,h) in P for u,v in((0,0),(1,0),(1,1),(0,1))],np.float32); I=(np.arange(len(FV))[:,None]*4+np.array([[0,1,2,0,2,3]])).astype(np.uint32)
me=bpy.data.meshes.new('all'); me.from_pydata(V.tolist(),[],(np.arange(len(V)).reshape(-1,4)).tolist()); uv=me.uv_layers.new(name='L'); uv.data.foreach_set('uv',U.ravel())
COL=dict(earth=(140,112,86),fill=(178,160,136),road=(128,122,112),foot=(196,188,174),brick=(170,104,78),slab=(210,202,188),floor=(176,138,104),lime=(240,234,220),wood=(104,66,44),linen=(236,229,214),red=(150,34,40),teal=(47,127,120),tile=(214,220,214),steel=(150,154,154),dark=(70,52,44),leaf=(92,116,66),roof=(176,92,64),gold=(214,160,62),plaster=(232,220,196))
for k in MATS: me.materials.append(mat('m_'+k,COL[k]))
me.polygons.foreach_set('material_index',np.array([f[7] for f in FV],np.int32)); O=bpy.data.objects.new('all',me); bpy.context.collection.objects.link(O)
buf=b''; H=dict(mats=MATS,boxes=[[MATS.index(a[0]),*[round(float(v),4) for v in a[1:]]] for a in ALL],ranges=RNG,boxr={nm:[a0,a1] for (nm,a0,_),(_,a1,_q) in zip(RG,RG[1:])},quads=[[MATS.index(k),p] for k,p in QU],tin=TIN,glass=GLS,parts=[])
def putb(a):
    global buf; o=len(buf); b=a.tobytes(); buf+=b+b'\0'*((4-len(b)%4)%4); return [o,a.size]
H['main']=dict(p=putb(V),n=putb(N),u=putb(U),m=putb(M),i=putb(I.ravel()))
t=open('/home/claude/kit3/bake.py').read(); exec(t[t.index('EX=[]; '):t.index('extra(grab)')])
PC=[(200,96,40),(228,214,190),(74,104,92),(63,84,110)]
for i,c in enumerate(PC): grab(f'p_stand{i}',lambda:person(0,0,0,'stand',0,1.60,c))
for i,c in enumerate(PC): grab(f'p_sit{i}',lambda:person(0,0,0,'sit',0,1.58,c))
grab('tree',lambda:model.tree(0,0,0,1.0,.34))
for o in [o for o in bpy.data.objects if o.name.startswith(('tree','leaf','Ico','Cyl')) and o is not O]: bpy.data.objects.remove(o)
for n,p,nn,c,i in EX: H['parts'].append(dict(name=n,p=putb(p),n=putb(nn),c=putb(c),i=putb(i.ravel())))
W='/home/claude/loomhouse/web/'; open(W+'model.bin','wb').write(buf); json.dump(H,open(W+'model.json','w')); print('model',round(time.time()-T0),len(buf)//1024,'kB',flush=True)
def sheet(p,name):
    m=bpy.data.meshes.new(name); m.from_pydata(p,[],[(0,1,2,3)]); o=bpy.data.objects.new(name,m); m.materials.append(mat(name,(150,154,154))); bpy.context.collection.objects.link(o); return o
B=2048; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.use_denoising=False; img=bpy.data.images.new('L',B,B,float_buffer=True)
for m in O.data.materials: n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=img; m.node_tree.nodes.active=n
def bake(name,samples=96):
    for o in bpy.data.objects: o.select_set(False)
    O.select_set(True); bpy.context.view_layer.objects.active=O; s.cycles.samples=samples; s.cycles.max_bounces=5; s.cycles.diffuse_bounces=5; s.render.bake.margin=2; s.render.bake.use_clear=True; s.render.bake.use_pass_direct=s.render.bake.use_pass_indirect=True; s.render.bake.use_pass_color=False
    t=time.time(); bpy.ops.object.bake(type='DIFFUSE'); a=np.empty(B*B*4,np.float32); img.pixels.foreach_get(a); a=a.reshape(B,B,4)[:,:,:3].mean(2); np.save(W+name+'.npy',a); print(name,round(time.time()-t),float(a.mean()),float(a.max()),flush=True)
for o in [o for o in bpy.data.objects if o.type=='LIGHT']: bpy.data.objects.remove(o)
sky((1,1,1),1); bake('open'); q=sheet(TIN,'tin'); bake('tin'); print('all',round(time.time()-T0),flush=True)
