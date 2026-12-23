"""Check research/brands/*.json against FORMAT.md. Prints problems and totals; exit 1 on any problem."""
import json
import pathlib
import re
import sys
from urllib.parse import urlparse

ROOT = pathlib.Path(__file__).resolve().parent.parent / "research" / "brands"
CATS = {"Skincare", "Hair and body", "Clothing", "Accessories", "Food", "Home", "Stationery", "Toys and kids", "Wellness", "Art and culture", "Experiences and services", "Pets", "Garden", "Music and sport", "Cleaning"}
LOUD = re.compile(r"\b(best|leading|premier|finest|number one|world-class|only brand|cures?|heals?)\b", re.IGNORECASE)


def host(url):
    return urlparse(url).netloc.lower().removeprefix("www.")


def main():
    seen, bad, total = {}, [], 0
    for f in sorted(ROOT.glob("*.json")):
        for r in json.loads(f.read_text()):
            total += 1
            n = r.get("name", "?")
            say = lambda m, n=n, f=f: bad.append(f"{f.name}: {n}: {m}")
            if host(r.get("url", "")) in seen:
                say("duplicate of " + seen[host(r["url"])])
            seen[host(r.get("url", ""))] = n
            if not r.get("url", "").startswith("https://"):
                say("url")
            if r.get("category") not in CATS:
                say("category")
            if re.fullmatch(r"[A-Z]{4,}", n):
                say("name in capitals: write it like every other brand")
            facts = {s.get("fact") for s in r.get("sources", [])}
            for k in ("founded", "founders", "city", "story"):
                if r.get(k) and not any(k in str(x) for x in facts):
                    say(f"no source for {k}")
            if len(r.get("makes", "")) > 90 or len(r.get("story", "")) > 200:
                say("too long")
            if LOUD.search(r.get("makes", "") + " " + r.get("story", "")):
                say("loud word")
            if any(not s.get("href", "").startswith("http") for s in r.get("sources", [])):
                say("source link")
    print(f"{total} brands, {len(bad)} problems")
    print("\n".join(bad))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
