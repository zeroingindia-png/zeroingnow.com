import {WebGLRenderer,PCFSoftShadowMap,Scene,PerspectiveCamera,TextureLoader,NoColorSpace,SRGBColorSpace,LinearFilter,Plane,Vector3,Color,MeshLambertMaterial,BufferGeometry,BufferAttribute,Mesh,DoubleSide,MeshBasicMaterial,PlaneGeometry,BoxGeometry,ShaderMaterial,DynamicDrawUsage,DirectionalLight,HemisphereLight} from 'three';
const T={WebGLRenderer,PCFSoftShadowMap,Scene,PerspectiveCamera,TextureLoader,NoColorSpace,SRGBColorSpace,LinearFilter,Plane,Vector3,Color,MeshLambertMaterial,BufferGeometry,BufferAttribute,Mesh,DoubleSide,MeshBasicMaterial,PlaneGeometry,BoxGeometry,ShaderMaterial,DynamicDrawUsage,DirectionalLight,HemisphereLight};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)},mix=(a,b,k)=>a+(b-a)*k;
async function model(u){const r=await fetch(u);if(!r.ok)throw 0;const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),O=4+n;
 const pl=(A,C,r,k)=>{const a=new A(b,O+r[0],r[1]),m=r[1]/k,o=new C(r[1]);for(let j=0;j<k;j++)for(let i=0;i<m;i++)o[i*k+j]=a[j*m+i];return o};
 for(const p of [H.main,...H.parts]){const q=pl(Uint16Array,Float32Array,p.p,3);for(let i=0;i<q.length;i++)q[i]=q[i]/65535*p.s[i%3]+p.lo[i%3];p.P=q;p.N=pl(Int8Array,Int8Array,p.n,3);const m=p.i[1]/4,z=new Uint8Array(b,O+p.i[0],p.i[1]),I=new Uint32Array(m);let s=0;for(let i=0;i<m;i++){const v=(z[i]|z[m+i]<<8|z[2*m+i]<<16|z[3*m+i]<<24)>>>0;s+=(v>>>1)^-(v&1);I[i]=s}p.I=I;
  if(p.u){const t=pl(Uint16Array,Float32Array,p.u,2);for(let i=0;i<t.length;i++)t[i]/=65535;p.U=t;p.M=Float32Array.from(new Uint8Array(b,O+p.m[0],p.m[1]))}else p.C=pl(Uint8Array,Uint8Array,p.c,3)}
 return H}
