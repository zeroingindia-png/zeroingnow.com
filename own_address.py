"""The Other Details lives at theotherdetails.com. Runs last in build.py: every link, feed and note to search engines names that address.
The copies under /magazine and /the-other-details stay, so old links work, and each tells search engines where its real home is."""
import glob, os, re
Z, T = "https://zeroingnow.com/", "https://theotherdetails.com/"


def there(kind, rest):
    path, tail = re.match(r"([^#?]*)(.*)", rest, re.S).groups(); path = re.sub(r"(^|/)index(\.html)?$", r"\1", path); path = re.sub(r"\.html$", "", path)
    return T + ("lab/" if kind == "the-other-details" else "") + path + tail


def absolute(s):
    return re.sub(re.escape(Z) + r"(magazine|the-other-details)/([^\s\"'<>)\]]*)", lambda m: there(m[1], m[2]), s)


def run(out):
    n = 0
    for f in glob.glob(os.path.join(out, "**", "*.html"), recursive=True):
        rel = os.path.relpath(f, out).replace(os.sep, "/")
        if rel.startswith("boot/") and not rel == "boot/index.html": continue
        s = open(f, encoding="utf-8").read(); t = absolute(s)
        t = re.sub(r'(<a\b[^>]*?\shref=")(?:\.\./)*/?(magazine|the-other-details)/([^"]*)"', lambda m: m[1] + there(m[2], m[3]) + '"', t)
        m = re.match(r"(magazine|the-other-details)/(.*)", rel)       # someone who opens the old copy is taken to the page's own home
        if m and "/*home*/" not in t: t = t.replace("<head>", f"<head><script>/*home*/if(/(^|\\.)zeroingnow\\.com$/.test(location.hostname))location.replace('{there(m[1], m[2])}'+location.search+location.hash)</script>", 1)
        if t != s: open(f, "w", encoding="utf-8").write(t); n += 1
    for f in ("feed.xml", "llms.txt", "llms-full.txt"):
        p = os.path.join(out, f); s = open(p, encoding="utf-8").read(); open(p, "w", encoding="utf-8").write(absolute(s))
    p = os.path.join(out, "sitemap.xml"); s = open(p, encoding="utf-8").read(); s = re.sub(r"  <url><loc>" + re.escape(Z) + r"(?:magazine|the-other-details)/[^<]*</loc>.*?</url>\n", "", s); open(p, "w", encoding="utf-8").write(s)
    print(f"The Other Details: {n} pages now name its own address")
