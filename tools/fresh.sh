#!/usr/bin/env bash
# Puts the newest daily reading on every Boot page before the site goes out: prices, dates, pictures, what is gone and the page grades.
# The reading itself is made by the "Daily price record" job in zeroing-boot. If it is missing, thin or odd, the pages stay as they were.
set -euo pipefail
S="$(cd "$(dirname "$0")/.." && pwd)"; W="$(mktemp -d)"; D="$W/prices.json"
curl -fsSL --retry 4 https://raw.githubusercontent.com/zeroingindia-png/zeroing-boot/data/prices.json -o "$D" || { echo "No reading to be had. Pages left as they are."; exit 0; }
node -e '
const R=JSON.parse(require("fs").readFileSync(process.argv[1])), C=JSON.parse(require("fs").readFileSync(process.argv[2])).items.length, I=Object.values(R.items), age=(Date.now()-Date.parse(R.updated))/864e5, live=I.filter(x=>x.p?.length&&!x.gone).length;
if(!(age<8)||live<C*.6){console.log(`Reading looks wrong (${R.updated}, ${live} of ${C}). Pages left as they are.`);process.exit(3)}
if(age>2.5)console.log(`::warning::The last shop reading is ${Math.floor(age)} days old (${R.updated}). Check the Daily price record job.`);
console.log(`Reading of ${R.updated}: ${live} of ${C} things.`)' "$D" "$S/public/boot/catalog.json" || exit 0
mkdir -p "$W/b"; cp -r "$S/boot-src/scripts" "$S/boot-src/research" "$W/b/"; cp -r "$S/public/boot" "$W/b/app"; rm -rf "$W/b/app/downloads"
curl -fsSL --retry 2 https://raw.githubusercontent.com/zeroingindia-png/zeroing-boot/data/pictures.json -o "$W/pics.json" 2>/dev/null && python3 -c "import json,sys;d=json.load(open(sys.argv[1]));assert len(d['items'])>50" "$W/pics.json" 2>/dev/null && cp "$W/pics.json" "$W/b/app/pictures.json" || true   # more pictures of each thing
sed -i -E "s/boot-v([0-9]+)/boot-v\1$(date -u +%y%m%d%H)/" "$W/b/app/sw.js"   # a new release number, so no phone mixes old and new files
(cd "$W/b" && node scripts/refresh-catalog.mjs "$D" && node scripts/build-guides.mjs && node scripts/stamp.mjs)
[ "$(ls "$W/b/app/guides" | wc -l)" -ge "$(( $(ls "$S/public/boot/guides" | wc -l) * 9 / 10 ))" ] || { echo "::error::Too few pages were built. Pages left as they are."; exit 0; }
mv "$S/public/boot/downloads" "$W/downloads"; rm -rf "$S/public/boot"; mv "$W/b/app" "$S/public/boot"; mv "$W/downloads" "$S/public/boot/downloads"; echo "Every Boot page now shows the reading above."
