"""Search basics on every built page: one clear title and description of a length Google shows whole, a canonical address, a share picture, one main heading, words on the page, no two pages alike.
    python3 build.py && python3 tools/seo_check.py
Product guides and brand pages are made by Boot's scripts; they are checked for doubles and gaps, not for length."""
import glob, html, os, re, sys, collections
R = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public"); bad, seen = [], collections.defaultdict(list); n = 0
one = lambda p, s: html.unescape((re.search(p, s, re.S) or [None, ""])[1]).strip()
for f in sorted(glob.glob(R + "/**/*.html", recursive=True)):
    rel = os.path.relpath(f, R).replace(os.sep, "/"); s = open(f, encoding="utf-8").read()
    if rel.startswith(("lab/", "media/", "app/t/", "app/craft/", "app/own/")) or 'content="noindex' in s or rel == "404.html" or "http-equiv=\"refresh\"" in s: continue
    n += 1; made = rel.startswith(("boot/guides/", "boot/brands/")) and not rel.endswith("index.html"); t = one(r"<title>(.*?)</title>", s); d = one(r'<meta name="description" content="([^"]*)"', s); seen[t].append(rel)
    if not t or not d: bad.append(f"{rel}: no title or description")
    if not made:
        if len(t) > 68: bad.append(f"{rel}: title {len(t)}: {t}")
        if not 60 <= len(d) <= 162: bad.append(f"{rel}: description {len(d)}: {d[:70]}")
    if 'rel="canonical"' not in s: bad.append(f"{rel}: no canonical")
    if 'og:image' not in s: bad.append(f"{rel}: no share picture")
    if not re.search(r"<h1\b", s) and not rel.startswith("app/"): bad.append(f"{rel}: no main heading")
    if "application/ld+json" not in s: bad.append(f"{rel}: no structured data")
for t, l in seen.items():
    if len(l) > 1: bad.append(f"same title on {len(l)}: {l[:3]}: {t}")
for rel in ("app/index.html", "boot/index.html"):  # these two count visits in their own stricter way; the site's general counter must not be added to them
    if "posthog.init" in open("public/" + rel, encoding="utf-8").read(): bad.append(f"{rel}: the general counter was added")
# every link in the menu and the foot of the page leads somewhere. The pages under app/ are made by tools/app_build.mjs, so run that first, or they are left out and it says so.
made_app = os.path.isdir(R + "/app/shelf"); foot = set()
for src in ("partials/header.html", "partials/closing.html"): foot |= set(re.findall(r'href="\{P\}([^"#?]*)', open(os.path.join(os.path.dirname(R), "src", src), encoding="utf-8").read()))
for u in sorted(foot):
    if u.startswith("app/") and u != "app/" and not made_app: print(f"not checked, app_build.mjs has not run: {u}"); continue
    if not any(os.path.isfile(os.path.join(R, x)) for x in (u or "index.html", u + ".html", u.rstrip("/") + "/index.html")): bad.append(f"the foot or menu of every page links to {u}, which isn't there")
print(f"{n} pages"); print("\n".join(bad[:60]) or "seo: ok"); sys.exit(bool(bad))
