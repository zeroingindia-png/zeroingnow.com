"""A weaver's house, drawn from Vijayalaxmi and Arathy 2022 (Kanchipuram): yard 2 m, raised verandah, court 1.5 x 3.5 m with a tulsi stand, loom hall facing it, kitchen behind, 73 sq m, loom room 4 m high.
House 0 is that house. House 1, 40 m along, is the same house with the court given back. Light is baked three ways: open court, tin over the court, ours."""
import sys,json,time; sys.path[:0]=['/home/claude/basera','/home/claude/kit3']; import model; from model import *; import numpy as np
T0=time.time(); new(); s=bpy.context.scene; ALL=[]; QU=[]; SL=[]
W_,D_=5.4,13.5; FL=.45; CX0,CX1,CY0,CY1=.95,4.45,2.6,4.1; MATS=['earth','fill','road','foot','brick','slab','floor','lime','wood','linen','red','teal','tile','steel','dark','leaf','roof','gold','plaster']
def house(ox,new_,full=True):
    A=lambda k,x0,y0,z0,x1,y1,z1:ALL.append((k,round(x0+ox,4),round(y0,4),round(z0,4),round(x1+ox,4),round(y1,4),round(z1,4)))
    def quad(k,p,t=.09):   # a sloping slab: four corners of the top, and its thickness
        p=[(a+ox,b,c) for a,b,c in p]; q=[(a,b,c-t) for a,b,c in p]; QU.append((k,p)); QU.append(('wood',q[::-1]))
        for i in range(4): j=(i+1)%4; QU.append((k,[q[i],q[j],p[j],p[i]]))
    w=.23
    # ground in pieces, so the court, the loom pit and the well are real holes
    PX0,PX1,PY0,PY1=2.25,3.15,6.15,6.85
    def ground(x0,x1,y0,y1): A('fill',x0,y0,-.30,x1,y1,FL-.14); A('floor',x0,y0,FL-.14,x1,y1,FL)
    ground(0,W_,1.5,CY0); ground(0,CX0,CY0,CY1); ground(CX1,W_,CY0,CY1); ground(0,W_,CY1,PY0); ground(0,PX0,PY0,PY1); ground(PX1,W_,PY0,PY1); ground(0,W_,PY1,D_); ground(0,W_,0,1.5)
    A('foot',CX0,CY0,-.30,CX1,CY1,.12); A('floor',PX0,PY0,-.30,PX1,PY1,-.16)
    A('foot',2.2,-.35,0,3.2,0,.225)
    # walls: shared side walls, front, hall, kitchen, back
    for x in (0,W_-w): A('plaster',x,1.5,FL,x+w,D_,3.05)
    def wall(y,t,h,ops,mat_='plaster'):
        x=w
        for a,b,sill,head in ops: A(mat_,x,y,FL,a,y+t,h); (sill>0 and A(mat_,a,y,FL,b,y+t,FL+sill)); A(mat_,a,y,FL+head,b,y+t,h); x=b
        A(mat_,x,y,FL,W_-w,y+t,h)
    wall(1.5,w,3.05,[(.75,1.55,.9,2.0),(2.2,3.2,0,2.1),(3.85,4.65,.9,2.0)]); wall(10.2,.115,3.05,[(2.25,3.15,0,2.05)]); wall(D_-w,w,3.05,[(1.0,1.9,1.0,2.0),(3.9,4.75,0,2.05)])
    for a,b in ((.75,1.55),(3.85,4.65)):
        for k in range(6): A('wood',a+.06+k*.135,1.57,FL+.9,a+.085+k*.135,1.6,FL+2.0)
    A('wood',2.2,1.53,FL,2.24,1.70,FL+2.1); A('wood',3.16,1.53,FL,3.2,1.70,FL+2.1); A('wood',2.2,1.53,FL+2.06,3.2,1.70,FL+2.1)
    # columns of the verandah and of the court, on stone bases
    for x in (.18,1.95,3.45,5.22): A('foot',x-.12,.10,FL,x+.12,.34,FL+.14); A('wood',x-.07,.15,FL+.14,x+.07,.29,2.72)
    A('wood',0,.12,2.60,W_,.32,2.74)
    for x in (CX0-.12,CX1+.12):
        for y in (CY0-.12,CY1+.12): A('foot',x-.11,y-.11,FL,x+.11,y+.11,FL+.12); A('wood',x-.065,y-.065,FL+.12,x+.065,y+.065,3.20)
    for y in (CY0-.12,CY1+.12): A('wood',w,y-.07,3.10,W_-w,y+.07,3.26)
    A('foot',CX0-.03,CY0-.03,FL,CX1+.03,CY0,FL+.03); A('foot',CX0-.03,CY1,FL,CX1+.03,CY1+.03,FL+.03)
    # tulsi stand
    A('lime',2.42,3.10,.12,2.98,3.60,.30); A('lime',2.50,3.17,.30,2.90,3.53,.95); A('lime',2.44,3.11,.95,2.96,3.59,1.05)
    # roofs: front falls both ways from a ridge, hall falls both ways, sides fall into the court
    if full:
        quad('roof',[(-.12,-.55,2.55),(W_+.12,-.55,2.55),(W_+.12,1.62,3.72),(-.12,1.62,3.72)]); quad('roof',[(W_+.12,2.72,3.30),(-.12,2.72,3.30),(-.12,1.62,3.72),(W_+.12,1.62,3.72)])
        R0,RZ=7.75,5.25; ye=10.32 if new_ else 13.95; ze=RZ-(ye-R0)*.42
        quad('roof',[(-.12,CY1-.12,3.30),(W_+.12,CY1-.12,3.30),(W_+.12,R0,RZ),(-.12,R0,RZ)]); quad('roof',[(W_+.12,ye,ze),(-.12,ye,ze),(-.12,R0,RZ),(W_+.12,R0,RZ)])
        quad('roof',[(CX0+.12,CY0+.05,3.28),(CX0+.12,CY1-.05,3.28),(-.05,CY1-.05,3.62),(-.05,CY0+.05,3.62)]); quad('roof',[(CX1-.12,CY1-.05,3.28),(CX1-.12,CY0+.05,3.28),(W_+.05,CY0+.05,3.62),(W_+.05,CY1-.05,3.62)])
        def gable(y0,za,y1,zb):
            for xa,xb in ((0,w),(W_-w,W_)):
                P=lambda x,y,z:(x+ox,y,z)
                if y1-y0<.05: continue
                QU.append(('plaster',[P(xb,y0,3.05),P(xb,y1,3.05),P(xb,y1,zb),P(xb,y0,za)])); QU.append(('plaster',[P(xa,y1,3.05),P(xa,y0,3.05),P(xa,y0,za),P(xa,y1,zb)]))
        top=lambda y:(3.30+(y-CY1+.12)*.5175 if y<R0 else RZ-(y-R0)*.42)-.095
        gable(CY1-.1,top(CY1-.1),R0,RZ-.095); gable(R0,RZ-.095,min(D_,10.32) if new_ else D_,top(10.32 if new_ else D_)); gable(1.5,3.60,1.62,3.625); gable(1.62,3.625,2.70,3.21)
        for xa,xb in ((0,w),(W_-w,W_)): A('plaster',xa,2.6,3.05,xb,4.05,3.20)
        A('wood',w,R0-.07,RZ-.30,W_-w,R0+.07,RZ-.12)
        for y in (5.3,6.5,9.0): z=(3.30+(y-CY1+.12)*.534 if y<R0 else RZ-(y-R0)*.42)-.20; A('wood',w,y-.05,z-.10,W_-w,y+.05,z)
    # the loom: the weaver sits with the court behind her, feet in the pit
    X0,X1=1.55,3.85
    for x in (X0,X1):
        for y in (6.95,8.0): A('wood',x-.05,y-.05,FL,x+.05,y+.05,2.55)
        A('wood',x-.045,6.9,2.47,x+.045,8.05,2.57); A('wood',x-.045,6.5,FL,x+.045,9.9,FL+.09); A('wood',x-.045,9.72,FL,x+.045,9.82,1.18); A('wood',x-.045,6.75,FL,x+.045,6.85,FL+.42)
    for y in (6.95,8.0): A('wood',X0,y-.045,2.47,X1,y+.045,2.57)
    A('wood',X0-.12,6.76,FL+.38,X1+.12,6.88,FL+.50); A('wood',X0-.12,9.70,1.10,X1+.12,9.84,1.24)
    A('red',2.10,6.72,FL+.34,3.30,6.92,FL+.54); A('gold',2.10,6.715,FL+.335,2.24,6.925,FL+.545); A('gold',3.16,6.715,FL+.335,3.30,6.925,FL+.545)
    for y in (7.28,7.42,7.56): A('wood',2.0,y-.015,1.30,3.4,y+.015,1.35); A('wood',2.0,y-.015,.66,3.4,y+.015,.70)
    A('wood',1.95,7.08,.62,3.45,7.14,.72); A('wood',1.95,7.08,1.16,3.45,7.14,1.24); A('wood',1.98,7.09,.7,2.03,7.13,2.5); A('wood',3.37,7.09,.7,3.42,7.13,2.5)
    A('dark',2.25,7.15,2.60,3.15,7.85,3.25); A('wood',2.20,7.10,2.57,3.20,7.90,2.62)
    # life: kitchen, trunk, shelf, a mat, pots, a swing of yarn
    A('slab',.35,12.7,FL,2.1,13.2,FL+.78); A('dark',.6,12.78,FL+.78,1.0,13.1,FL+.92); A('steel',1.3,12.8,FL+.78,1.6,13.1,FL+1.02); A('teal',4.35,8.2,FL,5.05,9.3,FL+.45); A('linen',4.3,5.0,FL,5.1,6.9,FL+.03); A('red',.30,8.4,FL,1.0,9.5,FL+.05); A('wood',.25,5.2,FL+1.5,.50,7.0,FL+1.54); A('steel',.28,5.4,FL+1.54,.46,5.6,FL+1.78); A('gold',.28,5.9,FL+1.54,.46,6.1,FL+1.74); A('teal',.28,6.4,FL+1.54,.46,6.6,FL+1.80)
    if new_:
        # ours: the same court, a raised roof of glass on posts with open sides; and a room above the kitchen, so the court need never be covered
        for x in (CX0-.12,CX1+.12):
            for y in (CY0-.12,CY1+.12): A('wood',x-.045,y-.045,3.26,x+.045,y+.045,4.42 if y<3 else 4.62)
        A('wood',CX0-.3,CY0-.17,4.40,CX1+.3,CY0-.07,4.48); A('wood',CX0-.3,CY1+.07,4.60,CX1+.3,CY1+.17,4.68)
        A('slab',-.05,10.2,3.05,W_+.05,D_+.10,3.20); ZU=3.20
        for x in (0,W_-w): A('brick',x,10.32,ZU,x+w,D_,ZU+2.6)
        for q in ((w,1.1,0,2.6),(1.1,2.5,0,.85),(1.1,2.5,2.0,2.6),(2.5,3.6,0,2.6),(3.6,4.6,2.05,2.6),(4.6,W_-w,0,2.6)): A('brick',q[0],D_-w,ZU+q[2],q[1],D_,ZU+q[3])
        for q in ((w,.6,0,2.6),(1.5,2.2,0,2.6),(2.2,4.2,0,.9),(2.2,4.2,1.95,2.6),(4.2,W_-w,0,2.6),(.6,1.5,2.05,2.6)): A('brick',q[0],10.32,ZU+q[2],q[1],10.55,ZU+q[3])
        A('slab',-.12,10.10,ZU+2.6,W_+.12,D_+.25,ZU+2.72); A('linen',3.2,11.6,ZU,4.9,13.1,ZU+.35); A('red',3.2,11.6,ZU+.35,4.9,12.6,ZU+.38)
        for k in range(11): A('slab',.55+.27*k,13.62,-.05 if k<3 else .25*k+.05,.82+.27*k,14.45,.25+.27*k)
        A('slab',3.52,13.5,3.06,4.75,14.45,3.20)
        for k in range(12): A('wood',.60+.27*k if k<11 else 4.70,14.40,.25+.27*min(k,10),.63+.27*k if k<11 else 4.73,14.43,1.15+.27*min(k,10))
