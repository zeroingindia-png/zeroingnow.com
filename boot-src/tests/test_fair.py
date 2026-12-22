"""Our own brands must not sit higher than chance: over 60 days of orderings, Indso, Ampor and Vedi Kade lead about as often as their share."""
import json, pathlib, subprocess
R = pathlib.Path(__file__).resolve().parent.parent
js = """const C=require('./app/guides-core.js'),I=require('./app/catalog.json').items,own=new Set(Object.keys(C.LINKED));let top=0,n=0;for(let d=20000;d<20060;d++){const o=[...I].sort((a,b)=>C.mix(a.brand+a.name,d)-C.mix(b.brand+b.name,d)).slice(0,8);n+=8;top+=o.filter(i=>own.has(i.brand)).length}console.log(JSON.stringify([top/n,I.filter(i=>own.has(i.brand)).length/I.length]))"""
got, share = json.loads(subprocess.run(["node", "-e", js], cwd=R, capture_output=True, text=True, check=True).stdout)
assert abs(got - share) < 0.05, (got, share)
for f in ("app.js", "makers.js", "today.js", "topcat.js", "lens.js"):
    t = (R / "app" / f).read_text()
    assert "Indso" not in t and "Vedi" not in t, f + " names one of our own brands"
print(f"fair order: ok (ours lead {got:.1%} of the time, {share:.1%} of the list)")
