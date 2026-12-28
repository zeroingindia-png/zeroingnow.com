"""A wider SEO check than seo_check.py: every page and every sitemap. python3 tools/seo_deep.py"""
# the things a wider reading found on 28 December 2026, so they can't come back
import glob as _g, os as _o, re as _r
_P = _o.path.join(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__))), "public"); _bad, _seen, _t = [], {}, 0
_maps = "".join(open(f, encoding="utf-8").read() for f in _g.glob(_P + "/**/sitemap*.xml", recursive=True)); _urls = _r.findall(r"<loc>([^<]*)", _maps)
for _f in _g.glob(_P + "/**/*.html", recursive=True):
    _rel = _o.path.relpath(_f, _P); _h = open(_f, encoding="utf-8").read(); _head = _h.split("</head>")[0]; _no = bool(_r.search(r'name="robots" content="noindex', _head))
    _c = (_r.search(r'rel="canonical" href="([^"]+)"', _head) or [0, ""])[1]
    if _no and _c and _c in _urls: _bad.append(f"{_rel}: kept from Google, yet in a sitemap")
    if _r.search(r'og:image" content="https?://[^"]*https?://', _head): _bad.append(f"{_rel}: broken share picture address")
    if _no or not _c: continue
    _ti = (_r.search(r"<title>(.*?)</title>", _head, _r.S) or [0, ""])[1]
    if _c.startswith("https://zeroingnow.com"):
        if _ti in _seen: _bad.append(f"{_rel}: same title as {_seen[_ti]}")
        _seen[_ti] = _rel; _t += 1
        if len(_ti.replace("&amp;", "&").replace("&#39;", "'").replace("&quot;", '"')) > 66: _bad.append(f"{_rel}: title of {len(_ti)}: {_ti}")
    if '"FAQPage"' in _head: _bad.append(f"{_rel}: check that every question in the data is on the page")
print(f"{_t} pages open to Google, {len(set(_urls))} addresses in sitemaps, {len(_bad)} to fix"); print("\n".join(_bad[:40]))
