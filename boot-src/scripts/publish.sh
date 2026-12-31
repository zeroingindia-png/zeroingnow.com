#!/usr/bin/env bash
# Publish Boot to zeroingnow.com: bash scripts/publish.sh "what changed". Tests must have passed first.
set -euo pipefail
B="$(cd "$(dirname "$0")/.." && pwd)"; S="$B/../zeroingnow.com"; R=zeroingindia-png/zeroingnow.com; M="${1:?say what changed}"
cd "$B" && node scripts/build-twelve.mjs >/dev/null && node scripts/stamp.mjs && git add -A && (git diff --cached --quiet || git commit -qm "$M") && git pull -q --no-rebase
cd "$S"; BR="pub-$(date +%m%d%H%M%S)"; git stash -q -u 2>/dev/null || true; git checkout -q main; git pull -q; git checkout -qb "$BR"; git stash pop -q 2>/dev/null || true
python3 "$B/scripts/pack-skills.py" "$S/public/boot/downloads"; mv public/boot/downloads /tmp/bdl.$$; rm -rf public/boot; cp -r "$B/app" public/boot; mv /tmp/bdl.$$ public/boot/downloads
for d in app docs tests scripts research; do rm -rf "boot-src/$d"; cp -r "$B/$d" "boot-src/$d"; done; rm -rf boot-src/tests/__pycache__; cp -r "$B/worker/src" boot-src/worker/; cp "$B/worker/schema.sql" boot-src/worker/
git add -A; git commit -qm "$M"; git push -q -u origin "$BR"
N=$(gh api "repos/$R/pulls" -f title="$M" -f head="$BR" -f base=main --jq .number); gh api -X PUT "repos/$R/pulls/$N/merge" -f merge_method=squash --jq '"merged: "+(.merged|tostring)'
# The engine goes out by itself when zeroing-boot is pushed, and it reads files from the website. So the website is live first, then the engine.
sleep 15; I=$(gh api "repos/$R/actions/runs?per_page=5&event=push" --jq '[.workflow_runs[]|select(.name=="Publish site")][0].id'); for _ in $(seq 1 40); do D=$(gh api "repos/$R/actions/runs/$I/jobs" --jq '[.jobs[]|select(.name=="deploy" or .name=="cloudflare")|.conclusion]|join(",")'); case "$D" in *failure*|*cancelled*) echo "The website did not go out ($D). The engine stays as it is."; exit 1;; "success,success") break;; esac; sleep 15; done
[ "$D" = "success,success" ] || { echo "The website is still on its way ($D). The engine was not sent: run git push in zeroing-boot when it is live."; exit 1; }
cd "$B" && git push -q && echo "engine: sent after the website"; cd "$S"
# The Other Details on its own address: rebuilt from the same words when its folder is here (git clone github.com/zeroingindia-png/theotherdetails.com beside this one)
T="$B/../theotherdetails.com"; if [ -d "$T/.git" ]; then cd "$S" && python3 build.py >/dev/null 2>&1 && python3 tools/tod_site.py /tmp/tod-out && cd "$T" && git pull -q && find . -mindepth 1 -maxdepth 1 ! -name .git ! -name .github ! -name README.md -exec rm -rf {} + && cp -r /tmp/tod-out/. . && git add -A && (git diff --cached --quiet || (git commit -qm "$M" && git push -q)) && echo "theotherdetails.com: sent"; cd "$S" && git checkout -q -- . ; fi
