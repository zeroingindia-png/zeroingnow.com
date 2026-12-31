"""The same building as a CAD drawing, in millimetres. Layers: WALL, OPENING, BED, FIXTURE, STAIR, TEXT, LEVEL."""
import ezdxf; from geo import *
d=ezdxf.new('R2010',setup=True); d.units=ezdxf.units.MM; m=d.modelspace()
for n,c in dict(WALL=7,OPENING=4,BED=30,FIXTURE=5,STAIR=8,TEXT=7,PIER=7,LINE=9).items(): d.layers.add(n,color=c)
k=1000
def rect(x0,y0,x1,y1,ly,ox): m.add_lwpolyline([((x0+ox)*k,y0*k),((x1+ox)*k,y0*k),((x1+ox)*k,y1*k),((x0+ox)*k,y1*k)],close=True,dxfattribs=dict(layer=ly))
def txt(s,x,y,ox,h=220): m.add_text(s,height=h,dxfattribs=dict(layer='TEXT')).set_placement(((x+ox)*k,y*k),align=ezdxf.enums.TextEntityAlignment.MIDDLE_CENTER)
for l,ox in ((0,0),(1,30)):
    for w in G+F:
        if w[0]!=l: continue
        _,x0,y0,x1,y1,t,h,ops=w; al=y0==y1; L=(x1-x0) if al else (y1-y0); p=0
        def seg(a,b,ly):
            if b-a<.01: return
            rect(x0+a,y0-t/2,x0+b,y0+t/2,ly,ox) if al else rect(x0-t/2,y0+a,x0+t/2,y0+b,ly,ox)
        for a,ln,s,hd,kd in sorted(ops): seg(p,a,'WALL'); seg(a,a+ln,'OPENING'); p=a+ln
        seg(p,L,'WALL')
    for q in B+FAM:
        if q[0]==l: rect(q[1],q[2],q[1]+q[3],q[2]+q[4],'BED',ox)
    for q in WASH:
        if q[0]==l: rect(q[1],q[2],q[3],q[4],'FIXTURE',ox); txt(q[5].upper(),(q[1]+q[3])/2,q[2]+.5,ox,130)
    for x,_ in COLS: rect(x-.17,.03,x+.17,.37,'PIER',ox)
    for x in (5.25,15): rect(x+.11,2.52,x+3.64,6.04,'STAIR',ox)
    rect(0,0,24,D,'LINE',ox); txt(('GROUND FLOOR','FIRST FLOOR')[l]+'  24.00 x 16.05 m',12,-1.6,ox,420)
N={0:[('Verandah, open to the street',9.4,1.2),('Papers and doctor',2.6,5.6),('Desk and lockers',12,5.3),('Carts',21.4,5.2),("Women's day room",7.1,9.2),('Mothers',2.6,8),('Two beds, step-free',2.6,13.2),('Court and tree',12,8),('Eating hall',16.9,13.2),('Blankets and washing',21.4,8),('Two beds, step-free',21.4,13.2),('Kitchen',12,14.6)],
   1:[('Upper verandah',12,1.2),('Family',1.9,4.6),('Family',1.9,8.3),('Family',1.9,12),('Women, 4 beds',7.1,8.1),('Women, 4 beds',7.1,11.8),('Day sleepers, 6 beds',12,4.9),('Men, 4 beds',16.9,8.1),('Men, 4 beds',16.9,11.8),('Men, 4 beds',22.1,4.3),('Men, 4 beds',22.1,8),('Men, 4 beds',22.1,11.8),('Open to the sky',12,10)]}
for l,v in N.items(): [txt(s,x,y,30*l) for s,x,y in v]
d.saveas('/mnt/user-data/outputs/rain-basera-plans.dxf'); a=d.audit(); print('dxf ok, errors',len(a.errors),len(list(m)))
