"""After each publish: is the live site the one we just built? Compares it file by file and says what is old or missing.
Then it checks the doors: the front page, Boot, the app and The Other Details must all show the newest issue and the same cover.
   python3 tools/live_same.py /path/to/built/public"""
import concurrent.futures as cf, hashlib, json, pathlib, random, re, sys, time, urllib.error, urllib.request
ROOT = pathlib.Path(sys.argv[1]).resolve(); SITE, TOD = "https://zeroingnow.com/", "https://theotherdetails.com/"
MANY = ("boot/guides/", "boot/brands/", "boot/india/", "boot/names/", "app/t/", "app/from/", "boot/hi/", "app/hi/")   # thousands of like pages: a few of each is enough
MINUTES = 14   # copies in between may keep a file for ten minutes


def get(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "ZeroingSiteCheck/2 (+https://zeroingnow.com)"}), timeout=60) as r: return r.read()
    except (urllib.error.URLError, OSError): return b""


def pick():
    few, rest = {}, []
    for f in sorted(p.relative_to(ROOT).as_posix() for p in ROOT.rglob("*") if p.is_file()):
        g = next((m for m in MANY if f.startswith(m)), None)
        if f.endswith((".apk", ".aab", ".nojekyll", "CNAME", "_headers", "_redirects")): continue
        if g and f.endswith(".html"): few.setdefault(g, []).append(f)
        elif (ROOT / f).stat().st_size < 12e6: rest.append(f)
    return rest + [f for v in few.values() for f in random.Random(time.time()).sample(v, min(25, len(v)))]


def same(f): return hashlib.sha256(get(SITE + urllib.request.quote(f))).digest() == hashlib.sha256((ROOT / f).read_bytes()).digest()


def doors():
    """What each place shows now: (issue, picture)."""
    see = {"front page": SITE, "Boot": SITE + "boot/", "the app": SITE + "app/few.js"}; out, bad = {}, []
    for name, u in see.items():
        t = get(u).decode("utf-8", "replace"); m = re.search(r"door-(issue-\d+)\.webp\?v=(\w+)", t); out[name] = m.groups() if m else None
    if len(set(out.values())) != 1 or None in out.values(): bad.append(f"the doors to the magazine don't agree: {out}")
    i, v = next((x for x in out.values() if x), ("", ""))
    if i and hashlib.sha256(get(f"{SITE}magazine/img/door-{i}.webp")).hexdigest()[:8] != v: bad.append("the door's picture is an old one")
    t = get(TOD).decode("utf-8", "replace"); m = re.search(r'class="pic" data-to="/(issue-\d+)"[^>]*><img src="/([^"]+)"', t.replace("\n", " ")) or re.search(r'data-to="/(issue-\d+)".*?<img src="/([^"]+)"', t, re.S)
    if not m: bad.append("The Other Details: no cover found on its front page")
    else:
        if i and m[1] != i: bad.append(f"The Other Details opens on {m[1]}, the doors show {i}")
        if hashlib.sha256(get(TOD + m[2])).digest() != hashlib.sha256((ROOT / "magazine" / m[2]).read_bytes()).digest(): bad.append(f"The Other Details shows an old {m[2]}")
    return bad


def main():
    left, end = pick(), time.time() + MINUTES * 60; print(f"{len(left)} files to compare")
    while left:
        with cf.ThreadPoolExecutor(16) as ex: left = [f for f, ok in zip(left, ex.map(same, left), strict=True) if not ok]
        if not left or time.time() > end: break
        print(f"{len(left)} not there yet, looking again in a minute: {left[:4]}"); time.sleep(60)
    bad = [f"old or missing: {f}" for f in left]
    for k in range(3):
        d = doors()
        if not d: break
        if k < 2: time.sleep(60)
    bad += d
    for b in bad[:60]: print("::error::" + b)
    print(json.dumps({"old": len(left), "doors": "same everywhere" if not d else d})); sys.exit(bool(bad))


if __name__ == "__main__": main()
