// two rooms, same stones, same shaking. units: metres, kg, s. z up.
import R from '@dimforge/rapier3d-compat'; import fs from 'fs'; await R.init();
const A=+(process.argv[2]||.4),FQ=+(process.argv[3]||2.2),OUT=process.argv[4];let SEED=7;const rn=()=>(SEED=(SEED*16807)%2147483647)/2147483647;
const Lx=3.0,Ly=2.4,TH=.5,BH=.11,SH=.19,NC=7,NS=11,J=+(process.argv[5]||.010);           // room outside size, wall 500 mm, beam 110 mm, stone band 190 mm
function stonesFor(){SEED=7;const S=[];for(let c=0;c<NS;c++){const z0=0;            // each band: two rows of stones, two faces
  const walls=[[-Lx/2,-Ly/2,Lx,0],[-Lx/2,Ly/2-TH,Lx,0],[-Lx/2,-Ly/2+TH,Ly-2*TH,1],[Lx/2-TH,-Ly/2+TH,Ly-2*TH,1]];
  walls.forEach(([x,y,L,o],wi)=>{for(const f of[0,1]){const w=TH*(f?.52:.48);for(const r of[0,1]){let u=0;const h=SH/2;const cut=[];while(u<L-.01){let l=.24+rn()*.22;if(L-u-l<.16)l=L-u;cut.push([u,l]);u+=l}
    for(const[a,l]of cut){const g=.004,off=f?TH-w:0,hx=l/2-g,hy=w/2-g-rn()*.012;S.push({c,r,h:h/2-.0012,hx:o?hy:hx,hy:o?hx:hy,x:o?x+off+w/2:x+a+l/2,y:o?y+a+l/2:y+off+w/2,zb:z0+r*h})}}}})}return S}
