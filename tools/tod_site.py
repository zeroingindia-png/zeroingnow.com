#!/usr/bin/env python3
"""theotherdetails.com: the magazine and the lab's studies on their own address, made from the pages build.py has just written.
python3 tools/tod_site.py <out folder>. The words live in one place (src/magazine, src/research); this only changes the frame, the links and the address."""
import html, json, os, re, shutil, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tod_front
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = os.path.join(R, "public"); O = os.path.abspath(sys.argv[1]); Z, T = "https://zeroingnow.com/", "https://theotherdetails.com/"
shutil.rmtree(O, ignore_errors=True); os.makedirs(O + "/lab"); rd = lambda f: open(f, encoding="utf-8").read()
def wr(f, s):
    if f.endswith((".html", ".css")): s = s.replace('"Instrument Serif"', "TS").replace("Instrument Serif,", "TS,"); s = s.replace("</head>", "<style>" + tod_front.FACE + '.takes li{font:500 1.24rem/1.45 "Anek Latin",TA,sans-serif!important}</style></head>', 1) if f.endswith(".html") else s   # one set of type on every page
    os.makedirs(os.path.dirname(f) or ".", exist_ok=True); open(f, "w", encoding="utf-8").write(s)

HEAD = '''<header class="th"><a class="th-l" href="/" aria-label="The Other Details, front page"><img src="/img/tod-ink.webp" alt="The Other Details" width="1200" height="185"></a><nav aria-label="Main"><a href="/#issues">Issues</a><a href="/next">Next</a><a href="/lab/">Studies</a><a href="/counts">Crafts</a><a href="/#letter">Letter</a></nav></header>'''
FOOT = f'''<footer class="tf"><img src="/img/tod-white.webp" alt="The Other Details" width="1200" height="185" loading="lazy"><p>A magazine about the things around us, who makes them, and what the page doesn't say. Free to read.</p>
<div class="tf-r"><a class="tf-z" href="{Z}?utm_source=theotherdetails"><svg viewBox="0 0 1373 1002" width="44" height="32" aria-hidden="true"><path fill="#c9483c" fill-rule="evenodd" d="{rd(R + "/src/logo_path.txt").strip()}"/></svg><span>Published by Zeroing</span></a>
<nav aria-label="More"><a href="{Z}app/?from=theotherdetails">Things made in India</a><a href="{Z}boot/">Check a product with Boot</a><a href="/lab/#lead">Send us a detail</a><a href="https://www.instagram.com/theotherdetails/" rel="noopener">Instagram</a><a href="https://www.youtube.com/@zeroingnow" rel="noopener">YouTube</a><a href="/feed.xml">Feed</a><a href="{Z}legal#privacy">Privacy</a><a href="{Z}contact">Contact</a></nav></div>
<p class="tf-s">© 2026 Zero India, New Delhi. Numbers belong to the sources beside them. When a brand is ours or works with us, the page says so.</p></footer>'''
CSS = '''<style>.mg .mg-mast img{display:none}.tnext em{font:400 1.08rem/1.45 "Anek Latin",TA,sans-serif!important}.mg .mg-cover .mg-mast{padding-top:clamp(20px,4vh,40px)}.th{position:absolute;z-index:30;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;gap:20px;padding:18px clamp(18px,4vw,56px)}.th-l img{width:min(210px,46vw);height:auto;display:block}.th nav,.tf nav{display:flex;flex-wrap:wrap;gap:8px 22px}.th a{color:inherit;text-decoration:none;font-weight:500}.th nav a{padding:10px 0}.th nav a:hover,.tf a:hover{text-decoration:underline;text-underline-offset:5px}body{padding-top:76px}.th{color:#24211d}@media(max-width:700px){.th{flex-wrap:wrap;gap:4px 20px;padding-block:16px 6px}.th nav{width:100%;justify-content:space-between;gap:0}body{padding-top:102px}}.tf{background:#1b1511;color:#e9e1d3;padding:clamp(48px,7vw,96px) clamp(18px,4vw,56px)}.tf>img{display:block;width:min(560px,100%);height:auto;margin:0 0 26px}.ambient{display:none!important}.tf p{margin:0;max-width:44ch;line-height:1.55}.tf-r{display:flex;flex-wrap:wrap;justify-content:space-between;gap:28px;margin:34px 0;padding-top:28px;border-top:1px solid rgba(233,225,211,.2)}.tf a{color:inherit;text-decoration:none}.tf nav a{padding:8px 0}.tf-z{display:flex;align-items:center;gap:12px;font-weight:600}.tf-s{font-size:.86rem;opacity:.7}.wm,.watermark,.stamp{display:none}.tnext{display:grid;grid-template-columns:minmax(110px,220px) 1fr;gap:clamp(20px,4vw,56px);align-items:center;padding:clamp(40px,6vw,84px) clamp(18px,4vw,56px);background:#ece4d6;color:#1b1511;text-decoration:none!important;border:0!important}.tnext img{width:100%;height:auto;border-radius:3px;box-shadow:0 24px 40px -26px rgba(27,21,17,.8)}.tnext small{display:block;font-size:1rem;color:#6a6154}.tnext b{display:block;font:italic 400 clamp(1.9rem,4.4vw,3.6rem)/1.04 "Instrument Serif",Georgia,serif;margin:4px 0 10px}.tnext em{font-style:normal;display:block;max-width:46ch;line-height:1.5}.tnext:hover b{color:#a92c22}@media(max-width:560px){.tnext em{display:none}}</style>'''

