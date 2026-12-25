#!/usr/bin/env python3
"""theotherdetails.com: the magazine and the lab's studies on their own address, made from the pages build.py has just written.
python3 tools/tod_site.py <out folder>. The words live in one place (src/magazine, src/research); this only changes the frame, the links and the address."""
import html, json, os, re, shutil, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = os.path.join(R, "public"); O = os.path.abspath(sys.argv[1]); Z, T = "https://zeroingnow.com/", "https://theotherdetails.com/"
shutil.rmtree(O, ignore_errors=True); os.makedirs(O + "/lab"); rd = lambda f: open(f, encoding="utf-8").read()
def wr(f, s): os.makedirs(os.path.dirname(f) or ".", exist_ok=True); open(f, "w", encoding="utf-8").write(s)

HEAD = '''<header class="th"><a class="th-l" href="/" aria-label="The Other Details, front page"><img src="/img/tod-ink.webp" alt="The Other Details" width="1200" height="185"></a><nav aria-label="Main"><a href="/">Issues</a><a href="/lab/">Studies</a><a href="/counts">Crafts, counted</a><a href="https://zeroingnow.com/letter/">The letter</a></nav></header>'''
FOOT = f'''<footer class="tf"><img src="/img/tod-white.webp" alt="The Other Details" width="1200" height="185" loading="lazy"><p>A magazine about the things around us, who makes them, and what the page doesn't say. Free to read.</p>
<div class="tf-r"><a class="tf-z" href="{Z}?utm_source=theotherdetails" aria-label="Zeroing"><svg viewBox="0 0 1373 1002" width="44" height="32" aria-hidden="true"><path fill="#c9483c" fill-rule="evenodd" d="{rd(R + "/src/logo_path.txt").strip()}"/></svg><span>Published by Zeroing</span></a>
<nav aria-label="More"><a href="{Z}app/?from=theotherdetails">Things made in India</a><a href="{Z}boot/">Check a product with Boot</a><a href="/lab/#lead">Send us a detail</a><a href="https://www.instagram.com/theotherdetails/" rel="noopener">Instagram</a><a href="https://www.youtube.com/@zeroingnow" rel="noopener">YouTube</a><a href="/feed.xml">Feed</a><a href="{Z}legal#privacy">Privacy</a><a href="{Z}contact">Contact</a></nav></div>
<p class="tf-s">© 2026 Zero India, New Delhi. Numbers belong to the sources beside them. When a brand is ours or works with us, the page says so.</p></footer>'''
CSS = '''<style>.th{position:absolute;z-index:30;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;gap:20px;padding:18px clamp(18px,4vw,56px)}.th-l img{width:min(210px,46vw);height:auto;display:block}.th nav,.tf nav{display:flex;flex-wrap:wrap;gap:8px 22px}.th a{color:inherit;text-decoration:none;font-weight:500}.th nav a{padding:10px 0}.th nav a:hover,.tf a:hover{text-decoration:underline;text-underline-offset:5px}body{padding-top:76px}.th{color:#24211d}@media(max-width:700px){.th nav a:nth-child(n+3){display:none}.th nav{gap:16px}}.tf{background:#1b1511;color:#e9e1d3;padding:clamp(48px,7vw,96px) clamp(18px,4vw,56px)}.tf>img{width:min(560px,100%);height:auto}.tf p{max-width:44ch;line-height:1.55}.tf-r{display:flex;flex-wrap:wrap;justify-content:space-between;gap:28px;margin:34px 0;padding-top:28px;border-top:1px solid rgba(233,225,211,.2)}.tf a{color:inherit;text-decoration:none}.tf nav a{padding:8px 0}.tf-z{display:flex;align-items:center;gap:12px;font-weight:600}.tf-s{font-size:.86rem;opacity:.7}.wm,.watermark,.stamp{display:none}</style>'''

def link(u, lab):
    """One address on a page, seen from the magazine's own site."""
    if re.match(r"(https?:|mailto:|tel:|#|data:|/[^/])", u) and not u.startswith((Z + "magazine", Z + "the-other-details", Z + "feed.xml")): return u
    u = u.replace(Z, "../")
    if u.startswith("../magazine"): v = "/" + u[11:].lstrip("/")
    elif u.startswith("../the-other-details"): v = "/lab/" + u[20:].lstrip("/")
    elif u == "../feed.xml": v = "/feed.xml"
    elif u.startswith("../"): v = Z + u[3:]
    else: v = ("/lab/" if lab else "/") + u.removeprefix("./")
    return re.sub(r"\.html(?=$|#|\?)", "", v).replace("/index", "/") if not v.startswith("http") else v