function run(wood){const W=new R.World({x:0,y:0,z:-9.81});W.timestep=1/240;W.integrationParameters.numSolverIterations=8;
 const gd=R.RigidBodyDesc.kinematicPositionBased().setTranslation(0,0,0),G=W.createRigidBody(gd);W.createCollider(R.ColliderDesc.cuboid(5,5,.25).setTranslation(0,0,-.25).setFriction(.65),G);
 const B=[],add=(x,y,z,hx,hy,hz,rho,fr,m)=>{const b=W.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,y,z).setCcdEnabled(false).setLinearDamping(.02).setAngularDamping(.05));const pts=[];if(m==0)for(const i of[-1,1])for(const j of[-1,1])for(const k of[-1,1])pts.push(i*(hx-rn()*J*1.6),j*(hy-rn()*J*1.6),k*(hz-rn()*J*.5));W.createCollider((m==0?R.ColliderDesc.convexHull(new Float32Array(pts)):R.ColliderDesc.cuboid(hx,hy,hz)).setDensity(rho).setFriction(fr).setRestitution(0),b);B.push({b,hx,hy,hz,m,pts});return b};
 const S=stonesFor();SEED=99;const beamsPrev=[];let joints=0;
 for(let c=0;c<(wood?NC:NS);c++){const base=wood?c*(SH+BH):c*SH;for(const s of S.filter(s=>s.c==c))add(s.x,s.y,base+s.r*SH/2+s.h+.0006,s.hx,s.hy,s.h,2500,.6,0);
  if(wood){const zb=base+SH+BH/2,w=.11,h2=BH/2-.0012,bs=[];          // paired beams: one along each face, halved over each other at the corners
   const X=[-Ly/2+w/2,-Ly/2+TH-w/2,Ly/2-TH+w/2,Ly/2-w/2].map(y=>add(0,y,zb,Lx/2+.08,w/2,h2,560,.5,1));
   const Y=[-Lx/2+w/2,-Lx/2+TH-w/2,Lx/2-TH+w/2,Lx/2-w/2];const segs=[];for(const x of Y){ // cross beams run between the face beams; ties hold them
     const a=-Ly/2+TH,l=Ly-2*TH;const b=add(x,0,zb,w/2,l/2-.003,h2,560,.5,1);segs.push(b)}
   const jn=(p,q,ax,ay,az)=>{const P=p.translation(),Q=q.translation();W.createImpulseJoint(R.JointData.spherical({x:ax-P.x,y:ay-P.y,z:az-P.z},{x:ax-Q.x,y:ay-Q.y,z:az-Q.z}),p,q,true);joints++};
   segs.forEach((b,i)=>{jn(b,X[1],Y[i],-Ly/2+TH,zb);jn(b,X[2],Y[i],Ly/2-TH,zb)});
   // ties across the wall, every 1.2 m or so: the two face beams stay 280 mm apart
   for(const[p,q,y]of[[X[0],X[1],-Ly/2+TH/2],[X[2],X[3],Ly/2-TH/2]])for(const x of[-Lx/2+.25,0,Lx/2-.25]){const t=add(x,y,zb,.045,TH/2-w-.004,h2*.9,560,.5,2);jn(t,p,x,y-(TH/2-w),zb);jn(t,q,x,y+(TH/2-w),zb)}
   for(const i of[0,2]){for(const y of[-.45,.45]){const xm=(Y[i]+Y[i+1])/2;const t=add(xm,y,zb,TH/2-w-.004,.045,h2*.9,560,.5,2);jn(t,segs[i],xm-(TH/2-w),y,zb);jn(t,segs[i+1],xm+(TH/2-w),y,zb)}}
   bs.push(...X,...segs);beamsPrev.push({bs,zb})}}
 if(wood)for(let c=1;c<NC;c++){ // wooden pins at the corners join each ring to the one below. a pin has play: a rope joint lets layers slide 25 mm
   const a=beamsPrev[c-1],b=beamsPrev[c];for(const i of[0,3])for(const x of[-Lx/2+.12,Lx/2-.12]){const p=a.bs[i],q=b.bs[i],gap=b.zb-a.zb;W.createImpulseJoint(R.JointData.rope(Math.hypot(gap,.03),{x,y:0,z:0},{x,y:0,z:0}),p,q,true);joints++}}
 const n=B.length,T0=2.0,DUR=9.0,fps=30,fr=[];const disp=t=>{if(t<0)return 0;const e=Math.min(1,t/1.2)*Math.min(1,Math.max(0,(6.2-t)/1.2));return e*A*9.81/Math.pow(2*Math.PI*FQ,2)*Math.sin(2*Math.PI*FQ*t)};
 const gs=[];for(let k=0;k<(T0+DUR)*240;k++){const t=k/240-T0,d=disp(t),d2=.6*disp(t*1.0-.11);G.setNextKinematicTranslation({x:d2,y:d,z:0});W.step();if(k%8==0&&t>=0){const f=new Float32Array(n*7);B.forEach((o,i)=>{const p=o.b.translation(),q=o.b.rotation();f.set([p.x,p.y,p.z,q.x,q.y,q.z,q.w],i*7)});fr.push(f);gs.push([d2,d])}}
 const a=fr[0],b=fr.at(-1);let mh=0,set=0,fell=0,ns=0,maxd=0,sl=0;for(let i=0;i<n;i++)if(B[i].m==0){ns++;const dz=a[i*7+2]-b[i*7+2];mh=Math.max(mh,a[i*7+2]);set=Math.max(set,0);const r=Math.hypot(a[i*7]-b[i*7],a[i*7+1]-b[i*7+1]);if(dz>.12)fell++;else{sl=Math.max(sl,r)}}
 console.log(wood?'WOOD ':'STONE','bodies',n,'stones',ns,'fell',fell,(100*fell/ns).toFixed(0)+'%','largest slip of those that stayed mm',(sl*1000).toFixed(0),'top',mh.toFixed(2),'joints',joints);
 return{n,box:B.map(o=>[o.hx,o.hy,o.hz,o.m]),pts:B.map(o=>o.pts),fr,gs,fell,ns}}
const a=run(false),b=run(true);if(OUT){const one=(r,nm)=>{const u=new Float32Array(r.fr.length*r.n*7);r.fr.forEach((f,i)=>u.set(f,i*r.n*7));fs.writeFileSync(OUT+nm+'.bin',Buffer.from(u.buffer));return{n:r.n,frames:r.fr.length,box:r.box.map(v=>v.map(x=>+x.toFixed(4))),pts:r.pts.map(v=>v.map(x=>+x.toFixed(4))),fell:r.fell,stones:r.ns,gs:r.gs.map(v=>v.map(x=>+x.toFixed(5)))}};fs.writeFileSync(OUT+'sim.json',JSON.stringify({A,FQ,a:one(a,'a'),b:one(b,'b')}))}
