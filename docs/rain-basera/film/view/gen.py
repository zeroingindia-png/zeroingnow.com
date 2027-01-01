"""Takes the building's own code out of film.html, so the page and the film stay the same building."""
t=open('film.html').read(); cut=lambda a,b:t[t.index(a):t.index(b)]
A=cut("const U={nt","// the family's door"); A=A.replace("loadAsync('light.png')","loadAsync(D+'rb-3d.webp')").replace("loadAsync('sign.png')","loadAsync(D+'rb-3d-sign.webp')").replace("F(H.main.p)","H.main.P").replace("F(H.main.n)","H.main.N").replace("F(H.main.u)","H.main.U").replace("F(H.main.m)","H.main.M").replace("I(H.main.i)","H.main.I").replace("F(p.p)","p.P").replace("F(p.n)","p.N").replace("F(p.c)","p.C").replace("I(p.i)","p.I").replace("H.main.N,3)","H.main.N,3,true)").replace("p.N,3)","p.N,3,true)").replace("p.C,3)","p.C,3,true)")
d2=t[t.index("const DG2="):]; d2=d2[:d2.index("\n")+1]
L=cut("// light","// the hundred").replace("3072,3072","2048,2048")
open('view/scene.part.js','w').write(A+cut("// the family's door","// the locked box")+d2+cut("// solid cut faces","// light")+L)
v=open('view/view.src.js').read().replace("/*SCENE*/",open('view/scene.part.js').read()); open('view/view.js','w').write(v)
