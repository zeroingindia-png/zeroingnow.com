t=open('/home/claude/basera/web/film.html').read(); cut=lambda a,b:t[t.index(a):t.index(b)]
css=cut('<style>','</style>')[7:]
core=cut("const F=(a)=>","const PPL=[]"); R0=t[t.index('const R=new T.WebGLRenderer'):t.index('const U={nt')]
core=core[:core.index("const R=new T.WebGLRenderer")]+R0.split('const cam=')[0]+core[core.index("const U={nt"):]
core=core.replace("const tree=new T.Mesh(GEO.tree,VM);tree.castShadow=tree.receiveShadow=true;SC.add(tree);","").replace("leaf:'#5c7442'}","leaf:'#5c7442',terra:'#b56a45',warn:'#d7a53c'}")
caps=cut("// solid cut faces","// light").replace("teal:4},CC=","teal:4,steel:6,dark:6,terra:5,warn:4},CC=").replace("tile:'#9aa8a2'}","tile:'#9aa8a2',steel:'#15110e',dark:'#15110e',terra:'#9c4f2e',warn:'#d7a53c'}")
core=core.replace("vc?'float gl=.14+.34*clamp(.55+.45*vWN.z-.25*vWN.y,0.,1.);'","vc?'float gl=uG*(.14+.34*clamp(.55+.45*vWN.z-.25*vWN.y,0.,1.));'").replace('uniform float uN;uniform sampler2D uL;','uniform float uN,uG;uniform sampler2D uL;').replace('s.uniforms.uN=U.nt;','s.uniforms.uN=U.nt;s.uniforms.uG=U.g;').replace('const U={nt:{value:0},','const U={nt:{value:0},g:{value:1},'); assert 'uG*(' in core
q="vec2 LL=texture2D(uL,vU).rg;"; assert q in core; core=core.replace(q,q+"if(vW.x>uX&&vW.z<.06)LL.r=1.;").replace('uniform float uN,uG;','uniform float uN,uG,uX;').replace('s.uniforms.uG=U.g;','s.uniforms.uG=U.g;s.uniforms.uX=U.x;').replace('g:{value:1},','g:{value:1},x:{value:99},')
open('index.html','w').write(open('film.src.html').read().replace('/*CSS*/',css).replace('/*CORE*/',core).replace('/*CAPS*/',caps))