def link(u, lab):
    """One address on a page, seen from the magazine's own site."""
    if u == "/" or re.match(r"(https?:|mailto:|tel:|#|data:|/[^/])", u) and not u.startswith((Z + "magazine", Z + "the-other-details", Z + "feed.xml")): return u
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
    s = re.sub(r"<script>/\*home\*/.*?</script>", "", s); s = re.sub(r'<div class="overlay" id="overlay" hidden>.*?</nav>.*?</div>\s*(?=<)', "", s, count=1, flags=re.S) if not lab else s   # Zeroing's own menu has no button here
    I = '<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">'
    s = re.sub(r'<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>\s*', "", s).replace("</head>", I + "</head>", 1)
    # the address in canonical, sharing tags and structured data
    s = s.replace(Z + "fonts/site.css", "/fonts/site.css").replace(Z + "the-other-details/", T + "lab/").replace(Z + "magazine/", T).replace(Z + "feed.xml", T + "feed.xml")
    return s
n = 0; urls = []
sys.path.insert(0, os.path.join(R, "tools")); sys.path.insert(0, R); os.chdir(R); import build, tod_front, tod_next
def more(slug):   # the end of every study: one more question, and a way to pass this one on
    import lab_pages; k = [x[0] for x in lab_pages.INDEX]
    if slug not in k: return ""
    u, im, q, a = lab_pages.INDEX[(k.index(slug) + 1) % len(k)]
    return f'''<section class="tm"><style>.tm{{background:#1b1511;color:#efe7d9;display:grid;font:400 1.12rem/1.5 "Anek Latin",TA,system-ui,sans-serif}}.tm *{{box-sizing:border-box}}.tm .im{{display:block;overflow:hidden;position:relative}}.tm img{{width:100%;height:100%;object-fit:cover;aspect-ratio:3/2;display:block;transition:transform .8s cubic-bezier(.2,.7,.2,1)}}.tm .im:hover img{{transform:scale(1.03)}}.tm>div{{padding:clamp(34px,5vw,80px) clamp(20px,4.4vw,72px);align-self:center}}.tm h2{{font:400 clamp(2rem,3.6vw,3.5rem)/1.06 TS,"General Sans",system-ui,sans-serif;letter-spacing:-.025em;margin:6px 0 0;text-wrap:balance;color:inherit}}.tm p{{margin:0;color:#c9beac}}.tm h2+p{{margin-top:16px;max-width:36ch}}.tm .ac{{display:flex;flex-wrap:wrap;gap:12px 26px;align-items:center;margin-top:28px}}.tm .go{{display:inline-flex;align-items:center;min-height:52px;padding:0 26px;border-radius:99px;background:#efe7d9;color:#1b1511!important;text-decoration:none;font-weight:600}}.tm .go:hover{{background:#ee8573}}.tm button{{background:none;border:0;color:inherit;font-family:inherit;font-size:1.06rem;font-weight:500;text-decoration:underline;text-underline-offset:5px;min-height:48px;padding:0;cursor:pointer}}.tm :focus-visible{{outline:3px solid #ee8573;outline-offset:4px}}@media(min-width:900px){{.tm{{grid-template-columns:1fr 1fr;min-height:480px}}.tm img{{position:absolute;inset:0;aspect-ratio:auto}}}}</style><a class="im" href="/lab/{u}" tabindex="-1" aria-hidden="true"><img src="/lab/media/{im}.jpg" alt="" width="1200" height="800" loading="lazy"></a><div><p>One more question</p><h2>{html.escape(q)}</h2><p>{html.escape(a)}</p><div class="ac"><a class="go" href="/lab/{u}">Read this one</a><button type="button">Send this page to someone</button></div></div><script>document.querySelector(".tm button").onclick=async function(){{const u=location.href.split(/[?#]/)[0],t=document.title.split(" · ")[0];try{{if(navigator.share)await navigator.share({{title:t,url:u}});else{{await navigator.clipboard.writeText(t+" "+u);this.textContent="Link copied"}}}}catch(e){{}}}}</script></section>'''