def page(s, lab):
    s = re.sub(r"<header\b.*?</header>", lambda m: "" if lab else HEAD, s, count=1, flags=re.S) if not lab else re.sub(r'<a href="\.\./" class="chip[^>]*>.*?</a>', '<a href="/" class="chip no-underline tod-back"><span class="tod-long">The magazine</span><img class="tod-short" src="/icon-192.png" alt="The magazine" width="22" height="22"></a>', s, count=1, flags=re.S)
    s = re.sub(r'<script src="/(?:hi|consent|boot/console)\.js"[^>]*></script>\s*', "", s); s = re.sub(r'<div data-console="[^"]*"></div>', "", s)
    if not lab: s = re.sub(r'<section class="field f-kajal join" id="join">.*?</section>', lambda m: FOOT, s, flags=re.S); s = s.replace("</head>", CSS + "</head>", 1)
    s = re.sub(r'(\s(?:href|src|poster|action)=")([^"]*)(")', lambda m: m[1] + html.escape(link(html.unescape(m[2]), lab)) + m[3], s); s = re.sub(r"url\((['\"]?)(img/[^)'\"]+)", r"url(\1/\2", s)
    s = re.sub(r"<script>/\*home\*/.*?</script>", "", s)
    I = '<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">'
    s = re.sub(r'<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>\s*', "", s).replace("</head>", I + "</head>", 1)
    # the address in canonical, sharing tags and structured data
    s = s.replace(Z + "the-other-details/", T + "lab/").replace(Z + "magazine/", T).replace(Z + "feed.xml", T + "feed.xml")
    return s
n = 0; urls = []
for f in sorted(os.listdir(P + "/magazine")):
    if f.endswith(".html"): s = page(rd(f"{P}/magazine/{f}"), 0); wr(f"{O}/{f}", s); urls.append(T + ("" if f == "index.html" else f[:-5])); n += 1
    elif f.startswith("crafts."): shutil.copy(f"{P}/magazine/{f}", O)
shutil.copytree(P + "/magazine/img", O + "/img")
for r, _, F in os.walk(P + "/the-other-details"):
    for f in F:
        a = os.path.join(r, f); b = O + "/lab/" + os.path.relpath(a, P + "/the-other-details")
        if f.endswith(".html"): wr(b, page(rd(a), 1)); urls.append(T + "lab/" + ("" if f == "index.html" else f[:-5])); n += 1
        else: os.makedirs(os.path.dirname(b), exist_ok=True); shutil.copy(a, b)
fd = rd(P + "/feed.xml").replace(Z + "magazine/", T).replace(Z + "the-other-details/", T + "lab/").replace(Z + "feed.xml", T + "feed.xml"); wr(O + "/feed.xml", fd)
for f in os.listdir(R + "/src/tod-icons"): shutil.copy(f"{R}/src/tod-icons/{f}", O)   # its own icon: the d and the full stop from its logo
wr(O + "/260309877177dfd9312db44570f87965.txt", "260309877177dfd9312db44570f87965"); wr(O + "/CNAME", "theotherdetails.com\n"); wr(O + "/.nojekyll", ""); wr(O + "/robots.txt", f"User-agent: *\nAllow: /\n\nSitemap: {T}sitemap.xml\n")
def day(u):   # the page's own date, else today
    f = O + "/" + (lambda q: q + "index.html" if q == "" or q.endswith("/") else q + ".html")(u[len(T):]); m = re.search(r'"date(?:Modified|Published)":\s*"(\d{4}-\d\d-\d\d)', rd(f)); return m[1] if m else __import__("datetime").date.today().isoformat()
wr(O + "/sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(f"<url><loc>{u}</loc><lastmod>{day(u)}</lastmod></url>" for u in urls) + "</urlset>")
x = rd(O + "/index.html"); x = re.sub(r"<title>.*?</title>", "<title>Page not found · The Other Details</title><meta name=\"robots\" content=\"noindex\">", x, count=1, flags=re.S); x = re.sub(r'<link rel="canonical"[^>]*>', "", x); wr(O + "/404.html", re.sub(r"<main>.*?</main>", lambda m: '<main><section style="padding:16vh 6vw;max-width:46ch"><h1 style="font:400 clamp(2.6rem,7vw,5rem)/1.05 Georgia,serif">This page has moved, or never was.</h1><p style="font-size:1.2rem"><a href="/" style="text-decoration:underline">Go to the front page</a></p></section>' + FOOT + "</main>", x, flags=re.S))
left = {u for f in urls for u in re.findall(r'(?:href|src)="(/[^"#?]*)', rd(O + "/" + (lambda q: q + "index.html" if q == "" or q.endswith("/") else q + ".html")(f[len(T):])))}
miss = [u for u in sorted(left) if not any(os.path.isfile(O + u + e) for e in ("", ".html", "index.html", "/index.html"))]; print(f"theotherdetails: {n} pages, missing: {miss}"); sys.exit(bool(miss))
