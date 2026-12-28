"""What Boot offers after a check must be the same kind of thing, and made of the same stuff when it says so. Run: python3 tests/test_close.py"""
import json, pathlib, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parents[1]
WANT = {"Clay cooking pot 2 litre": "cookware", "Kauna grass basket": "basket", "Sweet potato seeds": "seeds", "Bamboo flute": "flute", "Kolhapuri chappal for men": "sandals", "Cow ghee 500 ml": "ghee", "Loose leaf Assam tea": "tea", "Laundry liquid 1 litre": "cleaner", "Ragi flour": "flour", "Chess board in wood": "board game", "Sweet box": "sweet"}
js = "const C=require('./app/guides-core.js');const W=%s,I=JSON.parse(require('fs').readFileSync('app/catalog.json')).items.filter(i=>!i.gone);console.log(JSON.stringify(Object.entries(W).map(([n,k])=>[n,k,C.kindOf({name:n,category:''}),new Set(I.filter(i=>C.kindOf(i)===k).map(i=>i.brand)).size])))" % json.dumps(WANT)
bad = [r for r in json.loads(subprocess.run(["node", "-e", js], cwd=ROOT, capture_output=True, text=True, check=True).stdout) if r[1] != r[2] or not r[3]]
print("close matches:", "ok" if not bad else bad); sys.exit(bool(bad))