def ending(s, slug):
    b = more(slug); return s if not b else s.replace("</main>", b + "</main>", 1) if "</main>" in s else s.replace("<footer", b + "<footer", 1)
def onward(slug):
    k = [x["slug"] for x in build.ISSUES].index(slug); x = build.ISSUES[(k + 1) % len(build.ISSUES)]
    return f'<a class="tnext" href="/{x["slug"]}"><img src="/{x["cover"]}" alt="" loading="lazy" width="1200" height="1560"><span><small>Read next, issue {x["n"]}</small><b>{html.escape(x["title"])}</b><em>{html.escape(x["dek"])}</em></span></a>'
for f in sorted(os.listdir(P + "/magazine")):
    if f.endswith(".html"):
        s = page(rd(f"{P}/magazine/{f}"), 0)
        if f == "index.html": hd, css, main, js = tod_front.front(s, FOOT); nx = tod_next.page(hd.replace("</head>", CSS.replace("body{padding-top:76px}", "")), HEAD, FOOT, tod_front.CSS); s = hd.replace("</head>", CSS.replace("body{padding-top:76px}", "") + css + "</head>") + '<body class="tx">' + HEAD + main + FOOT + js + "</body></html>\n"
        elif f.startswith("issue-"): s = s.replace("</article>", onward(f[:-5]) + "</article>", 1)
        wr(f"{O}/{f}", s); urls.append(T + ("" if f == "index.html" else f[:-5])); n += 1
        if f == "index.html" and nx:
            wr(O + "/next.html", nx); urls.append(T + "next"); n += 1
            for q in tod_next.ahead(): wr(f"{O}/{q['slug']}.ics", tod_next.ics(q))
    if f.startswith("crafts."): shutil.copy(f"{P}/magazine/{f}", O)
shutil.copytree(P + "/magazine/img", O + "/img"); shutil.copytree(R + "/src/tod-fonts", O + "/fonts"); shutil.copytree(P + "/fonts", O + "/fonts", dirs_exist_ok=True)
for k, m in tod_front.PICS.items(): m.save(f"{O}/{k}", quality=80)
for r, _, F in os.walk(P + "/the-other-details"):
    for f in F:
        a = os.path.join(r, f); b = O + "/lab/" + os.path.relpath(a, P + "/the-other-details")
        if f.endswith(".html"): wr(b, ending(page(rd(a), 1), f[:-5])); n += 1; urls += [] if 'content="noindex"' in rd(a) else [T + "lab/" + ("" if f == "index.html" else f[:-5])]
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
