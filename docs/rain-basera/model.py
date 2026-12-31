import sys,os,math,random
from zkit import *; from geo import *
import bmesh
from mathutils import Vector,Matrix
random.seed(4); EXT=14
def mat(n,c,r=.9,e=None,s=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*[((v/255)/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for v in c],1); b.inputs['Roughness'].default_value=r
    if e: b.inputs['Emission Color'].default_value=(*e,1); b.inputs['Emission Strength'].default_value=s
    return m
def bricky():
    m=mat('brick',(170,104,78)); n=m.node_tree; b=n.nodes['Principled BSDF']; g=n.nodes.new('ShaderNodeNewGeometry'); s=n.nodes.new('ShaderNodeSeparateXYZ'); a=n.nodes.new('ShaderNodeMath'); c=n.nodes.new('ShaderNodeCombineXYZ'); t=n.nodes.new('ShaderNodeTexBrick'); L=n.links.new
    L(g.outputs['Position'],s.inputs[0]); L(s.outputs[0],a.inputs[0]); L(s.outputs[1],a.inputs[1]); L(a.outputs[0],c.inputs[0]); L(s.outputs[2],c.inputs[1]); L(c.outputs[0],t.inputs['Vector'])
    t.inputs['Scale'].default_value=1; t.inputs['Brick Width'].default_value=.23; t.inputs['Row Height'].default_value=.12; t.inputs['Mortar Size'].default_value=.006; t.inputs['Mortar Smooth'].default_value=.3; t.inputs['Bias'].default_value=-.1
    f=lambda r:tuple(((v/255+.055)/1.055)**2.4 for v in r)+(1,)
    t.inputs['Color1'].default_value=f((176,108,80)); t.inputs['Color2'].default_value=f((152,88,66)); t.inputs['Mortar'].default_value=f((186,160,136)); L(t.outputs['Color'],b.inputs['Base Color']); return m
class Mesh:
    def __init__(s,name,m): s.v=[];s.f=[];s.n=name;s.m=m
    def box(s,x0,y0,z0,x1,y1,z1):
        if x1-x0<.001 or y1-y0<.001 or z1-z0<.001: return
        i=len(s.v); s.v+=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
        s.f+=[(i,i+3,i+2,i+1),(i+4,i+5,i+6,i+7),(i,i+1,i+5,i+4),(i+1,i+2,i+6,i+5),(i+2,i+3,i+7,i+6),(i+3,i,i+4,i+7)]
    def done(s,bev=0):
        me=bpy.data.meshes.new(s.n); me.from_pydata(s.v,[],s.f); me.materials.append(s.m); o=bpy.data.objects.new(s.n,me); bpy.context.collection.objects.link(o)
        if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2; b.limit_method='ANGLE'
        return o
def build(cut=None,roof=True,upper=True,sun=True):
    """cut: (level height to slice walls at) e.g. {0:1.2} shows the ground plan as a model."""
    M=dict(brick=bricky(),lime=mat('lime',(236,228,212)),slab=mat('slab',(206,198,184)),wood=mat('wood',(120,82,52),.7),linen=mat('linen',(233,226,212)),red=mat('red',(169,44,34)),dark=mat('dark',(74,56,46),.9),floor=mat('floor',(196,176,150),.7),road=mat('road',(118,112,104)),foot=mat('foot',(190,182,168)),leaf=mat('leaf',(92,116,66)),steel=mat('steel',(120,124,124),.35),teal=mat('teal',(47,127,120)),tile=mat('tile',(214,220,214),.4))
    Q={k:Mesh(k,v) for k,v in M.items()}
    zb={0:PL,1:L1}
    for wi,w in enumerate(G+(F if upper else [])):
        l,x0,y0,x1,y1,t,h,ops=w; b=zb[l]; top=h or (FF-SL); c=(cut or {}).get(l,99); top=min(top,c); e_=wi*.0007
        if y0==y1: x0+=e_; x1-=e_
        else: y0+=e_; y1-=e_
        t-=e_; top-=e_; c-=e_
        k='brick' if t>.2 else 'lime'; al=abs(x1-x0)>abs(y1-y0); L=(x1-x0) if al else (y1-y0)
        def seg(a,e,z0,z1,kk=k):
            z1=min(z1,c); 
            if z1<=z0: return
            if c<50 and z1>=c-.002 and kk!='wood':
                q=(x0+a,y0-t/2,b+z1,x0+e,y0+t/2,b+z1+.012) if al else (x0-t/2,y0+a,b+z1,x0+t/2,y0+e,b+z1+.012); Q['dark'].box(*q)
            if al: Q[kk].box(x0+a,y0-t/2,b+z0,x0+e,y0+t/2,b+z1)
            else: Q[kk].box(x0-t/2,y0+a,b+z0,x0+t/2,y0+e,b+z1)
        p=0
        for a,ln,s,hd,kd in sorted(ops):
            seg(p,a,0,top); seg(a,a+ln,0,s); seg(a,a+ln,hd,top); p=a+ln
            if kd=='j':     # brick screen: a brick, a gap
                n=int(ln/.23); 
                for r in range(int((min(hd,c)-s)/.11)):
                    for i in range(n):
                        if (i+r)%2==0: u=a+(i+.5)*ln/n; seg(u-.065,u+.065,s+r*.11,s+r*.11+.1)
                    seg(a,a+ln,s+r*.11+.1,s+r*.11+.112)
            if kd=='w' and c>s: 
                for q in (0,.5,1): u=a+q*ln; seg(max(a,u-.025),min(a+ln,u+.025),s,hd,'wood')
                seg(a,a+ln,s,s+.05,'wood'); seg(a,a+ln,hd-.05,hd,'wood')
        seg(p,L,0,top)
    # ground, plinth, slabs
    Q['floor'].box(0,0,0,18.75,D,PL); Q['floor'].box(18.75,Y[2],0,24,D,PL); Q['road'].box(18.75,0,-.02,24,Y[2],.04)
    E_=EXT; Q['foot'].box(-E_,-2.6,-.4,24+E_,0,.0); Q['road'].box(-E_,-30,-.3,24+E_,-2.55,-.15); Q['foot'].box(-E_,0,-.12,0,D+E_,-.01); Q['foot'].box(24,0,-.12,24+E_,D+E_,-.01); Q['foot'].box(0,D,-.12,24,D+E_,-.01)
    Q['foot'].box(1.2,-1.5,0,4.8,0,.0) 
    # ramp 1:12 to the plinth, along the front
    i=len(Q['foot'].v); Q['foot'].v+=[(2.2,-1.5,0),(5.8,-1.5,0),(5.8,-.02,0),(2.2,-.02,0),(5.8,-1.5,PL),(5.8,-.02,PL)]; Q['foot'].f+=[(i,i+1,i+4),(i+3,i+5,i+2),(i,i+4,i+5,i+3),(i+1,i+2,i+5,i+4),(i,i+3,i+2,i+1)]
    Q['foot'].box(5.8,-1.5,0,7.4,-.02,PL)
    for k in range(2): Q['foot'].box(9.6,-.3*(k+1),0,14.4,-.3*k,PL*(2-k)/3)
    s0,s1=L1-SL,L1
    if upper:
        for a in ((0,0,24,2.4),(0,2.4,5.25,Y[2]),(9,2.4,15,Y[2]),(18.75,2.4,24,Y[2]),(5.25,2.4,6.45,3.84),(17.55,2.4,18.75,3.84),(0,Y[2],9,D),(15,Y[2],24,D)): Q['slab'].box(a[0],a[1],s0,a[2],a[3],s1-.02); Q['floor'].box(a[0],a[1],s1-.02,a[2],a[3],s1)
        Q['slab'].box(9,13.65,s0,15,D,s1)
    # front piers and the upper gallery rail in brick screen
    for x,y in COLS:
        if x<18.8 or upper: Q['brick'].box(x-.17,.03,0 if x>18.8 else PL,x+.17,.37,min(PL+(cut or {}).get(0,99),L1-SL))
        if upper: Q['brick'].box(x-.17,.03,L1,x+.17,.37,min(L1+(cut or {}).get(1,99),RF-SL))
    if upper:
        n=int(24/.24)
        for r in range(8):
            for i in range(n):
                if (i+r)%2==0: Q['brick'].box(i*.24+.02,.1,L1+.02+r*.115,i*.24+.17,.215,L1+.12+r*.115)
            Q['brick'].box(0,.1,L1+.12+r*.115,24,.215,L1+.135+r*.115)
        Q['wood'].box(0,.07,L1+.945,24,.25,L1+1.0)
    if roof:
        for a in ((0,0,24,Y[2]),(0,Y[2],9,D),(15,Y[2],24,D)): Q['lime'].box(a[0]-.35*(a[0]==0),a[1]-.35*(a[1]==0),RF-SL,a[2]+.35*(a[2]==24),a[3],RF)
        for a in ((0,0,24,.115),(0,D-.115,9,D),(15,D-.115,24,D),(.001,.002,.114,D-.002),(24-.114,.001,23.999,D-.001),(9-.115,Y[2],9,D),(15,Y[2],15.115,D),(9,Y[2]-.115,15,Y[2])): Q['brick'].box(a[0],a[1],RF,a[2],a[3],RF+1.05)
    # bench along the street verandah and in the court
    Q['slab'].box(.5,.42,PL,6.2,.85,PL+.43); Q['slab'].box(14.6,.42,PL,18.4,.85,PL+.43)
    for x in (9.5,13.7): Q['slab'].box(x,8.5,PL,x+.5,12.8,PL+.43)
    # lockers: the hall's two side walls
    if not cut or cut.get(0,9)>.9:
        for sd,x in ((1,9.13),(-1,14.42)):
            for c_ in range(5):
                for r in range(3):
                    y=3.86+c_*.43; Q['teal' if (c_+r)%5 else 'red'].box(x+.01,y+.01,PL+.1+r*.55,x+.44,y+.42,PL+.63+r*.55)
    Q['wood'].box(11,3.6,PL,13,4.2,PL+.76); Q['wood'].box(1.4,4.2,PL+.7,3.0,4.95,PL+.76); [Q['wood'].box(a,b,PL,a+.42,b+.42,PL+.44) for a,b in((1.6,3.5),(2.3,3.5),(2.0,5.15))]; [Q['wood'].box(1.45+i*1.4,4.25,PL,1.52+i*1.4,4.9,PL+.7) for i in(0,1)]; [Q['linen'].box(23.2,6.4+i*.85,PL+.0,23.85,7.1+i*.85,PL+.85) for i in range(3)]; [Q['linen'].box(19.1+i*.9,9.2,PL,19.8+i*.9,9.8,PL+.5+.22*(i%2)) for i in range(3)]
    # beds
    for l,x,y,a,b in B+FAM:
        if l==1 and not upper: continue
        z=zb[l]+.16; Q['wood'].box(x,y,z+.18,x+a,y+b,z+.36); Q['teal'].box(x+.1,y+.08,zb[l]+.02,x+a-.1,y+b-.08,z+.17); 
        for u in (x+.03,x+a-.09):
            for v in (y+.03,y+b-.09): Q['wood'].box(u,v,zb[l],u+.06,v+.06,z+.18)
        Q['linen'].box(x+.03,y+.03,z+.36,x+a-.03,y+b-.03,z+.47)
        lx=a>b; 
        if lx: Q['red'].box(x+a*.42,y+.02,z+.465,x+a-.02,y+b-.02,z+.50); Q['lime'].box(x+.08,y+b*.2,z+.47,x+.40,y+b*.8,z+.56)
        else: Q['red'].box(x+.02,y+.02,z+.465,x+a-.02,y+b*.58,z+.50); Q['lime'].box(x+a*.2,y+b-.40,z+.47,x+a*.8,y+b-.08,z+.56)
    # wash rooms
    for l,x0,y0,x1,y1,k in WASH:
        if l==1 and not upper: continue
        z=zb[l]; h=min(2.05,(cut or {}).get(l,9)); Q['tile'].box(x0+.03,y0+.03,z,x1-.03,y1-.12,z+.02)
        Q['lime'].box(x0-.029,y0,z,x0+.029,y1-.12,z+h-.001*(x0%1)); Q['lime'].box(x1+.0301,y0+.01,z,x1+.031,y1-.12,z+h-.05)
        cx=(x0+x1)/2
        if k!='bath': Q['tile'].box(cx-.19,15.3,z,cx+.19,15.9,z+.4)
        if k!='acc': Q['lime'].box(x0+.03,y0-.028,z,x0+.17,y0+.028,z+h-.003); Q['lime'].box(x1-.17,y0-.027,z,x1-.032,y0+.027,z+h-.004)
    # kitchen counter, tables in the eating hall
    Q['slab'].box(9.3,15.2,PL,14.7,15.85,PL+.86); Q['wood'].box(16.3,7.0,PL+.70,17.2,12.8,PL+.75)
    for y in (7.1,9.8,12.6): Q['wood'].box(16.7,y,PL,16.8,y+.1,PL+.70)
    for x in (15.75,17.4): Q['wood'].box(x,7.0,PL+.40,x+.3,12.8,PL+.44); [Q['wood'].box(x+.05,y,PL,x+.25,y+.08,PL+.40) for y in (7.1,9.8,12.6)]
    for x,mir in ((5.25,1),(15,0)):
        r=FF/18; w=1.05; S=3.75-.22; b0=Y[1]+.12
        for lv in ((0,1) if (upper and roof) else (0,)):
            f=[];n=0
            for i in range(6): n+=1; f.append((0,1.32+i*.235-.32+.0,w,1.32+(i+1)*.235-.32,n))
            f.append((0,S-w-.07,w,S,n))
            for i in range(6): n+=1; f.append((w+i*.238,S-w,w+(i+1)*.238,S,n))
            f.append((S-w,S-w-.0,S,S,n))
            for i in range(5): n+=1; f.append((S-w,S-w-(i+1)*.235,S,S-w-i*.235,n))
            mx=(cut or {}).get(lv,99)
            for u0,v0,u1,v1,k in f:
                if mir: u0,u1=S-u1,S-u0
                zt=k*r; lo=max(0,zt-.32)
                if lo<mx: Q['slab'].box(x+.1+u0,b0+v0,zb[lv]+lo,x+.1+u1,b0+v1,zb[lv]+min(zt,mx))
    O=[q.done(.006 if k in('wood','linen','red') else 0) for k,q in Q.items() if q.v]
    tree(12,9.9,PL); 
    for i in range(3): cart(19.55+i*1.3,3.6,0); 
    cart(20.2,.9,180)
    return M
def tree(x,y,z,h=5.6,r=2.1):
    tm=mat('trunk',(96,76,58)); lm=mat('leaves',(104,126,74),.95)
    bpy.ops.mesh.primitive_cone_add(vertices=10,radius1=.17,radius2=.07,depth=h*.62,location=(x,y,z+h*.31)); bpy.context.object.data.materials.append(tm)
    bpy.ops.mesh.primitive_plane_add(size=.16); lf=bpy.context.object; lf.scale=(1,.45,1); lf.data.materials.append(lm); lf.location=(0,0,-50)
    me=lf.data; pts=[]
    for i in range(3600):
        u,v,w=random.gauss(0,1),random.gauss(0,1),random.gauss(0,1); n=math.sqrt(u*u+v*v+w*w) or 1; k=random.random()**.45*(1+.18*math.sin(5*math.atan2(v,u)))
        o=bpy.data.objects.new('l',me); o.location=(x+u/n*r*k,y+v/n*r*k,z+h*.74+w/n*r*.72*k); o.rotation_euler=[random.random()*6.3 for _ in range(3)]; o.scale=(1.1,.5,1); bpy.context.collection.objects.link(o)
def cart(x,y,turn):
    """A cycle rickshaw, plain."""
    st=mat('st',(70,74,74),.4); rd=mat('rd',(169,44,34)); wd=mat('wd',(132,92,58)); g=[]
    def cyl(p,q,r,m):
        p,q=Vector(p),Vector(q); d=q-p; bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=r,depth=d.length,location=(p+q)/2,rotation=d.to_track_quat('Z','Y').to_euler()); o=bpy.context.object; o.data.materials.append(m); g.append(o)
    def tor(c,R,m): bpy.ops.mesh.primitive_torus_add(location=c,rotation=(0,math.pi/2,0),major_radius=R,minor_radius=.02,major_segments=28,minor_segments=6); o=bpy.context.object; o.data.materials.append(m); g.append(o); [cyl(c,(c[0],c[1]+math.cos(a)*R,c[2]+math.sin(a)*R),.004,m) for a in [i*math.pi/5 for i in range(10)]]
    tor((0,-.95,.33),.32,st); tor((-.42,.45,.33),.32,st); tor((.42,.45,.33),.32,st); cyl((-.45,.45,.33),(.45,.45,.33),.018,st)
    cyl((0,-.95,.33),(0,-.72,.98),.02,st); cyl((-.24,-.62,1.0),(.24,-.62,1.0),.014,st); cyl((0,-.76,.85),(0,-.1,.45),.02,st); cyl((0,-.2,.45),(0,-.28,.9),.018,st); cyl((0,-.1,.45),(0,.45,.40),.02,st)
    def bx(a,m): q=Mesh('b',m); q.box(*a); g.append(q.done(.01))
    bx((-.36,.1,.45,.36,.75,.5),wd); bx((-.36,.42,.5,.36,.78,.74),rd); bx((-.36,.72,.74,.36,.80,1.12),rd); bx((-.1,-.36,.9,.1,-.16,.95),rd)
    e=bpy.data.objects.new('cart',None); bpy.context.collection.objects.link(e)
    for o in g: o.parent=e
    e.location=(x,y,.05); e.rotation_euler[2]=math.radians(turn)
