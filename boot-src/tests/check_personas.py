"""Fail the build if any simulated user hits a dead end."""
import json, sys
with open("tests/persona_results.json") as fh:
    R = json.load(fh)
shop = [r for r in R if r["type"] in ("shopper", "overseas")]
found = [r for r in R if r["type"] == "founder"]
bad = [r["id"] for r in shop if r["results"] == 0] + [r["id"] for r in found if not r["ran"]]
print(f"shoppers served {sum(r['results']>0 for r in shop)}/{len(shop)} · founders served {sum(r['ran'] for r in found)}/{len(found)}")
sys.exit(1 if bad else 0)
