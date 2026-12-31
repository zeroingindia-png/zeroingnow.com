import sys,time; import model; from model import *
t=time.time(); which=sys.argv[-1]
new(); s=bpy.context.scene
def flat(): sky((.95,.92,.88),.8); sun(az=-38,alt=48,p=2.9,ang=3)
if which=='plan1': build(cut={1:1.5},roof=False); flat(); ortho('/tmp/b_plan1.png',(12,7.2,40),(12,7.2001,0),27.5,1760,1240,24)
if which=='plan0': build(cut={0:1.5},roof=False,upper=False); flat(); ortho('/tmp/b_plan0.png',(12,7.2,40),(12,7.2001,0),27.5,1760,1240,24)
if which=='axo1': model.EXT=40; build(cut={1:1.5},roof=False); flat(); ortho('/tmp/b_axo1.png',(12-26,8-32,34),(12.4,7.0,2.2),31.5,1800,1200,24)
if which=='street':
    model.EXT=90; build(); sky((.20,.27,.44),.55); sun(az=-62,alt=9,p=.9,col=(1,.62,.45),ang=6)
    for x in (2,5.6,9.4,13,16.8): lamp(x,1.2,PL+2.75,34)
    for x in (1.9,7.2,12,16.8,22): lamp(x,1.2,L1+2.75,20)
    lamp(12,4.2,PL+2.7,75); lamp(12,9,PL+2.6,60); lamp(21.4,3,2.8,45); lamp(2.6,4.2,PL+2.4,30); lamp(1.9,4.2,L1+2.4,28); lamp(10.6,4.2,L1+2.4,8); lamp(22,4.2,L1+2.4,28); lamp(7,4,PL+2.4,20); lamp(16.9,4,PL+2.4,20)
    sign('sign.png',9.0,-.012,RF+.60,2.7,1.6); tree(-3.4,-1.5,0,6.4,2.5); tree(26.8,-1.4,0,5.8,2.2); tree(28,7,0,7.4,3.2)
    person(3.0,.62,PL,'sit',8); person(4.4,.62,PL,'sit',-10,1.55); person(12.6,-.9,0,turn=160); person(8.4,1.3,PL,turn=70,h=1.58); person(10.2,-1.8,0,turn=100,h=1.72); person(9.75,-1.75,0,turn=100,h=1.12); person(20.6,-1.2,.0,turn=185,h=1.7); person(15.2,1.5,L1,turn=0,h=1.6)
    cart(19.4,-1.7,95)
    shoot('/tmp/b_street.png',(3.4,-19.5,1.6),(11.4,2,3.75),1800,1050,27,40)
print(which,round(time.time()-t))
