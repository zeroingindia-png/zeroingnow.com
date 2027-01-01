"""Two bus stops on one Delhi street that faces west. Left: the usual one. Right: ours. Metres. Road is at y<0 (west)."""
import sys,json,time; sys.path[:0]=['/home/claude/basera','/home/claude/kit3']; import model; from model import *; import numpy as np
T0=time.time(); new(); s=bpy.context.scene; ALL=[]; A=lambda k,*a:ALL.append((k,*[round(float(v),4) for v in a]))
X0,X1,Y0,Y1=-15,16.5,-7.4,8.6; RX0,RX1=10.3,11.8
A('earth',X0,Y0,-1.5,X1,Y1,-.30); A('road',X0,Y0,-.30,X1,0,-.14)
for q in ((X0,0,RX0,4.7),(RX1,0,X1,4.7),(RX0,1.68,RX1,4.7)): A('foot',q[0],q[1],-.30,q[2],q[3],0)
A('earth',RX0,0,-.30,RX1,1.68,-.145); A('fill',X0,4.7,-.30,X1,Y1,-.03); A('slab',X0,4.62,-.30,X1,4.74,.05)
A('slab',X0,-.15,-.30,RX0,0,.004); A('slab',RX1,-.15,-.30,X1,0,.004)
# the usual stop: a thin flat roof, four posts, a steel bench, a board
x=-10.4
for px in (x+.1,x+5.9):
    for py in (1.15,2.45): A('steel',px-.04,py-.04,0,px+.04,py+.04,2.5)
A('steel',x-.15,.95,2.5,x+6.15,2.65,2.58); A('steel',x+1.5,2.0,.41,x+4.5,2.4,.45)
for px in (x+1.8,x+4.2): A('steel',px-.03,2.05,0,px+.03,2.35,.41)
A('steel',x+.2,2.43,.5,x+1.3,2.48,2.1); A('slab',x+.24,2.40,.56,x+1.26,2.43,2.04)
# ours
a,b=3.0,12.7; RF_=(2.36,2.66); FX=[3.2,5.5,7.8,10.1,12.5]
for px in FX: A('steel',px-.035,2.10,0,px+.035,2.17,RF_[0]); A('brick',px-.115,4.02,0,px+.115,4.25,RF_[0])
for py in (2.10,4.06): A('wood',a+.05,py-.02,RF_[0]-.16,b-.05,py+.09,RF_[0])
A('wood',a,.95,RF_[0],b,4.45,RF_[0]+.05)
for px in np.linspace(a+.25,b-.25,9): A('wood',px-.03,1.0,RF_[0]+.05,px+.03,4.4,RF_[1])
A('lime',a-.25,.70,RF_[1],b+.25,4.7,RF_[1]+.07)
for k in range(21): z=.34+k*.075; A('terra',3.26,2.055,z,10.04,2.175,z+.02)          # clay slats: 120 mm deep, 55 mm open
for px in (3.26,4.35,6.65,8.95,10.0): A('steel',px-.015,2.10,.30,px+.015,2.13,1.92)
for px in (4.2,5.55,6.9): A('brick',px-.115,2.86,0,px+.115,3.26,.38)
for k in range(5): A('wood',3.95,2.82+k*.098,.38,7.15,2.82+k*.098+.08,.45)
for k in range(3): A('wood',3.95,3.36,.56+k*.10,7.15,3.39,.56+k*.10+.075)
for px in (4.2,6.9): A('steel',px-.02,3.39,0,px+.02,3.42,.84)
A('teal',7.55,2.65,.0,8.45,3.85,.006)                                                 # 900 x 1200: a wheelchair's place, beside the seat
for px in (10.35,11.45): A('steel',px-.025,3.28,0,px+.025,3.33,.70)
A('wood',10.25,3.22,.70,11.55,3.38,.76)                                                # a rail to lean on, 700 mm
A('brick',9.15,3.45,0,9.75,3.95,.82); A('lime',9.1,3.40,.82,9.8,4.0,.87); A('teal',9.2,3.55,.87,9.7,3.95,1.42); A('steel',9.43,3.38,1.0,9.47,3.56,1.03); A('steel',9.43,3.38,.94,9.47,3.41,1.0); A('tile',9.25,3.10,0,9.65,3.45,.10)
for px in (11.72,12.18): A('steel',px-.02,2.62,0,px+.02,2.66,1.85)
A('dark',11.62,2.585,.9,12.28,2.62,1.8)
for (u,v) in ((a,RX0-.05),(RX1+.05,b+1)): A('warn',u,.30,0,v,.60,.006)                  # warning tiles, 300 mm from the kerb
MATS_EXTRA=1
LAMPS=[(px,2.9,2.2,75) for px in (4.3,6.6,8.9,11.2)]
W='/home/claude/bus/web/'; DENS0=44; AOS=32; LPS=40; AOD=1.3
def extra(grab): grab('tree',lambda:model.tree(0,0,0,5.4,1.9)); grab('cart',lambda:model.cart(0,0,0))
src=open('/home/claude/kit3/bake.py').read().replace("'dark','leaf']","'dark','leaf','terra','warn']").replace("leaf=(92,116,66))","leaf=(92,116,66),terra=(176,92,58),warn=(214,168,62))").replace("if a[0]=='earth' and f[4]==(0,0,1): continue","")
exec(src)