# street, yard, back
def site(ox):
    A=lambda k,x0,y0,z0,x1,y1,z1:ALL.append((k,round(x0+ox,4),y0,z0,round(x1+ox,4),y1,z1))
    A('earth',-7.4,-6.0,-1.5,12.8,17.0,-.30); A('road',-7.4,-6.0,-.30,12.8,-2.0,-.06); A('foot',-7.4,-2.0,-.30,12.8,0,0); A('fill',-7.4,13.5,-.30,12.8,17.0,0)
    A('brick',3.9,15.2,0,5.0,15.35,.75); A('brick',3.9,16.15,0,5.0,16.3,.75); A('brick',3.9,15.35,0,4.05,16.15,.75); A('brick',4.85,15.35,0,5.0,16.15,.75); A('dark',4.05,15.35,0,4.85,16.15,.10)
    A('plaster',.2,15.0,0,1.7,16.4,2.3); A('wood',1.68,15.5,0,1.73,16.1,1.9); A('slab',.1,14.9,2.3,1.8,16.5,2.4)
OFF=40; RG=[]
def mark(name): RG.append((name,len(ALL),len(QU)))
mark('site0'); site(0); mark('h0'); house(0,False); mark('site1'); site(OFF); mark('h1'); house(OFF,True); mark('end')
# neighbours: the same street, plain, on both sides of house 0 and 1
for ox in (0,OFF):
    for d in (-5.46,5.46): 
        o=ox+d; ALL.append(('plaster',o,1.5,-.1,o+W_,D_,3.05)); ALL.append(('fill',o,0,-.1,o+W_,1.5,FL))
        for x in (.18,1.95,3.45,5.22): ALL.append(('wood',o+x-.07,.15,FL,o+x+.07,.29,2.72))
        for p in ([(-.02,-.55,2.55),(W_+.02,-.55,2.55),(W_+.02,1.62,3.72),(-.02,1.62,3.72)],[(W_+.02,2.72,3.30),(-.02,2.72,3.30),(-.02,1.62,3.72),(W_+.02,1.62,3.72)],[(-.02,CY1-.12,3.30),(W_+.02,CY1-.12,3.30),(W_+.02,7.75,5.25),(-.02,7.75,5.25)],[(W_+.02,13.95,2.65),(-.02,13.95,2.65),(-.02,7.75,5.25),(W_+.02,7.75,5.25)]):
            QU.append(('roof',[(a+o,b,c) for a,b,c in p])); QU.append(('wood',[(a+o,b,c-.09) for a,b,c in p][::-1]))
mark('nb')
TIN=[(CX0-.2,CY0-.2,3.34),(CX1+.2,CY0-.2,3.34),(CX1+.2,CY1+.2,3.52),(CX0-.2,CY1+.2,3.52)]
GLS=[(CX0-.45+OFF,CY0-.5,4.50),(CX1+.45+OFF,CY0-.5,4.50),(CX1+.45+OFF,CY1+.5,4.72),(CX0-.45+OFF,CY1+.5,4.72)]
exec(open('/home/claude/loomhouse/film/bake3.py').read())