def sun(az=-40,alt=42,p=3.2,col=(1,.93,.82),ang=2):
    l=bpy.data.lights.new('sun','SUN'); l.energy=p; l.color=col; l.angle=math.radians(ang); o=bpy.data.objects.new('sun',l); bpy.context.collection.objects.link(o); o.rotation_euler=(math.radians(90-alt),0,math.radians(az))
def sky(c,s): 
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(*c,1); b.inputs[1].default_value=s
def ortho(out,eye,look,scale,w=1600,h=1100,samples=32):
    s=bpy.context.scene; c=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); s.collection.objects.link(c); s.camera=c; c.data.type='ORTHO'; c.data.ortho_scale=scale; c.location=eye; c.rotation_euler=(Vector(look)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    s.render.resolution_x,s.render.resolution_y=w,h; s.cycles.samples=samples; s.render.filepath=out; s.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)

def person(x,y,z,pose='stand',turn=0,h=1.64,c=(222,206,182),n=[0]):
    """A smooth, plain figure, for size only: one soft body, no joints."""
    n[0]+=1; b=bpy.data.metaballs.new(f'P{n[0]}x'); b.resolution=.035; b.render_resolution=.028; b.threshold=.35; o=bpy.data.objects.new(f'P{n[0]}x',b); bpy.context.collection.objects.link(o)
    def ln(p,q,r0,r1,k=12):
        for t in range(k+1):
            u=t/k; e=b.elements.new(); e.co=[p[a]+(q[a]-p[a])*u for a in range(3)]; e.radius=(r0+(r1-r0)*u)*1.72
    if pose=='stand':
        s_=random.choice((-1,1))
        for s in (-1,1): ln((s*.07,.05*s*s_,.05),(s*.075,0,.82),.05,.082); ln((s*.185,0,1.31),(s*.215,-.02*s*s_,.80),.05,.036)
        ln((0,.02,.84),(0,0,1.30),.125,.13); ln((-.12,0,1.33),(.12,0,1.33),.075,.075,6); ln((0,0,1.38),(0,0,1.44),.05,.05,3); ln((0,0,1.51),(0,0,1.56),.088,.08,3)
    else:
        for s in (-1,1): ln((s*.09,-.42,.05),(s*.09,-.40,.46),.045,.06); ln((s*.09,-.40,.50),(s*.09,0,.52),.07,.09); ln((s*.18,0,.92),(s*.13,-.24,.60),.05,.038)
        ln((0,0,.52),(0,.02,.90),.13,.13); ln((-.12,.02,.95),(.12,.02,.95),.07,.07,6); ln((0,.02,.98),(0,0,1.05),.05,.05,3); ln((0,-.01,1.12),(0,-.01,1.17),.088,.08,3)
    k=h/1.64; bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.convert(target='MESH'); q=bpy.context.object; q.data.materials.clear(); q.data.materials.append(mat('p',c,.9)); bpy.ops.object.shade_smooth(); q.location=(x,y,z); q.rotation_euler[2]=math.radians(turn); q.scale=(k,k,k); q.select_set(False)
def lamp(x,y,z,w=60,c=(1,.72,.42),r=.12):
    l=bpy.data.lights.new('l','POINT'); l.energy=w; l.color=c; l.shadow_soft_size=r; o=bpy.data.objects.new('l',l); o.location=(x,y,z); bpy.context.collection.objects.link(o)
def sign(png,x,y,z,w,glow=0):
    im=bpy.data.images.load(png); h=w*im.size[1]/im.size[0]; bpy.ops.mesh.primitive_plane_add(size=1,location=(x,y,z),rotation=(math.pi/2,0,0)); o=bpy.context.object; o.scale=(w,h,1); m=bpy.data.materials.new('sg'); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; t=n.nodes.new('ShaderNodeTexImage'); t.image=im; n.links.new(t.outputs[1],b.inputs['Alpha']); b.inputs['Base Color'].default_value=(.86,.80,.68,1)
    if glow: b.inputs['Emission Color'].default_value=(1,.86,.62,1); b.inputs['Emission Strength'].default_value=glow
    o.data.materials.append(m)