// az, el, distance, looking at x y z, floor cut height, slice
const V={street:[-24,8,47,12.2,3,3.1,9,-6],ground:[-32,52,58,12,6.6,.6,2.02,-6],first:[-32,52,58,12,6.6,3.6,5.17,-6],slice:[-84,7,45,11.4,6.4,2.6,9,11.45],family:[-50,48,24,3.6,5.6,3.8,5.17,-6],carts:[24,17,26,20.6,2,1.7,9,-6],women:[14,13,25,5.6,1.6,2.2,9,-6]};
export async function start(box,D){
 const H=await model(D+'rb-3d.bin'),cv=document.createElement('canvas');cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','The night shelter as a model you can turn. Arrow keys turn it.');
 const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.localClippingEnabled=true;
 const SC=new T.Scene();
/*SCENE*/
 const hc=PPL[PPL.length-1];hc.position.y=1.75;const cam=new T.PerspectiveCamera(26,1.5,4,300);cam.up.set(0,0,1);
 const DAY=new T.Color('#ece4d6'),DUS=new T.Color('#dfb394'),DU2=new T.Color('#6a5266'),NIG=new T.Color('#1b2232'),bg=new T.Color();
 const st=[...V.street],to=[...V.street];let night=0,nT=0,raf=0,last=0,W=0,Hh=0,wide=1,lc='';
 const size=()=>{const w=box.clientWidth,h=box.clientHeight;if(w===W&&h===Hh)return;W=w;Hh=h;R.setSize(w,h,false);cam.aspect=w/h;wide=Math.max(1,1.42/(w/h));cam.updateProjectionMatrix()};
 const draw=()=>{size();const zc=st[6],xc=st[7],zOn=zc<8.9,xOn=xc>-5.9;PZ.constant=zOn?zc:99;PX.constant=xOn?-xc:99;const k=zc.toFixed(3)+xc.toFixed(3);if(k!==lc){lc=k;cap(zOn?zc:99,xOn?xc:-99,zOn,xOn);
   for(const m of PPL){const v=(m===hc||m.userData.top<zc+.01)&&!(xOn&&m.position.x-.45<xc);m.visible=v;m.scale.setScalar(m.userData.k)}
   door.visible=zc>L1+.1&&!(xOn&&xc>3.6);door.scale.z=clamp((zc-L1)/1.95,.01,1);door2.visible=zc>L1+.1&&!(xOn&&xc>5.1);door2.scale.z=door.scale.z;sgo.visible=zc>RF+1;R.shadowMap.needsUpdate=true}
  U.nt.value=night;const q=[[0,DAY],[.38,DUS],[.70,DU2],[1,NIG]];bg.copy(DAY);for(let i=0;i<3;i++)if(night>=q[i][0])bg.copy(q[i][1]).lerp(q[i+1][1],clamp((night-q[i][0])/(q[i+1][0]-q[i][0])));R.setClearColor(bg);
  sun.intensity=mix(2.5,.30,night);sun.color.set('#fff3dd').lerp(new T.Color('#8fa6d8'),night);hem.intensity=mix(1.9,.34,night);hem.color.set('#fffaf0').lerp(new T.Color('#7f95cf'),night);hem.groundColor.set('#cdbfa8').lerp(new T.Color('#3c4668'),night);sun.position.set(mix(-13,-20,night),mix(-16,-22,night),mix(40,34,night));
  const a=st[0]*Math.PI/180,e=st[1]*Math.PI/180,d=st[2]*wide;cam.position.set(st[3]+d*Math.sin(a)*Math.cos(e),st[4]-d*Math.cos(a)*Math.cos(e),st[5]+d*Math.sin(e));cam.near=Math.max(1,d-45);cam.far=d+70;cam.updateProjectionMatrix();cam.lookAt(st[3],st[4],st[5]);R.render(SC,cam)};
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const tick=t=>{raf=0;const dt=Math.min(.06,(t-last)/1000||.016);last=t;let mv=0;const f=still?1:1-Math.exp(-dt*4.2);for(let i=0;i<8;i++){const g=to[i]-st[i];if(Math.abs(g)>.002){st[i]+=g*f;mv=1}else st[i]=to[i]}const g=nT-night;if(Math.abs(g)>.002){night+=g*(still?1:1-Math.exp(-dt*7));mv=1}else night=nT;draw();if(mv)go()};
 const go=()=>{if(!raf){if(performance.now()-last>120)last=performance.now();raf=requestAnimationFrame(tick)}};
 const P=new Map();let pd=0;cv.style.touchAction='pan-y';cv.addEventListener('pointerdown',e=>{P.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId);pd=0});
 cv.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===2){const [a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)to[2]=clamp(to[2]*pd/d,16,74);pd=d}else{to[0]-=dx*.32;if(e.pointerType==='mouse')to[1]=clamp(to[1]+dy*.25,3,86)}go()});
 const up=e=>{P.delete(e.pointerId);pd=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('keydown',e=>{const k={ArrowLeft:[0,-12],ArrowRight:[0,12],ArrowUp:[1,8],ArrowDown:[1,-8]}[e.key];if(!k)return;e.preventDefault();to[k[0]]+=k[1];to[1]=clamp(to[1],3,86);go()});
 new ResizeObserver(go).observe(box);size();draw();box.append(cv);
 return {view(n){const v=V[n];let az=v[0];while(az-to[0]>180)az-=360;while(az-to[0]<-180)az+=360;to.splice(0,8,az,...v.slice(1));go()},night(n){nT=n;go()},zoom(k){to[2]=clamp(to[2]*k,16,74);go()},jump(n,x){st.splice(0,8,...V[n]);to.splice(0,8,...V[n]);night=nT=x;lc='';draw()}}}
