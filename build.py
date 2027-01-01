"""Build the Zeroing site.

    python3 build.py

Writes every page into public/ (what Cloudflare Pages serves) and preview.html
(the home page without its <head>, for Claude previews).
Words, links and photographs live in content/*.json (edited in Pages CMS); write "" for anything not confirmed yet.
Photographs live in public/media/. Keep them under about 500 KB each.
"""
import hashlib, html, json, os, re

import count

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src")
OUT = os.path.join(ROOT, "public")
E = html.escape

CONTENT = os.path.join(ROOT, "content")


def load(name):
    with open(os.path.join(CONTENT, name), encoding="utf-8") as f:
        return json.load(f)


def mf(v):
    """'/media/x.jpg' (as the editor saves it) -> 'x.jpg'."""
    v = (v or "").strip()
    return v.split("media/")[-1] if v else ""


def T(t):
    """Escape text and turn *words* into <em>words</em> (set in the serif italic)."""
    return re.sub(r"\*([^*]+)\*", r"<em>\1</em>", E(t or ""))


def slugify(t):
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")


# ---- everything below comes from content/*.json; edit those files (or use Pages CMS), not this script ----
HOME = load("home.json")
PODCAST = load("podcast.json")
COMMUNITY = load("community.json")
# how many makers Boot has pages on, and how many of them have something on sale today: counted, never typed
_boot = lambda f, k: json.load(open(os.path.join(ROOT, "public", "boot", f), encoding="utf-8"))[k]
KNOWN, SHOWN = len(_boot("brands/brands.json", "brands")), len({i["brand"] for i in _boot("catalog.json", "items") if not i.get("gone")})
SPOTIFY_SHOW = PODCAST.get("spotify_show", "")
YOUTUBE_CHANNEL = PODCAST.get("youtube_channel", "")

TODO = ''   # unknown values are hidden, never shown as a placeholder
COLOURS = ["peepal", "haldi", "genda", "kattha", "neel", "sindoor"]

BRANDS = []
for n, x in enumerate(load("brands.json")):
    d = {"slug": x.get("slug") or slugify(x["name"]), "name": x["name"], "colour": x.get("colour") or COLOURS[n % len(COLOURS)],
         "line": x.get("line", ""), "makes": x.get("makes", ""),
         "idea": [q.strip() for q in (x.get("about") or "").split("\n\n") if q.strip()],
         "role": x.get("role") or "Works with Zeroing", "city": x.get("city", ""), "founder": x.get("founder", ""),
         "sustainability": x.get("sustainability", ""), "nature": x.get("nature", ""), "culture": x.get("culture", ""), "site": (x.get("website") or "").strip(),
         "instagram": (x.get("instagram") or "").strip().lstrip("@"),
         "logo": mf(x["logo"]) if x.get("logo") else "",
         "home": x.get("show_on_home", True),
         "products": [p for p in x.get("products", []) if p.get("name") and p.get("link")],
         "practices": [p for p in x.get("practices", []) if p.get("text")],
         "lane": [(c.get("title", ""), c.get("text", "")) for c in x.get("community", []) if c.get("text")],
         "lane_title": x.get("community_title", "")}
    if x.get("hero_image"):
        d["wordmark" if x.get("hero_is_logo") else "hero"] = (mf(x["hero_image"]), x["name"] + (" logo" if x.get("hero_is_logo") else ""))
    if x.get("hero_video"):
        # silent looping film for the brand hero: portrait file for the 4:5 box, wide file for phones (4:3 box)
        d["hero_video"] = (mf(x["hero_video"]), mf(x.get("hero_video_wide", x["hero_video"])),
                           mf(x.get("hero_video_poster", x.get("hero_image", ""))) if (x.get("hero_video_poster") or x.get("hero_image")) else "")
    if x.get("card_image"):
        d["thumb"] = mf(x["card_image"])
    if x.get("tape_image"):
        d["tape"] = mf(x["tape_image"])
    if x.get("craft"):
        d["craft"] = [(mf(c["image"]), c.get("title", ""), c.get("note", ""), False) for c in x["craft"] if c.get("image")]
        d["craft_title"] = x.get("craft_title") or "How it is made"
        d["craft_line"] = x.get("craft_text", "")
    if x.get("films"):
        d["films"] = [(mf(f["video"]), mf(f.get("poster", "")), f.get("title", ""), f.get("note", "")) for f in x["films"] if f.get("video")]
        d["films_title"] = x.get("films_title") or "Films"
        d["films_line"] = x.get("films_text", "")
    BRANDS.append(d)

EPISODES = [{"slug": "akanksha-sood-singh", "parts": PODCAST["parts"]}]
ON_HOME = [b for b in BRANDS if b["home"]]
HIGHLIGHTS = [(h["time"], h["title"]) for h in PODCAST.get("highlights", [])]
FIELD_PHOTOS = [(mf(f["image"]), f.get("caption", ""), {"wide": "w", "tall": "t"}.get(f.get("shape"), "h"))
                for f in PODCAST.get("field_photos", []) if f.get("image")]


TOLD = count.words(os.path.join(ROOT, "public", "boot", "catalog.json"))  # pages read and what they say, counted at every build
THINGS = TOLD["{THINGS}"]


def read(*parts):
    with open(os.path.join(SRC, *parts), encoding="utf-8") as f:
        return count.put(f.read(), TOLD)


CSS = read("base.css")
JS = read("script.js")
HEADER = read("partials", "header.html")
CLOSING = read("partials", "closing.html")
LOGO = read("logo_path.txt").strip()

HEAD = """<title>{title}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="description" content="{desc}">
<meta name="theme-color" content="#C1272D">
<link rel="icon" href="%%ROOT%%favicon.ico" sizes="32x32"><link rel="icon" href="%%ROOT%%favicon.svg" type="image/svg+xml"><link rel="icon" href="%%ROOT%%icon-192.png" type="image/png" sizes="192x192"><link rel="apple-touch-icon" href="%%ROOT%%apple-touch-icon.png">
<link rel="stylesheet" href="%%ROOT%%fonts/site.css">
<script>document.documentElement.classList.add('js')</script>
<style>
{css}</style>"""

def img(src, alt, P, eager=False):
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    url = src if src.startswith("http") else f"{P}media/{src}"
    return f'<img src="{url}" alt="{E(alt)}" {load} decoding="async">'


def fill(text, P, H, current=""):
    cur = lambda name: ' aria-current="page"' if current == name else ""
    return (text.replace("{P}", P).replace("{H}", H)
                .replace("{SPOTIFY_SHOW}", SPOTIFY_SHOW)
                .replace("{CUR_COMMUNITY}", cur("community"))
                .replace("{CUR_IS}", cur("podcast"))
                .replace("{CUR_JOIN}", cur("join"))
                .replace("{CUR_SHOP}", cur("shop"))
                .replace("{CUR_EXPLORE}", cur("explore"))
                .replace("{CUR_JOURNAL}", cur("journal"))
                .replace("{CUR_MAGAZINE}", cur("magazine"))
                .replace("LOGO", LOGO))


def page(title, desc, main, P, H, current=""):
    head = HEAD.format(title=E(title), desc=E(desc), css=CSS).replace("%%ROOT%%", P)
    body = (HEADER + "\n<main>\n" + main + "\n" + CLOSING + "</main>\n\n<script>\n" + JS + "</script>\n")
    return head, fill(body, P, H, current)


def full_doc(head, body):
    return ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
            '<meta name="google-site-verification" content="I_2Pg3-2TY7JPOtMuB0WfO8n1XlkgRyKxHc2pVj1v-s">\n'
            + counter(body) + head + "\n</head>\n<body>\n" + body + "</body>\n</html>\n")


# Visitor counts with PostHog. Cookieless by default: nothing is stored on the visitor's device, IPs are anonymised,
# and there are no session recordings. Only if a visitor chooses "Remember this device" (z:consent = yes, asked by
# consent.js) does PostHog keep an anonymous ID, so we can see whether people come back. Clicks out to brand shops are
# counted so each brand can get a report.
ANALYTICS = """<script>
!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once unregister identify alias reset opt_in_capturing opt_out_capturing".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
var zc=(function(){try{return localStorage.getItem('z:consent')}catch(e){return null}})(),zo={api_host:'https://eu.i.posthog.com',persistence:zc==='yes'?'localStorage+cookie':'memory',disable_session_recording:true,capture_pageview:true,capture_pageleave:true,autocapture:true};if(zc!=='yes')zo.cookieless_mode='always';
posthog.init('phc_oZqJvbNp6U9eteNHGcXc5b6xcu9NYzqtTNdRsxyW6eSz',zo);
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(a&&a.host&&a.host!==location.host&&window.posthog&&posthog.capture)posthog.capture('outbound_click',{url:a.origin+a.pathname,host:a.host,page:location.pathname});},true);
</script>
"""


def counter(html):
    """The visit counter for one page. Where people write to us (any form but the newsletter's one line) no click is noted by itself: a link there can hold their words.
    A click out to a shop is counted by its address only, never what follows the ?, because a shared message sits there."""
    import re as _re
    return ANALYTICS.replace("autocapture:true", "autocapture:false") if _re.search(r'<form(?![^>]*data-form="newsletter")|<textarea', html) else ANALYTICS


def write(path, text):
    full = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(text)



def lane_html(P):
    stalls = []
    for i, b in enumerate(ON_HOME):
        mark = img(b["logo"], b["name"], P) if b.get("logo") else f'<span class="bname">{E(b["name"])}</span>'
        stalls.append(f'      <li class="stall" style="--i:{i}"><a href="{P}brands/{b["slug"]}.html"><span class="awning" aria-hidden="true"></span>'
                      f'<span class="board">{mark}</span><span class="what">{E(b["makes"] or b["line"])}</span></a></li>')
    n = len(ON_HOME)
    for j in range(3):
        stalls.append(f'      <li class="stall empty" style="--i:{n + j}"><span class="awning" aria-hidden="true"></span>'
                      f'<span class="board"><span class="soon">New in 2026</span></span></li>')
    stalls.append(f'      <li class="stall open" style="--i:{n + 3}"><a href="{P}join.html"><span class="awning" aria-hidden="true"></span>'
                  f'<span class="board"><span class="soon">Yours?</span></span><span class="what">List your brand</span></a></li>')
    return '    <ol class="lane" aria-label="The lane: brands in Zeroing">\n' + "\n".join(stalls) + '\n    </ol>'


AREAS = ["Materials", "Packaging", "Making", "People", "Next step"]
LEVELS = {"founder": "Founder says", "proof": "Proof shared", "checked": "Checked by Zeroing"}


def shop_url_of(b):
    if b["site"]:
        return b["site"], "Visit the shop"
    if b["instagram"]:
        return f"https://www.instagram.com/{b['instagram']}/", "Shop on Instagram"
    return "", ""


def shop_cards(P):
    out = []
    for b in BRANDS:
        url, label = shop_url_of(b)
        head = (f'    <div class="shop-brand">{f'<span class="brand-logo">{img(b["logo"], b["name"] + " logo", P)}</span>' if b.get("logo") else ""}<h2 class="display"><a href="{P}brands/{b["slug"]}.html">{E(b["name"])}</a></h2>'
                f'<p>{E(b["line"])}</p></div>')
        cards = []
        for p in b["products"]:
            pic = (f'<span class="card-img">{img(mf(p["image"]), p["name"], P)}</span>' if p.get("image")
                   else f'<span class="card-img colour" style="background:var(--{b["colour"]})"><span>{E(b["name"][:1])}</span></span>')
            price = f'<span class="price">{E(p["price"])}</span>' if p.get("price") else ""
            cards.append(f'      <a class="product" href="{E(p["link"])}" target="_blank" rel="noopener">{pic}'
                         f'<span class="pbody"><span class="pname">{E(p["name"])}</span>{price}'
                         f'<span class="pgo">Buy on {E(b["name"])} <span aria-hidden="true">&#8599;</span></span></span></a>')
        if not cards and url:
            btn = f'<a class="pill line" href="{url}" target="_blank" rel="noopener">{label} <span class="arr" aria-hidden="true">&#8599;</span></a>'
            cards.append(f'      <div class="product empty"><span class="pbody"><span class="pname">See everything {E(b["name"])} makes on its own shop.</span>{btn}</span></div>')
        prods = ('\n    <div class="products">\n' + "\n".join(cards) + '\n    </div>') if cards else ''
        out.append(f'    <div class="shop-row">\n{head}{prods}\n    </div>')
    return "\n".join(out)


def practices_html(P):
    if sum(1 for b in BRANDS if b["practices"]) < 3:
        return ""
    rows = []
    for b in BRANDS:
        items = "".join(
            f'<li data-area="{E(p.get("area", ""))}"><span class="parea">{E(p.get("area", ""))}</span>'
            f'<span class="ptext">{E(p["text"])}</span>'
            f'<span class="lv lv-{p.get("level", "founder")}">{LEVELS.get(p.get("level", "founder"), LEVELS["founder"])}</span></li>'
            for p in b["practices"])
        if not items:
            continue   # a brand that has not shared its practices is left out of the list
        rows.append(f'    <div class="pbrand"><h3><a href="{P}brands/{b["slug"]}.html">{E(b["name"])}</a></h3><ul>{items}</ul></div>')
    return '    <div class="plist">\n' + "\n".join(rows) + '\n    </div>'


def ig(handle):
    return f'<a href="https://www.instagram.com/{handle}/" target="_blank" rel="noopener">@{handle}</a>' if handle else TODO


def site_link(url):
    return f'<a href="{url}" target="_blank" rel="noopener">{url.replace("https://", "")}</a>' if url else TODO


def brand_links(b, cls="site-chip"):
    out = []
    if b["site"]:
        out.append(f'<a class="{cls} go" href="{b["site"]}" target="_blank" rel="noopener">{b["site"].replace("https://", "")} <span aria-hidden="true">&#8599;</span></a>')
    if b["instagram"]:
        out.append(f'<a class="{cls}" href="https://www.instagram.com/{b["instagram"]}/" target="_blank" rel="noopener">@{b["instagram"]}</a>')
    return "".join(out)


def card_img(b, P):
    # a real photograph if there is a good one, otherwise the brand's own logo; never a cropped strip of artwork
    # every community card shows the brand's own logo, so the brands sit side by side as equals
    if b.get("logo"):
        return f'<span class="card-img logo">{img(b["logo"], b["name"] + " logo", P)}</span>'
    if b.get("hero"):
        return f'<span class="card-img">{img(b.get("thumb") or b["hero"][0], b["hero"][1], P)}</span>'
    return f'<span class="card-img colour" aria-hidden="true"><span>{E(b["name"][0])}</span></span>'


def brand_card(b, P):
    links = brand_links(b)
    return (f'      <article class="brand-card bc-{b["colour"]}">\n'
            f'        {card_img(b, P)}\n'
            f'        <div class="card-body">\n'
            f'          <span class="tag">{E(b["role"])}</span>\n'
            f'          <a class="bname" href="{P}brands/{b["slug"]}.html">{E(b["name"])}</a>\n'
            f'          <span class="bline">{E(b["makes"])}</span>\n'
            f'          <ul class="badges small"><li>Made in India</li><li>Homegrown</li></ul>\n'
            f'          <div class="card-links">{links}</div>\n'
            f'        </div>\n'
            f'      </article>')


SHOWCASE = {
    "indso": ("media/logo-indso.png", "word"),
    "ampor-eyewear": ("media/logo-ampor-eyewear.png", "word"),
    "vedi-kade": ("media/logo-vedi-kade.png", "word"),
}


def home_brand_row(b, P):
    if b["slug"] in SHOWCASE:
        src, kind = SHOWCASE[b["slug"]]
        src = src if kind == "remote" else P + src
        out = b["site"] or (f'https://www.instagram.com/{b["instagram"]}/' if b["instagram"] else "")
        label = b["site"].replace("https://", "").rstrip("/") if b["site"] else (f'@{b["instagram"]}' if b["instagram"] else "")
        go = f'<a class="sc-out" href="{out}" target="_blank" rel="noopener">{E(label)} &#8599;</a>' if out else ""
        return (f'      <li class="sc sc-{kind}"><a class="sc-img" href="{P}brands/{b["slug"]}.html" aria-label="{E(b["name"])}"><img src="{src}" alt="{E(b["name"])}: {E(b["makes"])}" loading="lazy" decoding="async"{(" onerror=" + chr(34) + "this.onerror=null;this.src='" + P + "media/logo-" + b["slug"] + ".png';this.style.objectFit='contain';this.style.padding='18%'" + chr(34)) if kind == "remote" and b.get("logo") else ""}></a>'
                f'<div class="sc-meta"><a class="sc-name" href="{P}brands/{b["slug"]}.html">{E(b["name"])}</a><span>{E(b["makes"])}</span>{go}</div></li>')
    if b.get("logo"):
        thumb = f'<span class="thumb logo">{img(b["logo"], "", P)}</span>'
    elif b.get("hero"):
        thumb = f'<span class="thumb">{img(b.get("thumb") or b["hero"][0], "", P)}</span>'
    elif b.get("wordmark"):
        thumb = f'<span class="thumb word">{img(b["wordmark"][0], "", P)}</span>'
    elif b.get("tape"):
        thumb = f'<span class="thumb word" style="background:var(--haldi)">{img(b["tape"], "", P)}</span>'
    else:
        thumb = '<span class="thumb blank"></span>'
    out = b["site"] or (f'https://www.instagram.com/{b["instagram"]}/' if b["instagram"] else "")
    label = b["site"].replace("https://", "") if b["site"] else (f'@{b["instagram"]}' if b["instagram"] else "")
    what = (f'<a class="site-chip" href="{out}" target="_blank" rel="noopener">{label} <span aria-hidden="true">&#8599;</span></a>'
            if out else '')
    return (f'      <li>{thumb}<a class="name" href="{P}brands/{b["slug"]}.html">{E(b["name"])}<small>{E(b["makes"])}</small></a>{what}</li>')


def craft_reel(items, title, line, P):
    figs = []
    for src, t, note, wide in items:
        figs.append(f'        <figure class="craft-item{" wide" if wide else ""}"><div class="photo">{img(src, t + ". " + note, P)}</div>'
                    f'<figcaption><b>{E(t)}</b><span>{E(note)}</span></figcaption></figure>')
    return f"""  <section class="craft" id="craft">
    <div class="craft-head">
      <h2 class="display">{E(title)}</h2>
      <p>{line}</p>
    </div>
    <div class="craft-track" tabindex="0" role="region" aria-label="{E(title)}">
{chr(10).join(figs)}
    </div>
  </section>
"""


def films_block(items, title, line, P):
    figs = []
    for vid, poster, t, note in items:
        figs.append(f'        <figure class="film-item"><div class="film-frame"><video controls playsinline preload="none"'
                    + (f' poster="{P}media/{poster}"' if poster else '')
                    + f' aria-label="{E(t)}"><source src="{P}media/{vid}" type="video/mp4"></video></div>'
                    f'<figcaption><b>{E(t)}</b><span>{E(note)}</span></figcaption></figure>')
    return f"""  <section class="films" id="films">
    <div class="craft-head">
      <h2 class="display">{E(title)}</h2>
      <p>{E(line)}</p>
    </div>
    <div class="films-track" tabindex="0" role="region" aria-label="{E(title)}, films">
{chr(10).join(figs)}
    </div>
  </section>
"""


FOCUS = [("nature", "Nature"), ("culture", "Culture"), ("sustainability", "Sustainability")]


def focus_block(b):
    # only what the founder has confirmed; nothing at all if nothing is confirmed
    cells = "".join(
        f'<div class="fc fc-{k}"><span class="fk">{t}</span><p>{E(b[k])}</p></div>' for k, t in FOCUS if b.get(k))
    return (f'<h3 class="sub">Where {E(b["name"])} stands</h3>\n        <div class="focus">{cells}</div>') if cells else ''


def focus_table(P):
    # brands with nothing confirmed are left out, and so are columns nobody has filled
    brands = [b for b in ON_HOME if any(b.get(k) for k, _ in FOCUS)]
    cols = [(k, t) for k, t in FOCUS if any(b.get(k) for b in brands)]
    if not brands or not cols:
        return ''
    head = "".join(f'<th scope="col">{t}</th>' for _, t in cols)
    rows = "".join(
        f'<tr><th scope="row"><a href="{P}brands/{b["slug"]}.html">{E(b["name"])}</a></th>'
        + "".join(f'<td data-label="{t}">{E(b[k])}</td>' if b.get(k) else '<td class="empty"></td>' for k, t in cols) + '</tr>'
        for b in brands)
    return ('<h3 class="steps-title">What each brand tells us</h3>\n    '
            f'<div class="focus-wrap"><table class="focus-table"><thead><tr><th scope="col">Brand</th>{head}</tr></thead><tbody>{rows}</tbody></table></div>')


def brand_main(b, P="../"):
    idea = "\n".join(f"        <p>{E(p)}</p>" for p in b["idea"])
    if b["site"]:
        shop_url, shop_label, nav_label = b["site"], f'Visit {E(b["site"].replace("https://", ""))}', "Visit"
    elif b["instagram"]:
        shop_url, shop_label, nav_label = f'https://www.instagram.com/{b["instagram"]}/', f'@{E(b["instagram"])} on Instagram', "Instagram"
    else:
        shop_url = shop_label = nav_label = ""
    shop_btn = (f'<a class="pill solid" href="{shop_url}" target="_blank" rel="noopener">{shop_label} <span class="arr" aria-hidden="true">&#8599;</span></a>'
                if shop_url else '')
    ig_btn = (f'<a class="pill line" href="https://www.instagram.com/{b["instagram"]}/" target="_blank" rel="noopener">@{b["instagram"]}</a>'
              if b["site"] and b["instagram"] else "")
    if b.get("hero"):
        # photo-led: the logo is the heading, the photograph sits beside it
        photo = f'<div class="hero-photo">{img(b["hero"][0], b["hero"][1], P, eager=True)}</div>'
        if b.get("hero_video"):
            tall, wide, poster = b["hero_video"]
            photo = (f'<div class="hero-photo hero-video"><video autoplay muted loop playsinline preload="metadata" aria-hidden="true" tabindex="-1"'
                     + (f' poster="{P}media/{poster}"' if poster else '') + '>'
                     f'<source src="{P}media/{wide}" type="video/mp4" media="(max-width: 900px)">'
                     f'<source src="{P}media/{tall}" type="video/mp4"></video>'
                     '<script>(function(v){if(matchMedia("(prefers-reduced-motion: reduce)").matches){v.removeAttribute("autoplay");v.pause()}})(document.currentScript.previousElementSibling)</script></div>')
        title = (f'<h1 class="display brand-mark">{img(b["logo"], b["name"], P, eager=True)}</h1>' if b.get("logo")
                 else f'<h1 class="display">{E(b["name"])}</h1>')
        cls = ""
    elif b.get("logo"):
        # logo-led: no weak photograph, the brand's own mark on a clean panel
        photo = f'<div class="hero-photo logo">{img(b["logo"], b["name"] + " logo", P, eager=True)}</div>'
        title, cls = f'<h1 class="display">{E(b["name"])}</h1>', " logo-led"
    else:
        photo, cls = "", " no-photo"
        title = f'<h1 class="display">{E(b["name"])}</h1>'
    craft = craft_reel(b["craft"], b["craft_title"], E(b["craft_line"]), P) if b.get("craft") else ""
    films = films_block(b["films"], b["films_title"], b["films_line"], P) if b.get("films") else ""
    others = [o for o in BRANDS if o["slug"] != b["slug"]]
    nxt = "\n".join(
        f'      <li><a href="{o["slug"]}.html"><span class="name">{E(o["name"])}</span><span>{E(o["makes"])}</span></a></li>'
        for o in others)
    focus = focus_block(b)
    has_story = bool(b["idea"] or focus)
    about_title = "About" if has_story else "At a glance"
    lane = ""
    if b["lane"]:
        cells = "\n".join(f'      <li><span class="lane-n">{i:02d}</span><b>{E(t)}</b><p>{E(x)}</p></li>' for i, (t, x) in enumerate(b["lane"], 1))
        lane = f"""  <section class="field f-neel auto" id="lane">
    <div class="case-head">
      <h2 class="display">{E(b["lane_title"] or "For the other brands")}</h2>
      <p>What {E(b["name"])} does for the brands beside it.</p>
    </div>
    <ol class="lane-list">
{cells}
    </ol>
    <div class="actions" style="margin-top:28px"><a class="pill solid" href="../join.html">Making something in India? Apply to join</a><a class="pill line" href="../community.html">Meet the brands</a></div>
  </section>
"""
    chapters = ([("craft", b["craft_title"])] if b.get("craft") else []) + ([("films", "Films")] if b.get("films") else []) + [("about", about_title)] + ([("lane", "For the others")] if lane else []) + [("more", "Meet the others")]
    LN = localnav(b["name"], chapters).replace('</span></nav>', (f'<a class="ln-buy" href="{shop_url}" target="_blank" rel="noopener">{nav_label}</a>' if shop_url else '') + '</span></nav>')
    facts = "".join(x for x in [
        f"<div><dt>Makes</dt><dd>{E(b['makes'])}</dd></div>" if b['makes'] else '',
        f"<div><dt>Made in</dt><dd>India{(', ' + E(b['city'])) if b['city'] else ''}</dd></div>",
        f"<div><dt>Founder</dt><dd>{E(b['founder'])}</dd></div>" if b['founder'] else '',
        f"<div><dt>Website</dt><dd>{site_link(b['site'])}</dd></div>" if b['site'] else '',
        f"<div><dt>Instagram</dt><dd>{ig(b['instagram'])}</dd></div>" if b['instagram'] else '',
    ])
    if has_story:
        about = f"""      <div class="idea">
        <h2 class="display">About</h2>
{idea}
        {focus}
      </div>
      <dl class="facts-list">{facts}</dl>"""
    else:
        about = f"""      <div class="idea">
        <h2 class="display">At a glance</h2>
      </div>
      <dl class="facts-list">{facts}</dl>"""
    return f"""  <section class="field f-{b['colour']} hero brand-hero{cls}" id="top">
    <div class="hero-text">
      <div class="hero-body">
        <p class="corners narrow" style="margin:0;padding:0">{E(b['role'])}</p>
        {title}
        <p class="lede">{E(b['line'])}</p>
        {f'<div class="actions">{shop_btn}{ig_btn}</div>' if shop_btn or ig_btn else ''}
      </div>
    </div>
    {photo}
  </section>
{LN}
{craft}
{films}
  <section class="field f-chuna auto" id="about">
    <div class="about">
{about}
    </div>
  </section>
{lane}
  <section class="field f-neel auto" id="more">
    <div class="case-head">
      <h2 class="display">Meet the others</h2>
      <p>Every brand here keeps its own shop. We make the introduction. You buy from them.</p>
    </div>
    <ul class="next-brands">
{nxt}
      <li><a href="../community.html"><span class="name">All our brands</span><span>Every brand, and what we have learned together</span></a></li>
    </ul>
  </section>
"""


def localnav(title, links):
    """Apple-style chapter bar under the header on long pages."""
    a = "".join(f'<a href="#{i}">{E(t)}</a>' for i, t in links)
    return f'  <nav class="localnav" aria-label="On this page"><span class="ln-title">{E(title)}</span><span class="ln-links">{a}</span></nav>\n'


def to_seconds(t):
    m, s = t.split(":")
    return int(m) * 60 + int(s)


def highlights_html(spotify):
    rows = "\n".join(
        f'      <li><a href="{spotify}?t={to_seconds(t)}" target="_blank" rel="noopener"><span class="t">{t}</span>'
        f'<span class="hl-title">{E(title)}</span><span class="hl-play" aria-hidden="true">Play on Spotify &#8599;</span></a></li>'
        for t, title in HIGHLIGHTS)
    return f'    <ol class="highlights">\n{rows}\n    </ol>\n    <p class="src" style="margin-top:14px">Times may be a few seconds off on Spotify.</p>'


def listen_buttons(part, solid=True):
    out = []
    if part["spotify"]:
        out.append(f'<a class="pill spotify" href="{part["spotify"]}" target="_blank" rel="noopener">Listen on Spotify <span class="arr" aria-hidden="true">&#8599;</span></a>')
    yt = part.get("youtube") or "https://www.youtube.com/@zeroingnow"
    out.append(f'<a class="pill {"solid" if solid else "line"}" href="{yt}" target="_blank" rel="noopener">Watch on YouTube <span class="arr" aria-hidden="true">&#8599;</span></a>')
    return "".join(out)


def spotify_embed(url, title):
    if not url:
        return ""
    eid = url.rstrip("/").split("/")[-1]
    return (f'<iframe class="player" title="{E(title)} on Spotify" src="https://open.spotify.com/embed/episode/{eid}?theme=0" '
            f'loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>')


def record_card():
    parts = EPISODES[0]["parts"]
    rows = [("Episodes on record", len(parts)), ("Next on record", "Inderjeet Singh"), ("Then", "Vijay Kumar Shukla")]
    li = "".join(f'<li><span>{E(k)}</span><b{"" if isinstance(v, int) else " class=" + chr(34) + "txt" + chr(34)}>{v}</b></li>' for k, v in rows)
    return (f'<aside class="rec-card" aria-label="This conversation in numbers"><div class="rec-top"><span>Akanksha Sood Singh</span>'
            f'<span class="rec-badge">Part two is out</span></div>'
            f'<p class="rec-title">Part one <span aria-hidden="true">&#8594;</span> <em>Part two</em></p><ul>{li}</ul></aside>')


HOME_CRAFT = [(mf(c["image"]), c.get("title", ""), c.get("note", ""), bool(c.get("wide"))) for c in HOME.get("craft", []) if c.get("image")]


ICON = {
    "community": '<path d="M3 9.5 4.5 4h15L21 9.5"/><path d="M3 9.5c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5"/><path d="M5 12v8h14v-8"/><path d="M10 20v-4h4v4"/>',
    "podcast": '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21M8.5 21h7"/>',
    "lab": '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.3 15.3 5.2 5.2"/><path d="m7.5 12.5 2-2.5 2 1.5 2-3"/>',
    "nature": '<path d="M5 19C5 11 10 5 19 5c0 9-6 14-14 14z"/><path d="M5 19 13 11"/>',
    "culture": '<path d="M3 13h18c-1 4-4.5 6-9 6s-8-2-9-6z"/><path d="M12 10.5c-1.6-1.6-1.6-3.8 0-6.5 1.6 2.7 1.6 4.9 0 6.5z"/>',
    "sustainability": '<path d="M19.5 12a7.5 7.5 0 0 1-13.2 4.9"/><path d="M4.5 12a7.5 7.5 0 0 1 13.2-4.9"/><path d="M18 3.5v3.6h-3.6M6 20.5v-3.6h3.6"/>',
}


def icon(key):
    d = ICON.get(key)
    return (f'<svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">{d}</svg>') if d else ""


# ---- Explore: shelves and brands, counted at each publish from Boot's own lists (see explore.py) ----
def explore_main(P):
    from explore import main   # counts every number from Boot's own lists; try it alone with: python3 explore.py
    return main(P, read("pages", "explore.html"))


# ---- Journal: short, sourced notes for Zeroing and Boot. Bodies live in src/journal/<slug>.html ----
JOURNAL = [
    {"slug": "check-your-gold", "title": "Check your gold in one minute",
     "seo": "How to check hallmarked gold: HUID, purity and the app",
     "desc": "Three marks on the metal, one free app, and what the jeweller owes you if the gold is less than he said. For anybody buying for a wedding.",
     "dek": "Three marks on the metal, one free app, and what the jeweller owes you if the gold is less than he said.",
     "date": "2026-12-31", "kicker": "Before you buy", "image": ("closer-gold.webp", "A drawing of a gold bangle under a magnifying glass. The metal is stamped 22K916 with a code of six letters and numbers below it"),
     "sources": [("Bureau of Indian Standards: questions about hallmarking", "https://www.bis.gov.in/hallmarking-overview/hallmarking-faqs/hallmarking-faq/?lang=en"),
                 ("Bureau of Indian Standards: questions from shoppers", "https://www.bis.gov.in/hallmarking-overview/hallmarking-faqs/common-consumer-faq/?lang=en"),
                 ("Bureau of Indian Standards: guidelines for jewellers", "https://www.bis.gov.in/wp-content/uploads/2026/07/Guidelines-for-Jewellers.pdf"),
                 ("Press Information Bureau: silver hallmarking with a code (4 December 2025)", "https://pib.gov.in/PressReleasePage.aspx?PRID=2198764"),
                 ("Bureau of Indian Standards: for jewellers, with what is left out", "https://bis.gov.in/hallmarking-jewellers?lang=en"),
                 ("SCC Online: the list of districts (November 2026)", "https://scconline.com/blog/post/2026/11/14/gold-hallmarking-district-list-fourth-amendment-order-2026"),
                 ("SCC Online: the new hallmarking fees (September 2026)", "https://www.scconline.com/blog/post/2026/09/18/bis-revises-hallmarking-fees-for-gold-and-silver-articles/"),
                 ("IANS in Lokmat Times: 9 carat (July 2025)", "https://www.lokmattimes.com/business/bis-makes-hallmarking-of-9-karat-gold-mandatory-1/amp")]},
    {"slug": "is-it-really-khadi", "title": "Is it really khadi?",
     "seo": "Is it really khadi? The tag, the law, three questions",
     "desc": "In India khadi is a word with a law behind it. What the tag means, how it differs from handloom, and three questions to ask in the shop.",
     "dek": "It is a word with a law behind it, not a look. What the tag means, how it differs from handloom, and three questions to ask in the shop.",
     "date": "2026-12-31", "kicker": "Before you buy", "image": ("closer-bill.webp", "A drawing of a shop bill that says khadi cotton, on a pile of folded cloth"),
     "sources": [("Khadi and Village Industries Commission Act, 1956, section 2(d)", "https://indiankanoon.org/doc/1196195/"),
                 ("Khadi Mark Regulations, 2013", "https://www.latestlaws.com/mobile/app/bare-acts/67040"),
                 ("Press Information Bureau: notices to people using the word (March 2022)", "https://pib.gov.in/PressReleasePage.aspx?PRID=1807594"),
                 ("Press Information Bureau: Handloom Mark and India Handloom Brand (August 2026)", "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/aug/doc202686945201.pdf"),
                 ("Silk Mark Organisation of India", "https://silkmarkindia.com/")]},
    {"slug": "before-you-throw-it-out", "title": "Before you throw it out",
     "seo": "Repair or replace? Your right to repair in India",
     "desc": "A government site where companies share repair details, four questions for the repair shop, and the one thing never to repair yourself.",
     "dek": "A government site where companies share repair details, four questions for the repair shop, and the one thing never to repair yourself.",
     "date": "2026-12-31", "kicker": "At home", "image": ("closer-mixer.webp", "A drawing of a kitchen mixer, unplugged, with a screwdriver beside it"),
     "sources": [("Right to Repair Portal, Department of Consumer Affairs", "https://righttorepairindia.gov.in/"),
                 ("Press Information Bureau: a repair score for phones and appliances (3 May 2025)", "https://pib.gov.in/PressReleasePage.aspx?PRID=2126409"),
                 ("Press Information Bureau: the e-waste rules", "https://pib.gov.in/PressReleaseIframePage.aspx?PRID=2155124"),
                 ("University of Reading: what to do with a swollen battery", "https://www.reading.ac.uk/health-safety-services/fire-safety/lithium-battery-information/i-have-a-swollen-lithium-ion-battery-what-should-i-do")]},
    {"slug": "what-to-ask-at-a-craft-fair", "title": "What to ask at a craft fair",
     "seo": "Craft fairs in early 2027, and five questions to ask",
     "desc": "The fairs from January to March 2027 whose dates we could check, and five questions that turn a crowded lane into a good afternoon.",
     "dek": "The fairs early in 2027 whose dates we could check, and five questions that turn a crowded lane into a good afternoon.",
     "date": "2026-12-31", "kicker": "Going out", "image": ("closer-fair.webp", "Rows of bright cloth puppets and small camels hung on a sandstone wall"),
     "sources": [("All India Radio News: the SARAS Aajeevika Mela calendar", "https://newsonair.gov.in/ministry-of-rural-development-finalises-calendar-of-saras-aajeevika-melas-for-fy-2026-27/"),
                 ("Time Out Mumbai: Kala Ghoda Arts Festival 2027", "https://www.timeout.com/mumbai/news/kala-ghoda-arts-festivals-2027-dates-and-theme-are-out-what-to-know-072126"),
                 ("Haryana Tourism: Surajkund mela", "https://haryanatourism.gov.in/fair-and-festivals/surajkund-international-craft-mela/"),
                 ("Press Information Bureau: handlooms and handicrafts with a GI tag (August 2026)", "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/aug/doc202686945201.pdf")]},
    {"slug": "what-product-pages-leave-out", "title": "What product pages leave out",
     "seo": "Who made this? What Indian product pages leave out",
     "desc": "We read {PAGES} product pages from {PAGES_BY} Indian makers. {C_contact}% say how to reach the brand. {C_credit}% name someone who made the thing. The full count, and what to ask.",
     "dek": "We read product pages from {PAGES_BY} Indian makers to see how much a shopper can find out before paying. Almost all of them tell you how to reach the brand. {C_credit} in 100 name someone who made the thing.",
     "date": "2026-12-24", "kicker": "What we found", "image": ("closer-loom.webp", "A man weaving at a large handloom"),
     "sources": [("The sari handwoven by Mr. N. Ganesh (Ethicus)", "https://ethicus.in/products/multicolour-colourburst-6400-colour-rainbow-organic-cotton-saree")]},
    {"slug": "sustainable-brands-in-india", "title": "Sustainable brands in India: how to tell who means it",
     "seo": "Sustainable brands in India: how to tell who means it",
     "desc": "The word is easy to print. Five questions that test a green claim, what India's rules ask for, and 11 Indian makers who name exactly what they do.",
     "dek": "The word is easy to print. Five questions that test a green claim, what India's rules now ask of brands, and eleven makers who name exactly what they do.",
     "date": "2026-12-24", "kicker": "Buying well", "image": ("closer-line.webp", "A woman drawing leaves on cloth with a brush"),
     "sources": [("Guidelines for Prevention and Regulation of Greenwashing or Misleading Environmental Claims, 2024 (KPMG in India)", "https://kpmg.com/in/en/insights/2024/12/firstnotes-guidelines-to-regulate-greenwashing-and-misleading-environmental-claims.html"),
                 ("Greenwashing guidelines in India: what they mean (Grant Thornton Bharat)", "https://grantthornton.in/en/campaign/introduction-of-greenwashing-guidelines-in-india"),
                 ("Combatting greenwashing in India (International Institute for Sustainable Development)", "https://www.iisd.org/publications/brief/combatting-greenwashing-india")]},
    {"slug": "nine-design-studios", "title": "Nine Indian studios, and the one decision behind each",
     "seo": "Indian design brands: 9 studios, one decision each",
     "desc": "Nuuk, Karban, Josmo, Olie and five more Indian design studios: the one decision that makes each different, and which of their things are made in India.",
     "dek": "A fan with no blades, tables from leftover wood, a jhoola bent from one line. Nine Indian design studios, what each one decided, and where the things are really made.",
     "date": "2026-12-30", "kicker": "Design", "image": ("nine-studios.webp", "A drawing of a chair, a small table, a hanging lamp, a fan and a cane stool"),
     "sources": [("Nuuk: its own story page", "https://nuuk.in/pages/our-story"), ("Nuuk: the Hot Cube, with its country of origin", "https://nuuk.in/products/nuuk-hotcube-ptc-personal-heater-1000w"),
                 ("Nuuk: the folding fan, with its country of origin", "https://nuuk.in/products/nuuk-folde-v2-rechargeable-folding-personal-fan"), ("Entrepreneur India, on Nuuk", "https://india.entrepreneur.com/entrepreneurs/making-homes-smarter/501142"),
                 ("YourStory, on Karban", "https://yourstory.com/2024/11/jaipur-based-startup-helping-people-breathe-easy-iot-enabled-bladeless-fans"), ("Inc42, on design-led home technology", "https://inc42.com/?p=573997"), ("Karban: the Airzone Smart", "https://karban.in/products/karban-airzone-smart"),
                 ("Dezeen: 15 Indian design brands", "https://www.dezeen.com/2024/11/25/indian-design-brands/"), ("Homegrown: eight home decor brands", "https://homegrown.co.in/homegrown-supply/the-poetics-of-space-8-experimental-home-decor-brands-on-our-radar"),
                 ("Josmo: the Peg side table", "https://www.josmostudio.com/products/saturn-side-table-copy"), ("The Wicker Story: its own page", "https://www.thewickerstory.com/about-us"), ("Olie: its own page", "https://www.olie.co.in/pages/about-us"),
                 ("Objectry: its own page", "https://objectry.com/pages/about"), ("Andblack: its own page", "https://www.andblackfurniture.com/"), ("Home of Chirmi: its own page", "https://homeofchirmi.com/")]},
    {"slug": "ten-for-the-home", "title": "Ten small studios with one good idea for the home",
     "seo": "Ten small Indian design studios for your home",
     "dek": "Lamps, cups, calendars and small ceramic animals. Ten design studios we found mostly through their ads on Instagram and Facebook, and what each one does.",
     "date": "2026-12-24", "kicker": "Design", "image": ("closer-clay.webp", "Two hands shaping wet clay on a spinning wheel"),
     "sources": [("Ads running in India on 24 December 2026 (Meta Ad Library)", "https://www.facebook.com/ads/library/"),
                 ("A Bitter Feeling (Homegrown)", "https://homegrown.co.in/homegrown-supply/a-bitter-feeling-studios-ceramics-blend-artistic-appeal-a-dash-of-the-peculiar"),
                 ("Curious Cat Co. (its own page)", "https://curiouscatcompany.com/pages/about-us"),
                 ("FIG Living (Editorial Networks)", "https://editorialnetworks.com/the-founders-shaping-indias-new-age-brands/"),
                 ("Leidenschaft (its own page)", "https://leidenschaft.in/about-us"),
                 ("Olie (The Architects Diary)", "https://thearchitectsdiary.com/indie-design-ind50-leading-product-designers-in-india-to-watch-in-2026/"),
                 ("The Janbo (its own page)", "https://thejanbo.com/pages/about-us"),
                 ("Wannas (Platform)", "https://www.platform-mag.com/design/cool-stationery-objects-and-the-studios-behind-them.html")]},
    {"slug": "names-india-protects", "title": "India protects 822 names. Who made yours?",
     "seo": "GI tags, ODOP and 30 things that could grow",
     "desc": "822 protected names, 1,244 district products, and very few makers we can name. What the tags do, what they leave out, and thirty things with room to grow.",
     "dek": "A tea, a chilli, a mirror, a sandal. India protects the names of what its towns make. Here is what that does, what it leaves out, and thirty old things with room to grow.",
     "date": "2026-12-24", "kicker": "India", "image": ("closer-stripe.webp", "A woman weaving a striped cloth on a loom outside her home"),
     "sources": [("Press Information Bureau: One District One Product, 1,244 products in 773 districts (24 July 2026)", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2288853"),
                 ("Press Information Bureau: GI tags, scaling traditional wealth into global brands (4 August 2026)", "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/aug/doc202684942501.pdf"),
                 ("Down To Earth: hurdles in harnessing the potential of GIs (August 2026)", "https://www.downtoearth.org.in/amp/story/agriculture/as-the-gi-beyond-20-summit-starts-in-delhi-india-needs-to-reflect-on-hurdles-in-harnessing-potential-of-gis-for-agricultural-commodities"),
                 ("Odisha Bytes: year-end review of the Department for Promotion of Industry and Internal Trade (December 2026)", "https://odishabytes.com/2026-year-end-review-for-department-for-promotion-of-industry-and-internal-trade"),
                 ("Free Press Journal: Maharashtra's crafts take the global stage (September 2026)", "https://www.freepressjournal.in/lifestyle/from-heritage-to-high-fashion-maharashtras-crafts-take-the-global-stage"),
                 ("Wikipedia: List of geographical indications in India", "https://en.wikipedia.org/wiki/List_of_geographical_indications_in_India")]},
    {"slug": "next-thirty", "title": "The quiet thirty: makers you have probably not heard of",
     "seo": "30 small handmade brands from India and South Asia",
     "desc": "A mat signed by its weaver, pots from a village once down to five potters. Thirty small makers from India, Nepal, Bhutan, Bangladesh and Sri Lanka.",
     "dek": "A mat signed by its weaver, black pots from a village that was down to five potters, a palm leaf shop that began in a coding class. Makers from India, Nepal, Bhutan, Bangladesh and Sri Lanka.",
     "date": "2026-12-24", "kicker": "Makers", "image": ("closer-print.webp", "A printer pressing a carved wooden block onto flowered cloth"),
     "sources": [("Mizo Handloom (EastMojo)", "https://eastmojo.com/startups-entrepreneurs/2024/09/24/mizo-handloom-journey-of-an-aizawl-couple-empowering-local-weavers/"),
                 ("Tangkhul Beads (ANI)", "https://aninews.in/news/national/general-news/manipur-artisan-blends-culture-and-craft-to-empower-women20250516154732/"),
                 ("Black pottery of Manipur (Village Square)", "https://villagesquare.in/youth-revive-traditional-black-pottery-of-manipur/"),
                 ("Yaoreishim (International Leather Industry News)", "https://leathernews.org/young-leather-artisan-in-manipur-builds-brand-with-global-dreams-despite-challenges/"),
                 ("Yarns Craft & Co (Eastern Mirror)", "https://www.easternmirrornagaland.com/finding-purpose-in-yarn-a-naga-girls-journey-of-healing-and-giving"),
                 ("Himalayan Haat (30 Stades)", "https://30stades.com/enterprise/how-this-mother-daughter-indira-divya-chowfin-built-farm-to-table-startup-himalayan-haat-in-pauri-uttarakhand-4052209"),
                 ("Mustard Women (press release)", "https://vmpl.scnwire.com/2026/04/women-led-food-venture-in-himachal.html"),
                 ("Roshmolyo Chine (Voices of Rural India)", "https://www.voicesofruralindia.org/the-handloom-weavers-of-roshmolyo-chine-kalpa-kinnaur/"),
                 ("Bhujodi Weaving, Kubsa, Majja, Supriya Sahoo and The Woolknitters (International Folk Art Market)", "https://folkartmarket.org/"),
                 ("Allo Dhago Udhyog and Behula Behuli (myRepublica)", "https://myrepublica.nagariknetwork.com/news/women-entrepreneurs-breaking-barriers-and-moving-forward/"),
                 ("Olai (Arteculate)", "https://arteculate.asia/olai-palmyrah-boutique/"),
                 ("Thaely (Fashion Network)", "https://in.fashionnetwork.com/news/Ashey-bhave-creates-sneakers-from-waste-plastic-for-new-label-thaely,1329734.html"),
                 ("Gud Gum and Gully Labs (Editorial Networks)", "https://editorialnetworks.com/the-founders-shaping-indias-new-age-brands/"),
                 ("The Bindi Project (Local Samosa)", "https://www.localsamosa.com/business/homegrown-brands-that-caught-our-eye-in-2026-12881119"),
                 ("Colours of Bhutan (Taste of Bhutan)", "https://tasteofbhutan.com/brand/colours-of-bhutan/"),
                 ("Lumang Food and Products (The Star)", "https://www.thestar.com.my/aseanplus/aseanplus-news/2026/04/08/young-bhutanese-entrepreneur-turns-local-crops-into-snacks"),
                 ("Jamdani and Nakshi Kantha (The Daily Star, Bangladesh)", "https://www.thedailystar.net/supplements-0/news/jamdani-and-nakshi-kantha-enter-global-conversations-through-design-4083271")]},
    {"slug": "rooted", "title": "Thirty makers keeping old work in daily use",
     "seo": "30 Indian craft brands keeping old work in daily use",
     "desc": "A Maheshwari border, a pickle from Mithila, a harmonium from Kolkata. Thirty Indian craft brands whose work comes from a tradition and a place.",
     "dek": "A Maheshwari border, a pickle from Mithila, a harmonium from Kolkata. Thirty Indian makers whose work would not exist without the tradition and the place behind it.",
     "date": "2026-12-24", "kicker": "Makers", "image": ("closer-stripe.webp", "A woman weaving a striped cloth on a loom outside her home"), "sources": []},
    {"slug": "thirty-day-price-rule", "title": "Sale or not? The 30-day lowest price rule",
     "dek": "From 1 January 2027, an online discount in India has to sit next to the lowest price of the last 30 days. What the rule says and how to check a sale.",
     "date": "2026-12-17", "kicker": "Buying online", "image": ("field-market.jpg", "A vegetable seller at his stall with a weighing scale"),
     "sources": [("Press Information Bureau release on the Consumer Protection (E-Commerce) (Amendment) Rules, 2026 (via LiveLaw)", "https://www.livelaw.in/pdf_upload/2026/09/15/press-release-press-information-bureau-700276.pdf"),
                 ("India Briefing: India's e-commerce amendment rules 2026, key changes", "https://www.india-briefing.com/news/india-ecommerce-amendment-rules-2026-key-changes-47308.html/"),
                 ("LiveLaw: Government amends e-commerce rules to strengthen consumer protection", "https://www.livelaw.in/consumer-cases/government-amends-e-commerce-rules-to-strengthen-consumer-protection-550184")]},
    {"slug": "read-an-indian-label", "title": "How to read an Indian product label",
     "dek": "Seven things every package sold in India must tell you, where the rules say so, and how to find them on a shopping page in ten seconds.",
     "date": "2026-12-17", "kicker": "Buying well", "image": ("hero-loop-poster.jpg", "A hand grinding fresh turmeric on a stone"),
     "sources": [("Legal Metrology (Packaged Commodities) Rules, 2011, as amended (consolidated text, Khaitan & Co)", "https://www.khaitanco.com/sites/default/files/2026-03/Legal%20Metrology%20%28Packaged%20Commodities%29%20Rules%202011.pdf"),
                 ("Legal Metrology (Packaged Commodities) Rules, 2011 (Legal Metrology Department, Government of Nagaland)", "https://legalmetrology.nagaland.gov.in/documents/11/9_The_Legal_Metrology_Package_Commodities_Rules_2011.pdf"),
                 ("Consumer Protection (E-Commerce) Rules, 2020 (text via TaxGuru)", "https://taxguru.in/wp-content/uploads/2020/07/Consumer-Protection-E-Commerce-Rules-2020.pdf")]},
    {"slug": "meet-boot", "title": "Meet Boot: check before you buy",
     "dek": "A free tool that reads any product page for you: where it is made, who makes it, what the label shows, what the price really is, and what to ask the seller.",
     "date": "2026-12-17", "kicker": "Boot", "image": ("boot", "Boot"), "sources": []},
    {"slug": "why-zeroing", "title": "Why Zeroing exists",
     "dek": "One stall is easy to miss. A whole lane is not. Homegrown Indian brands side by side, a standard instead of a directory, and a tool for every shopper.",
     "date": "2026-12-17", "kicker": "Zeroing", "image": ("community-film-poster.jpg", "Stalls of homegrown brands drawn over a busy Indian market lane"),
     "sources": []},
]


def nice_date(iso):
    y, m, d = iso.split("-")
    return f'{int(d)} {["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][int(m) - 1]} {y}'


for _p in JOURNAL:
    for _k, _v in _p.items():
        if isinstance(_v, str): _p[_k] = count.put(_v, TOLD)


def read_minutes(body):
    words = len(re.sub(r"<[^>]+>", " ", body).split())
    return max(1, round(words / 200))


def journal_figure(p, P, eager=False):
    src, alt = p["image"]
    if src == "boot":
        return (f'<div class="jfig jfig-boot"><img src="{P}boot/icon-512.png" alt="" width="160" height="160" {"fetchpriority=" + chr(34) + "high" + chr(34) if eager else "loading=" + chr(34) + "lazy" + chr(34)} decoding="async">'
                f'<span class="jfig-word" aria-hidden="true">Check before you buy.</span></div>')
    return f'<div class="jfig">{img(src, alt, P, eager=eager)}</div>'


def journal_post(p, P="../"):
    body = read("journal", p["slug"] + ".html").replace("{P}", P)
    srcs = ""
    if p["sources"]:
        li = "".join(f'<li><a href="{E(u)}" target="_blank" rel="noopener">{E(t)}</a></li>' for t, u in p["sources"])
        srcs = f'\n      <aside class="post-sources" aria-label="Sources"><h2>Sources</h2><ol>{li}</ol></aside>'
    others = "".join(
        f'<li><a href="{o["slug"]}.html"><span class="jk narrow">{E(o["kicker"])}</span><span class="jt">{E(o["title"])}</span></a></li>'
        for o in JOURNAL if o["slug"] != p["slug"])
    return f"""  <article class="post" id="top">
    <header class="post-head field f-chuna">
      <p class="kicker"><a href="{P}journal/">Journal</a> · {E(p["kicker"])}</p>
      <h1 class="display">{E(p["title"])}</h1>
      <p class="lede">{E(p["dek"])}</p>
      <p class="post-meta narrow"><time datetime="{p["date"]}">{nice_date(p["date"])}</time><span>{read_minutes(body)} min read</span></p>
    </header>
    <figure class="post-fig">{journal_figure(p, P, eager=True)}</figure>
    <div class="post-body">
{body}{srcs}
    </div>
  </article>
  <section class="field f-chuna auto" id="more">
    <div class="case-head"><h2 class="display">More from the Journal</h2></div>
    <ul class="jmore">{others}</ul>
  </section>
"""


def journal_index(P="../"):
    cards = "\n".join(
        f'      <li><a class="jcard" href="{p["slug"]}.html">{journal_figure(p, P)}'
        f'<span class="jk narrow">{E(p["kicker"])} · <time datetime="{p["date"]}">{nice_date(p["date"])}</time></span>'
        f'<span class="jt">{E(p["title"])}</span><span class="jd">{E(p["dek"])}</span></a></li>'
        for p in JOURNAL)
    return f"""  <section class="field f-chuna hero" id="top">
    <div class="hero-body">
      <p class="kicker">Journal · Zeroing and Boot</p>
      <h1 class="display">Notes on buying <em>with your eyes open.</em></h1>
      <p class="lede">Short, sourced pieces on reading labels and prices, the rules that protect shoppers in India, and the thinking behind Zeroing and Boot.</p>
    </div>
  </section>
  <section class="field f-chuna auto" id="posts">
    <ul class="jlist">
{cards}
    </ul>
  </section>
{magazine_links()}"""


LAB_PAGES = [("wood-stone-wood", "Kath-kuni walls in Himachal: why they don’t fall"), ("bus-stop", "Delhi bus stops: the wait, and the shade"), ("rain-basera", "Night shelters in Delhi: why 58 in 100 said no"), ("straw", "Punjab's falling groundwater, explained"), ("medicine", "Jan Aushadhi and branded medicine: what is in the price"), ("roads", "Road deaths in India: 485 a day, explained"),
             ("gold", "Gold in Indian homes, in numbers"), ("data-centres", "Data centres in India, and where they are"), ("ethanol", "E20 petrol: cleaner fuel, at a cost"), ("papers", "Papers, read for you")]


def _re_404(doc):   # a lost page is not something to find in a search
    return doc.replace("</title>", '</title>\n<meta name="robots" content="noindex">', 1)


def magazine_links():
    """Plain links from the Journal to every issue and study on The Other Details, so readers and search engines can both find them."""
    T = "https://theotherdetails.com/"
    a = "\n".join(f'      <li><a href="{T}{i["slug"]}">{E(i["title"])}</a></li>' for i in sorted(ISSUES, key=lambda i: -i["n"]))
    b = "\n".join(f'      <li><a href="{T}lab/{u}">{E(t)}</a></li>' for u, t in LAB_PAGES)
    return f"""  <section class="field f-chuna auto" id="magazine"><div class="jmore">
    <div><h2>From our magazine, The Other Details</h2>
    <ul>
{a}
    </ul></div>
    <div><h2>From its research lab</h2>
    <ul>
{b}
    </ul></div>
  </div></section>
"""


# ---- The Other Details, the magazine. Issues live in src/magazine/<slug>.html; how to make one: zeroing-boot/docs/MAGAZINE.md ----
ISSUES = [
    {"slug": "issue-8", "n": 8, "title": "Where does the colour go?", "date": "2027-02-12", "month": "February 2027", "cover": "img/colour-cover.webp", "wide": "img/colour-cover-wide.webp", "eyes": [(.27, .32, "A red that stops you", "Dark red sends back 30 to 40 of every 100 bits of light. The rest stays in the wall.", "How much light does your wall give back?", "room"), (.49, .66, "Red flowers on yellow", "Some dyes soak into the thread. Indigo only sits on it.", "Why blue comes off on your hand", "thing"), (.44, .46, "Her hand on the wall", "If paint is flaking off something you touch every day, don't sand it.", "If old paint is flaking", "lead")], "alt": "A woman in a yellow printed sari stands at a bright red wall in a lane in Varanasi", "dek": "Why blue rubs off, the families who moved for their water, how much light your wall gives back, and what to do on Holi if colour gets in an eye."},
    {"slug": "issue-7", "n": 7, "title": "What is it written on?", "date": "2027-01-29", "month": "January 2027", "cover": "img/sign-cover.webp", "wide": "img/sign-cover-wide.webp", "eyes": [(.48, .238, "32, and 13 x 7", "Somebody's note in the corner. We think it is the number of the wall, and its size in feet.", "Five minutes for one letter", "read"), (.64, .44, "Letters with waves in them", "No machine made these. A person did, with a brush.", "Paint one letter yourself", "paint"), (.33, .67, "Cut fruit, kept on the cart", "On a leaf or a steel plate, please. Not on yesterday's news.", "Never this: food on a newspaper", "food")], "alt": "A red cart piled with cucumbers and cut watermelon in front of a white wall by the Ganga, with big blue and black letters painted on it by hand", "dek": "Why the newspaper turns yellow, a man who paints shop signs without a pencil, a school bench that was too high, and the papers your family can't lose."},
    {"slug": "issue-6", "n": 6, "title": "What is it cooked in?", "date": "2027-01-15", "month": "January 2027", "cover": "img/stove-cover.webp", "wide": "img/stove-cover-wide.webp", "eyes": [(.37, .53, "His stove is loose bricks", "If the fire sits too low, he can add one. Most kitchens can't do that.", "Who was your counter built for?", "room"), (.44, .43, "The pan on the fire", "Copper would spread this heat about 28 times better than steel.", "One flame, six metals", "thing"), (.12, .64, "A plate for a lid", "Something sweet and orange is keeping warm. What can stay in which pot?", "What goes in which pot", "keep")], "alt": "A man in a blue checked lungi stands frying at a stove built of loose bricks, against a bright blue wall in Varanasi", "dek": "The pot, the thin layer of tin inside it, and the counter you stand at. Measure your own kitchen, wipe a pot silver, and meet the man the biryani kitchens still call."},
    {"slug": "issue-3", "n": 3, "title": "What changes on 1 January", "date": "2026-12-25", "month": "December 2026", "cover": "img/rules-shop.webp", "eyes": [(.415, .405, "At a counter, you can just ask the price", "Online, from 1 January, an old price has to be a true one.", "What \"was ₹1,999\" will have to mean", "was"), (.6, .38, "He has sat down to talk it over", "From January, an online shop has to give you a copy of your complaint.", "How to complain so it works", "say"), (.35, .096, "The name over the door", "A stranger online has no door. If money goes, call 1930 in the first hour.", "If you lose money online", "fraud")], "alt": "Two men at the counter of a small blue electrical repair shop in Varanasi", "dek": "New rules for online shops, money lost to fraud, train and flight refunds, in plain words. With a page to keep and the numbers to call."},
    {"slug": "issue-2", "n": 2, "title": "The year in six numbers", "date": "2026-12-25", "month": "December 2026", "cover": "img/six-cover.webp", "alt": "A traffic jam of autos, cars and scooters", "dek": "Roads, medicine, petrol, gold, water and the phone in your hand. Six numbers from 2026, drawn to true size, and what helps."},
    {"slug": "issue-4", "n": 4, "title": "Turn the packet over", "date": "2026-12-25", "month": "December 2026", "cover": "img/packet-spice.webp", "alt": "Curry leaves, turmeric, chilli and pepper on a dark slate", "dek": "What the front of a packet can say, what the back has to, five words with a legal meaning, and the doctor who took three letters off a carton."},
    {"slug": "issue-5", "n": 5, "title": "Before you go", "date": "2026-12-25", "month": "December 2026", "cover": "img/go-cover.webp", "alt": "An empty beach in the Andamans", "dek": "What not to bring back from the islands, a warm room that isn't safe, a lab for shawls, and the Andamans in seven pictures."},
    {"slug": "issue-1", "n": 1, "title": "Few hands left", "date": "2026-12-25", "month": "December 2026", "cover": "img/cover.webp", "alt": "A hand drawing a needle through cloth stretched on a frame",
           "dek": "Who still makes this by hand? Six crafts, counted. How a sari came back, how to read a price tag in one minute, and Varanasi on foot.",
           # name, place, dots now, dots before (hollow), what one dot is, the number in words, source, link
           "dots": [("Rogan painting", "Nirona, Gujarat", 1, 0, "family", "One family. Since 2010 they have taught more than 400 girls.", "The National, 2022", "https://www.thenationalnews.com/weekend/2022/07/01/indian-family-keeps-dying-art-of-rogan-painting-alive-by-teaching-young-girls"),
                    ("Patan patola", "Patan, Gujarat", 3, 5, "family", "Three to five families.", "Outlook Traveller, 2026", "https://www.outlooktraveller.com/experiences/heritage/national-handloom-day-2026-the-weaves-india-is-losing"),
                    ("Kotpad weaving", "Koraput, Odisha", 18, 0, "home", "18 homes still weaving, by the World Crafts Council's count.", "Outlook Traveller, 2026", "https://www.outlooktraveller.com/experiences/heritage/national-handloom-day-2026-the-weaves-india-is-losing"),
                    ("Udupi sari", "Coastal Karnataka", 72, 0, "weaver", "More than 72 weavers in 2023. It was 42 in 2018. This one is going up.", "Deccan Herald, 2023", "https://www.deccanherald.com/specials/a-tapestry-of-tradition-2641803"),
                    ("Kerala handloom", "One society in Balaramapuram", 104, 754, "loom", "104 looms. There were 754.", "Deccan Herald, 2026", "https://www.deccanherald.com/india/kerala/threads-of-decline-keralas-handloom-hubsstruggle-to-survive-4096095"),
                    ("Toda embroidery", "The Nilgiris, Tamil Nadu", 250, 300, "woman", "250 to 300 women. Others count 200, or 400.", "Outlook Traveller, 2026", "https://www.outlooktraveller.com/experiences/heritage/national-handloom-day-2026-the-weaves-india-is-losing")]}]
# An issue shows itself on its own day (midnight in India). The site is built every morning, so nobody has to press anything.
import datetime as _d
EVERY_ISSUE = list(ISSUES)
ISSUES = [i for i in ISSUES if os.environ.get("ALL_ISSUES") or i["date"] <= (_d.datetime.now(_d.timezone.utc) + _d.timedelta(hours=5, minutes=30)).date().isoformat()]


# ---- The doors to the magazine on the front page, in Boot and in the app. They always show the newest issue and its real cover. ----
# The small pictures are made by tools/doors.py. If a cover changes and its small picture was not made again, the build stops here, so an old cover can't go out.
DOORS, COUNT = json.loads(read("magazine", "doors.json")), ["", "One issue is", "Two issues are", "Three issues are", "Four issues are", "Five issues are", "Six issues are", "Seven issues are", "Eight issues are", "Nine issues are", "Ten issues are"]


def sha(*parts):
    return hashlib.sha256(open(os.path.join(OUT, "magazine", *parts), "rb").read()).hexdigest()[:8]


def is_open(slug):
    """A door never opens on a page that isn't there: the issue has to answer on theotherdetails.com first."""
    import urllib.error, urllib.request
    try:
        urllib.request.urlopen(urllib.request.Request(f"https://theotherdetails.com/{slug}", method="HEAD", headers={"User-Agent": "ZeroingBuild/1 (+https://zeroingnow.com)"}), timeout=15); return True
    except urllib.error.HTTPError as e:
        if e.code == 404: print(f"::warning::{slug} is not on theotherdetails.com yet, so the doors stay on the issue before it."); return False
        return True
    except OSError: return True   # no network here; the live check after publishing looks again


def door():
    made = json.loads(read("magazine", "doors-made.json"))
    for x in EVERY_ISSUE:
        if made.get(x["slug"], {}).get("cover") != sha(x["cover"]) or made[x["slug"]].get("title") != x["title"]:
            raise SystemExit(f"The cover or title of {x['slug']} changed. Run: python3 tools/doors.py")
    i = next(x for x in ISSUES if x["slug"] in DOORS and is_open(x["slug"])); d = DOORS[i["slug"]]; n = len(ISSUES) - ISSUES.index(i); img = f'door-{i["slug"]}.webp'
    return {"slug": i["slug"], "n": i["n"], "title": i["title"], "line": d["line"], "hi": d["hi"], "img": img + "?v=" + sha("img", img), "home": f'{d["home"]} {COUNT[n] if n < len(COUNT) else str(n) + " issues are"} out, all free to read.'}


def doors_elsewhere():
    """Boot's front page and the app say the same as the front page, from the same words."""
    d = door(); link = f'https://theotherdetails.com/{d["slug"]}'
    b = os.path.join(OUT, "boot", "index.html"); t = open(b, encoding="utf-8").read()
    t, n = re.subn(r'(<a class="magd" href=")[^"]*("><i class="mcv"><img src="\.\./magazine/img/)[^"]*(".*?<span><b>).*?(</b><span>).*?(</span>)', lambda m: m[1] + link + m[2] + d["img"] + m[3] + E(d["title"]) + m[4] + E(d["line"]) + m[5], t, count=1)
    assert n == 1, "Boot's door to the magazine was not found"; open(b, "w", encoding="utf-8").write(t)
    # the same counts as the front page, on Boot's "how" page, the app's front door and the pages that offer the apps
    h = os.path.join(OUT, "boot", "how.html"); t = open(h, encoding="utf-8").read(); c = lambda k: TOLD["{%s}" % k]
    card = "".join(f'<li><b>{c("N_" + k)}</b><span>{w}</span><i style="--w:{c("C_" + k)}%"></i></li>' for k, w in (("contact", "give a phone number or an email"), ("origin", "name the country it was made in"), ("refund", "say when your money comes back"), ("grievance", "say where a complaint goes")))
    t, n = re.subn(r'<b>We read [\d,]+ product pages from Indian brands\.</b></p><ul>.*?</ul><small>Read by Boot on [^,]+,', lambda m: f'<b>We read {c("PAGES")} product pages from Indian brands.</b></p><ul>{card}</ul><small>Read by Boot on {c("READ_ON")},', t, count=1)
    assert n == 1, "Boot's count was not found"; open(h, "w", encoding="utf-8").write(t)
    for f in ("app/index.html", "android/index.html", "ios/index.html"):
        h = os.path.join(OUT, *f.split("/")); t = open(h, encoding="utf-8").read(); t, n = re.subn(r"Over [\d,]+ things", f'Over {c("THINGS")} things', t); t = re.sub(r"[\d,]+ से ज़्यादा चीज़ें", f'{c("THINGS")} से ज़्यादा चीज़ें', t)
        assert n, f"{f}: the number of things was not found"; open(h, "w", encoding="utf-8").write(t)
    a = os.path.join(OUT, "app", "few.js"); t = open(a, encoding="utf-8").read()
    t, n = re.subn(r"const MAG = \{.*\};", lambda m: "const MAG = " + json.dumps({k: d[k] for k in ("slug", "title", "line", "hi", "img")}, ensure_ascii=False) + ";", t, count=1)
    assert n == 1, "the app's door to the magazine was not found"; open(a, "w", encoding="utf-8").write(t)



def dots_html(rows):
    out = []
    for name, place, now, top, unit, words, src, url in rows:
        n = max(now, top); per = 34; note = '' if top <= now else ' Hollow dots: looms that are gone.' if unit == 'loom' else ' Hollow dots: counts differ.'; big = n <= 20; step = 26 if big else 10; r = 9 if big else 3.6; cols = min(n, 13 if big else per); h = ((n - 1) // cols + 1) * step
        c = "".join(f'<circle cx="{(i % cols) * step + step / 2:g}" cy="{(i // cols) * step + step / 2:g}" r="{r}"{"" if i < now else ' class="o"'}/>' for i in range(n))
        out.append(f'<div class="mg-dot"><div><h3>{E(name)}</h3><p class="mg-pl">{E(place)}</p><p>{E(words)}</p><p class="mg-note">One dot is one {unit}.{note} <a href="{E(url)}" target="_blank" rel="noopener">{E(src)}</a></p></div><svg viewBox="0 0 {13 * 26 if big else per * 10} {h}" role="img" aria-label="{E(words)}">{c}</svg></div>')
    return '<div class="mg-dots">' + "".join(out) + "</div>"


_IDS = {}


def thing_id(url):  # the app's own id for a thing, so a page can open it directly
    if not _IDS:
        import subprocess
        code = "global.window=global;const fs=require('fs');const m=require(process.argv[1]);const B=m.assignIds?m:(global.BootCore||global.BootGuides);const c=JSON.parse(fs.readFileSync(process.argv[2]));console.log(JSON.stringify(Object.fromEntries(B.assignIds(c.items).map(i=>[i.url.split('?')[0],i.gid]))))"
        _IDS.update(json.loads(subprocess.run(["node", "-e", code, os.path.abspath("public/boot/guides-core.js"), os.path.abspath("public/boot/catalog.json")], capture_output=True, text=True, check=True).stdout))
    return _IDS[url.split("?")[0]]


def magazine_issue(i, P="../"):
    import mag
    src = read("magazine", i["slug"] + ".html"); js = os.path.join(os.path.dirname(os.path.abspath(__file__)), "src/magazine", i["slug"] + ".js")
    if "{JS" in src: src = re.sub(r"\{JS\d+\}", lambda m: open(js, encoding="utf-8").read(), src)
    return re.sub(r"GID\[(.*?)\]", lambda m: thing_id(m.group(1)), mag.fill(src, i["slug"], P, thing_id)).replace("{DOTS}", dots_html(i["dots"]) if i.get("dots") else "").replace("{P}", P)


def magazine_index(P="../"):
    i = ISSUES[0]
    past = "".join(f'<li><a class="mg-past" href="{x["slug"]}"><img src="{x["cover"]}" alt="{E(x["alt"])}" loading="lazy" width="1200" height="1560"><b>{E(x["title"])}</b><span>Issue {x["n"]} · {E(x["month"])}</span></a></li>' for x in ISSUES[1:])
    lab = [("wood-stone-wood", "Why doesn’t this wall fall?"), ("bus-stop", "How long can you stand at a bus stop?"), ("rain-basera", "Why would anyone choose the pavement?"), ("data-centres", "Where does the internet live, and what does it drink?"), ("gold", "Why do Indian families keep their gold?"), ("straw", "Why does Punjab keep digging for water?"), ("roads", "Who dies on India's roads, at what hour, and why?"), ("medicine", "Why does the same medicine cost so much more?"), ("ethanol", "What is in your petrol now, and who pays for it?")]
    cards = "\n".join(f'      <li><a class="jcard" href="{P}journal/{p["slug"]}">{journal_figure(p, P)}<span class="jk narrow">{E(p["kicker"])}</span><span class="jt">{E(p["title"])}</span><span class="jd">{E(p["dek"])}</span></a></li>' for p in JOURNAL)
    return f"""  <section class="mg-rack" id="top"><a class="mg-front" href="{i["slug"]}"><img src="{i["cover"]}" alt="{E(i["alt"])}" width="1200" height="1560" fetchpriority="high"><span class="mg-mast"><img class="tod-lg" src="img/tod-white.webp" alt="" width="1200" height="185"><small>Issue {i["n"]}</small></span></a>
    <div><h1><img class="tod-lg" src="img/tod-ink.webp" alt="The Other Details" width="1200" height="185"></h1><p class="lede">A magazine about the things around us, who makes them, and what the page doesn't say. Every second Friday. Free to read.</p><h2>{E(i["title"])}</h2><p>{E(i["dek"])}</p><p class="mg-row"><a class="pill solid" href="{i["slug"]}">Read issue {i["n"]}</a><a class="pill line" href="{i["slug"]}#write">Write for us</a></p><p><a href="counts" style="text-decoration:underline;text-underline-offset:4px">How many people still make it? The full list, free to download</a></p></div></section>
  {f'<section class="field f-chuna auto"><div class="case-head"><h2 class="display">More issues</h2></div><ul class="mg-pasts">{past}</ul></section>' if past else ""}
  <section class="mg-paper"><div class="mg-wide"><h2>Long studies</h2><p class="mg-dek">From our research lab. Every number is traced to the report it came from.</p><ul class="mg-lab">{"".join(f'<li><a href="{P}the-other-details/{u}">{E(t)}</a></li>' for u, t in lab)}</ul></div></section>
  <section class="field f-chuna auto" id="articles"><div class="case-head"><h2 class="display">Articles</h2></div><ul class="jlist">
{cards}
    </ul></section>
"""


def take_part_html():
    opts = "\n".join(f'          <label class="choice" for="v-{n}"><input type="radio" id="v-{n}" name="topic" value="{E(t)}" required> <span>{E(t)}</span></label>'
                     for n, t in enumerate(COMMUNITY.get("vote_topics", [])))
    reddit = (COMMUNITY.get("reddit") or "").strip()
    item = (f'      <li><h3><a href="{E(reddit)}" target="_blank" rel="noopener">Talk it through on Reddit</a></h3><p>Questions after an episode, the sources behind a study, and ideas for what to do next.</p></li>' if reddit else "")
    return read("pages", "take-part.html").replace("{VOTE_OPTIONS}", opts).replace("{REDDIT_ITEM}", item)


def build():
    ep = EPISODES[0]
    p1, p2 = ep["parts"][0], ep["parts"][-1]

    # home
    H_ = HOME
    tile_links = [("t-light t-full", [("{P}community.html", "Meet the brands"), ("{P}join.html", "Apply to join")]),
                  ("t-dark", [("{P}independent-society.html", "Learn more"), (SPOTIFY_SHOW, "Listen on Spotify")]),
                  ("t-white", [("{P}the-other-details/", "Read the studies"), ("{P}the-other-details/#lead", "Send a detail")])]
    tile_icons = ["community", "podcast", "lab"]
    def tile(cls_links, bd, ic=""):
        cls, links = cls_links
        ls = "".join(f'<a class="tlink" href="{h}"{" target=_blank rel=noopener" if h.startswith("http") else ""}>{E(t)}</a>' for h, t in links if h)
        pic = f'<div class="tile-img">{img(mf(bd.get("image")), "", "")}</div>' if bd.get("image") else ""
        return (f'    <article class="tile {cls}"><div class="tile-text"><h2 class="display">{icon(ic)}{T(bd.get("title", ""))}</h2>'
                f'<p>{E(bd.get("text", ""))}</p><div class="tile-links">{ls}</div></div>{pic}</article>')
    bands = "\n".join(tile(cl, bd, ic) for cl, bd, ic in zip(tile_links, H_.get("bands", []), tile_icons))
    pillars = "\n".join(
        f'      <article class="pillar">'
        f'<h3>{icon(pl.get("title", "").strip().lower())}{T(pl.get("title", ""))}</h3><p class="pillar-line">{T(pl.get("line", ""))}</p>'
        f'<ul>{"".join(f"<li>{E(x)}</li>" for x in pl.get("points", []) if x)}</ul></article>'
        for pl in H_.get("pillars", []))
    steps = "\n".join(f'      <li><span class="dot">{i + 1}</span><span class="st">{E(st.get("title", ""))}</span><span class="sd">{E(st.get("text", ""))}</span></li>'
                      for i, st in enumerate(H_.get("steps", [])))
    D_ = door()
    home = (read("pages", "home.html")
            .replace("{HERO_TITLE}", T(H_.get("hero_title", ""))).replace("{HERO_TEXT}", E(H_.get("hero_text", "")))
            .replace("{BANDS}", bands)
            .replace("{DOOR_SLUG}", D_["slug"]).replace("{DOOR_N}", str(D_["n"])).replace("{DOOR_IMG}", D_["img"]).replace("{DOOR_TITLE}", E(D_["title"])).replace("{DOOR_HOME}", E(D_["home"]))
            .replace("{CRAFT}", craft_reel(HOME_CRAFT, H_.get("craft_title", ""), T(H_.get("craft_text", "")), ""))
            .replace("{BRANDS_TITLE}", T(H_.get("brands_title", ""))).replace("{BRANDS_TEXT}", E(H_.get("brands_text", "")))
            .replace("{HOME_LANE}", lane_html("")).replace("{HOME_BRANDS}", "\n".join(home_brand_row(b, "") for b in ON_HOME))
            .replace("{LISTEN_LATEST}", listen_buttons(p2))
            .replace("{MAKER_COUNT}", str(KNOWN)).replace("{HOW_TITLE}", T(H_.get("how_title", ""))).replace("{HOW_TEXT}", E(H_.get("how_text", "")))
            .replace("{PILLARS}", pillars).replace("{STEPS_TITLE}", E(H_.get("steps_title", ""))).replace("{STEPS}", steps)
            .replace("{FOCUS_TABLE}", focus_table("")))
    head, body = page("Zeroing",
                      "Things made in India and the people who made them, and home of the Independent Society podcast.",
                      home, P="", H="")
    write("index.html", full_doc(head, body))
    with open(os.path.join(ROOT, "preview.html"), "w", encoding="utf-8") as f:
        f.write(head + "\n\n" + body)

    # community
    cards = "\n".join(brand_card(b, "") for b in BRANDS)
    main = read("pages", "community.html").replace("{BRAND_CARDS}", cards).replace("{BRAND_COUNT}", str(len(BRANDS) + 3))
    head, body = page("The brands in Zeroing",
                      "The Indian brands in Zeroing, and what we learned from small business efforts around the world.",
                      main, P="", H="index.html", current="community")
    write("community.html", full_doc(head, body))

    # brands
    for b in BRANDS:
        head, body = page(f"{b['name']} in Zeroing", f"{b['name']}: {b['makes']}. Works with Zeroing.",
                          brand_main(b), P="../", H="../index.html", current="community")
        write(f"brands/{b['slug']}.html", full_doc(head, body))

    # Independent Society
    is_main = (read("pages", "independent-society.html")
               .replace("{EP1_LINKS}", listen_buttons(p1)).replace("{EP2_LINKS}", listen_buttons(p2))
               .replace("{EP1_TITLE}", E(p1["title"])).replace("{EP2_TITLE}", E(p2["title"]))
               .replace("{HIGHLIGHTS}", highlights_html(p2["spotify"]))
               .replace("{RECORD_CARD}", record_card())
               .replace("{YOUTUBE_CHANNEL_BTN}", f'<a class="pill line" href="{YOUTUBE_CHANNEL}" target="_blank" rel="noopener">Watch on YouTube <span class="arr" aria-hidden="true">&#8599;</span></a>' if YOUTUBE_CHANNEL else ""))
    is_main = is_main.replace("  </section>\n", "  </section>\n" + localnav('Independent Society', [('why-show', 'Why it exists'), ('episodes', 'Episodes'), ('suggest', 'Suggest a guest')]), 1)
    simple = [
        ("independent-society.html", "Independent Society", "One person at a time, a long honest conversation about working life in India, seen from the inside.", is_main, "podcast"),
        ("join.html", "Join Zeroing", "Apply to join Zeroing, for homegrown Indian brands.", read("pages", "join.html"), "join"),
        ("shop.html", "Shop the brands","Buy straight from the homegrown Indian brands in Zeroing, and see how each one makes it.",
         (read("pages", "shop.html") if sum(1 for b in BRANDS if b["practices"]) >= 3 else __import__("re").sub(r'\s*<div class="pfilter".*?</div>', '', read("pages", "shop.html"), count=1, flags=__import__("re").S)).replace("{PRACTICE_NOTE}", "" if sum(1 for b in BRANDS if b["practices"]) >= 3 else '<p class="pnote">The list goes up once three brands have shared how they make things. Until then, here is how each line will be labelled.</p>').replace("{SHOP_CARDS}", shop_cards("")).replace("{PRACTICES}", practices_html(""))
         .replace("{AREA_CHIPS}", "" if sum(1 for b in BRANDS if b["practices"]) < 3 else "\n".join(f'      <button type="button" class="chip" aria-pressed="false" data-area="{a}">{a}</button>' for a in AREAS)), "shop"),
        ("standards.html", "The Zeroing standard", "Eight questions Zeroing asks every brand, on origin, honesty, craft, design, culture, sustainability, price and community.", read("pages", "standards.html"), "community"),
        ("brands-we-admire.html", "Homegrown brands worth knowing", "Seven homegrown Indian brands we admire but don't partner with, what makes each one different, and why it matters.", read("pages", "brands-we-admire.html"), "community"),
        ("get-boot.html", "Get Boot", "Use Boot, the free open-source core team for small Indian brands: in your browser, on your phone, on your own computer, or inside Claude and ChatGPT.", read("pages", "get-boot.html"), ""),
        ("take-part.html", "Take part in Zeroing", "Vote on what The Other Details researches next, nominate an Independent Society guest, or help translate our films.", take_part_html(), ""),
        ("playbooks.html", "Open notebook: what running a small brand taught us", "Lessons from Indso's own store and ads, for small Indian brands.", read("pages", "playbooks.html"), ""),
        ("funding-guide.html", "Startup money: real paths and traps", "Where startup money really comes from in India, how common scams are set up, and where to check or complain.", read("pages", "funding-guide.html"), ""),
        ("deeper.html", "One sari, seven layers down", "Everything one product page should tell you, one layer at a time.", read("pages", "deeper.html"), ""),
        ("sell.html", "Sell on Zeroing", "How selling works, a free listing maker, and eight short lessons for small makers.", read("pages", "sell.html"), "join"),
        ("contact.html", "Contact Zeroing", "Write to Zeroing.", read("pages", "contact.html"), ""),
        ("buying.html", "Delivery, returns and payments", "How buying through Zeroing works: who you pay, delivery, returns, refunds and what to do if something goes wrong.", read("pages", "buying.html"), ""),
        ("legal.html", "Zeroing Legal","Disclaimer, privacy notice, terms of use and grievances for Zeroing.", read("pages", "legal.html"), ""),
    ]
    for out, title, desc, main, current in simple:
        head, body = page(title, desc, main, P="", H="index.html", current=current)
        write(out, full_doc(head, body))

    # Explore and the Journal
    head, body = page("Explore homegrown Indian brands", "Categories and brands from Boot's list of homegrown Indian picks.",
                      explore_main(""), P="", H="index.html", current="explore")
    write("explore.html", full_doc(head, body))
    head, body = page("Journal · Zeroing", "Short, sourced notes on buying well in India, from Zeroing and Boot.",
                      journal_index("../"), P="../", H="../index.html", current="journal")
    write("journal/index.html", full_doc(head, body))
    for p in JOURNAL:
        head, body = page(p["title"] + " · Zeroing Journal", p["dek"], journal_post(p, "../"), P="../", H="../index.html", current="journal")
        write(f"journal/{p['slug']}.html", full_doc(head, body))

    # the Wednesday letter
    import letter; letter.build(write, page, full_doc, ANALYTICS, thing_id)
    # the magazine
    mg_css = "<style>\n" + read("magazine", "mag.css") + "</style>\n"
    head, body = page("The Other Details, a magazine by Zeroing", "A magazine about things, who makes them, and what the page doesn't say.", mg_css + magazine_index("../"), P="../", H="../index.html", current="magazine")
    write("magazine/index.html", full_doc(head, body))
    for i in ISSUES:
        head, body = page(f'{i["title"]} · The Other Details, issue {i["n"]}', i["dek"], mg_css + magazine_issue(i), P="../", H="../index.html", current="magazine")
        write(f'magazine/{i["slug"]}.html', full_doc(head, body))
    import open_data
    open_data.write_all(ROOT, OUT, SITE, JOURNAL, ISSUES, EPISODES, page, full_doc, mg_css)

    # the episode
    parts = "\n".join(
        f'      <li class="part">\n'
        f'        <p class="narrow">{E(p["ep"])} · {E(p["label"])}</p>\n'
        f'        <h3>{E(p["title"])}</h3>\n'
        f'        <p class="when">Released {E(p["date"])}</p>\n'
        + (lambda v: f'        <a class="ep-thumb" href="{p["youtube"]}" target="_blank" rel="noopener" aria-label="Watch {E(p["ep"])} on YouTube"><img src="https://i.ytimg.com/vi/{v}/hqdefault.jpg" alt="{E(p["title"])}" loading="lazy" decoding="async"><span class="ep-play" aria-hidden="true"></span></a>\n' if v else "")((re.search(r"v=([\w-]+)", p.get("youtube") or "") or [None, None])[1]) +
        f'        <div class="actions">{listen_buttons(p)}</div>\n'
        f'      </li>' for p in ep["parts"])
    gallery = "\n".join(
        f'      <figure class="photo {c}">{img(src, cap or "Akanksha Sood Singh in the field", "../")}'
        + (f'<figcaption>{E(cap)}</figcaption>' if cap else "") + '</figure>'
        for src, cap, c in FIELD_PHOTOS)
    main = (read("pages", "episode-akanksha.html")
            .replace("{WATCH}", listen_buttons(p2) + '<a class="pill line" href="#parts">Both parts</a>')
            .replace("{PARTS}", parts)
            .replace("{HIGHLIGHTS}", highlights_html(p2["spotify"]))
            .replace("{GALLERY}", gallery)
            .replace("{PHOTO_CREDIT}", E(PODCAST.get("photo_credit", ""))))
    main = main.replace("  </section>\n", "  </section>\n" + localnav('Akanksha Sood Singh', [('parts', 'Both parts'), ('about', 'The conversation'), ('research', 'The research'), ('field', 'In the field')]), 1)
    head, body = page("Akanksha Sood Singh on Independent Society",
                      "Wildlife filmmaker Akanksha Sood Singh in conversation with Anshul Kumar on Independent Society. Episodes 1 and 2, on YouTube and Spotify.",
                      main, P="../", H="../index.html", current="podcast")
    write("episodes/akanksha-sood-singh.html", full_doc(head, body))

    # coming next: a guest page from the public record, until the episode is out
    main = read("pages", "episode-shukla.html")
    main = main.replace("  </section>\n", "  </section>\n" + localnav('Vijay Kumar Shukla', [('about', 'The conversation'), ('record', 'Cases on the record'), ('more', 'Hear it first')]), 1)
    head, body = page("Vijay Kumar Shukla on Independent Society",
                      "Retired CBI investigator Vijay Kumar Shukla, coming soon on Independent Society by Zeroing.",
                      main, P="../", H="../index.html", current="podcast")
    write("episodes/vijay-kumar-shukla.html", full_doc(head, body))
    # GitHub Pages ignores _redirects, so old addresses are forwarded from the 404 page instead
    main404 = """  <script>(function(){var p=location.pathname,m;
    if(/^\\/research\\/?$/.test(p)||p==='/the-other-details.html'||p==='/the-other-details'){location.replace('/the-other-details/'+location.hash);return}
    if(m=p.match(/^\\/research\\/(.+?)(?:\\.html)?\\/?$/)){location.replace('/the-other-details/'+m[1]+location.search+location.hash);return}
    if(m=p.match(/^\\/(.+)\\.html$/)){location.replace('/'+m[1]+location.search+location.hash)}
  })()</script>
  <section class="hero3" id="top">
    <p class="kicker">Page not found</p>
    <h1 class="display lane-title"><span class="b1">This stall has moved.</span> <span class="b2">The lane is still here.</span></h1>
    <p class="lede">The link may be old or mistyped. Start from one of these.</p>
    <div class="actions">
      <a class="pill solid" href="/">Home</a>
      <a class="pill line" href="/shop">Shop the brands</a>
      <a class="pill line" href="/independent-society">The podcast</a>
      <a class="pill line" href="/the-other-details/">The Other Details</a>
    </div>
  </section>
"""
    head, body = page("Page not found · Zeroing", "This page has moved. Start from the Zeroing home page.", main404, P="/", H="/")
    write("404.html", _re_404(full_doc(head, body)))
    print("built", 9 + len(BRANDS), "pages")
    from research import build_research
    build_research()
    share_tags()


SITE = "https://zeroingnow.com/"


SEO = {
    "index.html": ("Zeroing India · Things made in India, and who made them",
                   "Find things made in India and meet the maker, the place and the craft behind each one. An app, a free page checker, a podcast and a research lab."),
    "deeper.html": ("What a handloom sari page should tell you · Zeroing",
                    "One ₹2,999 handloom sari, seven layers down: the weavers, the town, the thread, the washing, the returns, and the one thing nobody has told us yet."),
    "community.html": ("Homegrown Indian brands, side by side · Zeroing",
                       "Meet the homegrown Indian brands in Zeroing, what we learned from Dastkar, Fashion Revolution and others, and how brands here open doors for each other."),
    "shop.html": ("Shop homegrown Indian brands online · Zeroing",
                  "Face gels, sunglasses and handloom saris from Indso, Ampor and Vedi Kade. See who made each one, put it in one bag, and pay the brand in its own shop."),
    "independent-society.html": ("Independent Society · A podcast on working life in India",
                                 "Independent Society by Zeroing: one person at a time, a long honest conversation about working life in India, seen from the inside. Listen on Spotify."),
    "episodes/akanksha-sood-singh.html": ("Akanksha Sood Singh, wildlife filmmaker · Independent Society",
                                          "Wildlife filmmaker Akanksha Sood Singh in conversation with Anshul Kumar on Independent Society by Zeroing. Two parts, on Spotify."),
    "episodes/vijay-kumar-shukla.html": ("Vijay Kumar Shukla, retired CBI investigator · Independent Society",
                                         "Retired CBI investigator Vijay Kumar Shukla, coming soon on Independent Society by Zeroing: his cases on the public record, with sources."),
    "sell.html": ("Sell what you make in India · Zeroing for makers",
                  "List what you make, free. Try the listing maker, see who does what, and learn to take pictures, set a price, pack an order and handle a return."),
    "join.html": ("Join Zeroing · Apply as a homegrown Indian brand",
                  "Apply to bring your made-in-India brand into Zeroing. Tell us what you make and one door you could open for another brand. We reply within 14 days."),
    "standards.html": ("The Zeroing standard: 8 questions to ask any Indian brand",
                       "Who made it? How do you know? Eight questions we ask every brand, what a full answer sounds like, and how our own brands do on them today."),
    "brands-we-admire.html": ("Homegrown Indian brands worth knowing · Zeroing",
                              "Phool, Malai, 11.11, Raw Mango, The Whole Truth, Blue Tokai and Paper Boat: what makes each homegrown Indian brand different. Not partners, no paid links."),
    "get-boot.html": ("Get Boot · Free tool for small Indian brands · Zeroing",
                      "Boot is free and open source: run it in your browser, add it to your phone, download it for your computer, or use it inside Claude and ChatGPT."),
    "take-part.html": ("Take part · Vote, nominate a guest, translate · Zeroing",
                       "Vote on what The Other Details researches next, nominate a guest for the Independent Society podcast, or help subtitle our films in Indian languages."),
    "playbooks.html": ("Open notebook · Lessons for small Indian brands · Zeroing",
                       "What running Indso taught us about ads, offers, honest claims, tracking and returns. Eight lessons for small Indian brands, each with one thing to try."),
    "funding-guide.html": ("Startup funding schemes in India, and scams · Zeroing",
                           "Seed Fund, Fund of Funds, credit guarantees and angel networks explained, how fake IPO and funding-fee scams work, and official sites to check or complain."),
    "contact.html": ("Contact Zeroing · Brands, guests, press and creators",
                     "Write to Zeroing to join as a brand, suggest a podcast guest, ask as press or collaborate as a creator. Based in New Delhi."),
    "buying.html": ("Delivery, returns and payments · Zeroing",
                    "How buying through Zeroing works: you pay each brand on its own checkout. Delivery, returns, refunds, cancelling, and what to do if something goes wrong."),
    "legal.html": ("Disclaimer, privacy and terms · Zeroing",
                   "How Zeroing handles your data, what we publish and why, our terms of use, and how to raise a grievance with us."),
    "explore.html": ("Explore homegrown Indian brands by shelf · Zeroing",
                     "Skincare, clothing, food, home and more from homegrown Indian brands, read from each brand's own site. Pick a category or a brand, or check any product in Boot."),
    "journal/index.html": ("Journal · Buying well in India · Zeroing",
                           "Short, sourced notes from Zeroing and Boot: how to read an Indian product label, the 30-day lowest price rule, and why Zeroing exists."),
    "magazine/index.html": ("The Other Details: a magazine about who makes things · Zeroing", "A free magazine from Zeroing, every second Friday. Crafts, makers, prices and photographs from India, with a source for every number."),
    "magazine/issue-2.html": ("India in six numbers, 2026 · The Other Details, issue 2", "Roads, medicine, petrol, gold, water and data centres: six numbers about India, drawn to true size, each with its source and something you can do."),
    "magazine/issue-3.html": ("New rules from 1 January 2027 in India · The Other Details", "Fraud refunds, the 30-day price rule, train and flight cancellations, and how to complain so it works. What changes for shoppers in India on 1 January 2027."),
    "magazine/issue-4.html": ("How to read a food label in India · The Other Details", "The front of a packet sells. The back has to tell you. Words with a legal meaning, what happened to ORS drinks, and the warning signs that are coming."),
    "magazine/issue-5.html": ("Before you travel in India: safety and shawls · The Other Details", "Why a heated room can kill, what not to bring back from the Andamans, how to check a real pashmina, and seven photographs of the islands."),
    "letter/index.html": ("The Wednesday letter · Zeroing", "One number, one useful thing, one thing made in India and one question. A two-minute email every Wednesday. We don't track who opens it."),
    "magazine/issue-1.html": ("Few hands left: Indian crafts, counted · The Other Details", "Rogan has one family. Patola has three to five. Six Indian crafts counted, how the Udupi sari came back, and how to read a price tag in one minute."),
}
for _p in JOURNAL:
    SEO[f"journal/{_p['slug']}.html"] = (_p.get("seo", _p["title"]) + " · Zeroing", _p.get("desc", _p["dek"]))   # "seo" and "desc" are for search results: under about 62 and 156 characters
JOURNAL_SEARCH = {"thirty-day-price-rule": ["30-day lowest price rule in India from 1 January 2027", "From 1 January 2027, online shops in India that announce a price cut must show the lowest price of the last 30 days. What it says and how to check a sale."], "read-an-indian-label": ["Product label rules in India: 7 things to check", "Seven things a packed product sold in India must show: maker, origin, name, quantity, date, MRP and complaint contact, with the rule behind each one."], "sustainable-brands-in-india": ["Sustainable brands in India: 5 questions to ask", "Five questions that test a green claim, what India's rules have asked since October 2024, and Indian makers who say exactly what they do."]}   # written the way people ask, checked 28 December 2026
for _s, (_t, _d2) in JOURNAL_SEARCH.items():
    SEO[f"journal/{_s}.html"] = (_t + (" · Zeroing" if len(_t) < 51 else ""), _d2)


def _clean_path(rel):
    if rel == "index.html":
        return ""
    if rel.endswith("/index.html"):
        return rel[:-10]
    return rel[:-5] if rel.endswith(".html") else rel


STUDY_TITLES = {
    "the-other-details/wood-stone-wood.html": "Kath-kuni walls: why wood and stone stand · The Other Details",
    "the-other-details/bus-stop.html": "Delhi bus stops: how long the wait is · The Other Details",
    "the-other-details/rain-basera.html": "Night shelters in Delhi: why 58 in 100 said no · The Other Details",
    "the-other-details/roads.html": "Road deaths in India: 485 a day, explained · The Other Details",
    "the-other-details/medicine.html": "Jan Aushadhi medicine price vs branded · The Other Details",
    "the-other-details/ethanol.html": "E20 petrol mileage loss in India · The Other Details",
    "the-other-details/method.html": "How The Other Details checks data · Zeroing research lab",
    "the-other-details/straw.html": "Punjab's falling groundwater, explained · The Other Details",
    "the-other-details/data-centres.html": "Data centres in India, and where they are · The Other Details",
    "the-other-details/gold.html": "Gold in Indian homes, in numbers · The Other Details",
}

# Search snippets show about 155 characters; these keep each study's summary whole.
STUDY_DESCS = {
    "the-other-details/wood-stone-wood.html": "Old houses in Himachal stack wood and stone with no cement. Shake two rooms yourself, one of stone and one with wood in between, and see which stands.",
    "the-other-details/bus-stop.html": "At half of Delhi’s bus stops the average wait is over 15 minutes, and by five the shade has moved away. What the reports say, and a stop drawn again.",
    "the-other-details/rain-basera.html": "In three winters 27,627 people were found asleep outside in Delhi. 16,089 refused a shelter. What the reports say, and a rain basera drawn again.",
    "the-other-details/ethanol.html": "20 in 100 litres of petrol in India is now ethanol. What E20 costs in mileage, the water behind each litre, and what the sources say.",
    "the-other-details/medicine.html": "₹229 against ₹18.70 for the same strip. Why branded medicine costs more in India, what Jan Aushadhi offers, and what families pay themselves.",
    "the-other-details/straw.html": "Punjab pumps 152% of its safe yearly groundwater draw, against about 61% for India. Why farms need a longer straw every generation.",
    "the-other-details/method.html": "How The Other Details checks data: every figure traced to the report that first published it, dated, and drawn with the chart that fits.",
}


def extra_ld(rel, html, url, title, desc):
    """Structured data beyond the home and podcast pages: episodes, guests, brands, studies, breadcrumbs."""
    import re as _re
    out = []
    org = {"@type": "Organization", "name": "Zeroing", "url": SITE}
    crumbs = [("Zeroing", SITE)]
    if rel == "episodes/vijay-kumar-shukla.html":
        crumbs += [("Independent Society", SITE + "independent-society"), ("Vijay Kumar Shukla", url)]
    elif rel.startswith("episodes/"):
        crumbs += [("Independent Society", SITE + "independent-society"), ("Akanksha Sood Singh", url)]
        series = {"@type": "PodcastSeries", "name": "Independent Society", "url": SITE + "independent-society"}
        guest = {"@type": "Person", "name": "Akanksha Sood Singh", "jobTitle": "Wildlife filmmaker",
                 "sameAs": ["https://www.instagram.com/themrsass/", "https://thegaiapeople.com"]}
        host = {"@type": "Person", "name": "Anshul Kumar", "sameAs": ["https://www.instagram.com/anzhuls/"]}
        months = {m: i for i, m in enumerate(["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], 1)}
        for i, p in enumerate(PODCAST["parts"], 1):
            d, m, y = p["date"].split()
            iso = f"{y}-{months[m]:02d}-{int(d):02d}"
            ep = {"@type": "PodcastEpisode", "name": p["title"], "episodeNumber": i, "datePublished": iso,
                  "url": url + "#parts", "partOfSeries": series, "actor": [guest], "creator": host,
                  "associatedMedia": {"@type": "MediaObject", "contentUrl": p["spotify"]}}
            out.append(ep)
            v = _re.search(r"v=([\w-]+)", p.get("youtube") or "")
            if v:
                out.append({"@type": "VideoObject", "name": f"{p['title']} | Independent Society Ep.{i:02d}",
                            "description": f"Akanksha Sood Singh in conversation with Anshul Kumar. {p['label']} of the conversation on Independent Society by Zeroing.",
                            "thumbnailUrl": f"https://i.ytimg.com/vi/{v.group(1)}/hqdefault.jpg", "uploadDate": iso,
                            "contentUrl": p["youtube"], "embedUrl": f"https://www.youtube.com/embed/{v.group(1)}", "publisher": org})
    elif rel.startswith("brands/"):
        b = next((x for x in BRANDS if x["slug"] == rel[7:-5]), None)
        if b:
            crumbs += [("Our brands", SITE + "community"), (b["name"], url)]
            brand = {"@type": "Brand", "name": b["name"], "description": b["line"], "url": url}
            if b.get("logo"):
                brand["logo"] = SITE + "media/" + b["logo"].lstrip("/")   # b["logo"] is a bare file name after mf()
            out.append(brand)
    elif rel.startswith("the-other-details/") and rel != "the-other-details/index.html":
        crumbs += [("The Other Details", SITE + "the-other-details/"), (title.split(" · ")[0], url)]
        out.append({"@type": "Article", "headline": title.split(" · ")[0][:110], "description": desc, "url": url,
                    "inLanguage": "en-IN", "author": {"@type": "Organization", "name": "The Other Details", "url": SITE + "the-other-details/"},
                    "publisher": org, "isAccessibleForFree": True})
    elif rel in ("community.html", "shop.html", "join.html", "sell.html", "independent-society.html", "the-other-details/index.html", "contact.html", "take-part.html", "standards.html"):
        crumbs += [(title.split(" · ")[0], url)]
    elif rel == "brands-we-admire.html":
        crumbs += [("The Zeroing standard", SITE + "standards"), ("Homegrown brands worth knowing", url)]
        out.append({"@type": "Article", "headline": "Homegrown Indian brands worth knowing", "description": desc, "url": url,
                    "inLanguage": "en-IN", "author": org, "publisher": org, "isAccessibleForFree": True, "dateModified": "2026-12-16"})
        items = _re.findall(r'<h3>([^<]+)</h3>\s*<p class="what-happened">.*?<p class="src"><a href="([^"]+)"', html, _re.S)
        out.append({"@type": "ItemList", "name": "Homegrown Indian brands worth knowing", "itemListElement": [
            {"@type": "ListItem", "position": i, "item": {"@type": "Brand", "name": _re.sub(r"&amp;", "&", n), "url": u}}
            for i, (n, u) in enumerate(items, 1)]})
    elif rel.startswith("journal/") and rel != "journal/index.html":
        p = next((x for x in JOURNAL if x["slug"] == rel[8:-5]), None)
        if p:
            crumbs += [("Journal", SITE + "journal/"), (p["title"], url)]
            pic = SITE + ("boot/icon-512.png" if p["image"][0] == "boot" else "media/" + p["image"][0])
            out.append({"@type": "Article", "headline": p["title"][:110], "description": p["dek"], "url": url, "image": pic,
                        "datePublished": p["date"], "dateModified": p["date"], "inLanguage": "en-IN",
                        "author": org, "publisher": {**org, "logo": {"@type": "ImageObject", "url": SITE + "icon-512.png"}},
                        "isAccessibleForFree": True, "mainEntityOfPage": url,
                        **({"citation": [u for _, u in p["sources"]]} if p["sources"] else {})})
    elif rel in ("journal/index.html", "explore.html"):
        crumbs += [(title.split(" · ")[0], url)]
        if rel == "journal/index.html":
            out.append({"@type": "Blog", "name": "Zeroing Journal", "url": url, "publisher": org, "inLanguage": "en-IN",
                        "blogPost": [{"@type": "BlogPosting", "headline": x["title"], "url": SITE + "journal/" + x["slug"], "datePublished": x["date"]} for x in JOURNAL]})
    elif rel.startswith("magazine/"):
        crumbs += [("The Other Details", SITE + "magazine/")] + ([] if rel.endswith("index.html") else [(title.split(" · ")[0], url)])
        i = next((x for x in ISSUES if rel == f'magazine/{x["slug"]}.html'), None)
        if i:
            out.append({"@type": "PublicationIssue", "issueNumber": str(i["n"]), "name": i["title"], "description": i["dek"], "datePublished": i["date"], "url": url, "image": SITE + "magazine/" + i["cover"], "inLanguage": "en-IN", "publisher": org, "isAccessibleForFree": True, "isPartOf": {"@type": "Periodical", "name": "The Other Details", "url": SITE + "magazine/", "publisher": org}})
    elif rel in ("buying.html", "get-boot.html", "legal.html"):
        crumbs += [(title.split(" · ")[0], url)]
    elif rel in ("playbooks.html", "funding-guide.html", "deeper.html"):
        crumbs += [(title.split(" · ")[0], url)]
        out.append({"@type": "Article", "headline": title.split(" · ")[0][:110], "description": desc, "url": url,
                    "inLanguage": "en-IN", "author": org, "publisher": org, "isAccessibleForFree": True})
    if len(crumbs) > 1:
        out.append({"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i, "name": n, "item": u} for i, (n, u) in enumerate(crumbs, 1)]})
    return out


def add_utm(html, rel):
    """Tag links out to member brands, so each brand can see the visits Zeroing sends it."""
    import re as _re
    hosts = [_re.sub(r"^https?://(www\.)?", "", x["site"]).strip("/") for x in BRANDS if x.get("site")]
    if not hosts:
        return html
    camp = _re.sub(r"[^a-z0-9]+", "-", rel.replace(".html", "").lower()).strip("-") or "home"
    pat = _re.compile(r'href="(https?://(?:www\.)?(?:' + "|".join(map(_re.escape, hosts)) + r')[^"#]*)(#[^"]*)?"')

    def sub(m):
        url = m.group(1).replace("&amp;", "&")
        if "utm_" in url:
            return m.group(0)
        url += ("&" if "?" in url else "?") + "utm_source=zeroingnow&utm_medium=referral&utm_campaign=" + camp
        return 'href="' + url.replace("&", "&amp;") + (m.group(2) or "") + '"'
    return pat.sub(sub, html)


def share_tags():
    """Give every built page a canonical address and a preview card for WhatsApp, LinkedIn, X and others."""
    import glob, re as _re, datetime as _dt
    for full in glob.glob(os.path.join(OUT, "**", "*.html"), recursive=True):
        rel = os.path.relpath(full, OUT).replace(os.sep, "/")
        if rel.startswith(("media/", "app/in/")):  # app/in holds a sign-in note for a moment: nothing is added to it, no visitor counter either
            continue
        html = open(full, encoding="utf-8").read()
        own_count = rel in ("app/index.html", "boot/index.html")  # the app and Boot count in their own, stricter way: no page address, no words, no automatic clicks
        if "posthog.init" not in html and "<head>" in html and not own_count and not rel.startswith("lab/"):
            # pages built outside full_doc (The Other Details, made by research.py) get the same visitor count
            html = html.replace("<head>", "<head>\n" + (ANALYTICS.replace("autocapture:true", "autocapture:false") if rel.startswith(("boot/", "app/")) else counter(html)), 1)
            open(full, "w", encoding="utf-8").write(html)
        if 'property="og:title"' in html:
            continue

        def clean(m):
            path, frag = m.group(1), m.group(2) or ""
            if path == "index" or path.endswith("/index"):
                path = path[:-5] or "./"
            return f'href="{path}{frag}"'
        html = _re.sub(r'href="(?!https?:|mailto:|tel:|//)([^"#?]*?)\.html(#[^"]*)?"', clean, html)
        url = SITE + _clean_path(rel)
        seo = SEO.get(rel)
        if rel.startswith("brands/"):
            b = next((x for x in BRANDS if x["slug"] == rel[7:-5]), None)
            if b:
                seo = (f"{b['name']}: {b['makes'] or b['line']} · Zeroing",
                       f"{b['name']}: {b['line'].rstrip('.')}. See how it is made, and buy from the brand's own shop."[:158])
        if seo:
            html = _re.sub(r"<title>.*?</title>", "<title>" + E(seo[0]) + "</title>", html, count=1, flags=_re.S)
            html = _re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="' + E(seo[1]) + '">', html, count=1)
        html = html.replace('<html lang="en">', '<html lang="en-IN">', 1)
        title = (_re.search(r"<title>(.*?)</title>", html, _re.S) or [None, "Zeroing"])[1].strip()
        desc = (_re.search(r'<meta name="description" content="([^"]*)"', html) or [None, ""])[1]
        hero = _re.search(r'class="hero-photo[^"]*">(?:<img src|<video[^>]*? poster)="([^"]+)"', html)
        image = SITE + "media/share.jpg"
        if hero and rel.startswith(("brands/", "episodes/")):
            image = hero.group(1) if hero.group(1).startswith("http") else SITE + _re.sub(r"^(\.\./)+", "", hero.group(1))
        lab_img = _re.search(r'<img src="(media/[^"]+\.jpg)"', html)
        if rel.startswith("the-other-details/") and lab_img:
            image = SITE + "the-other-details/" + lab_img.group(1)
        if rel == "the-other-details/rain-basera.html":
            image = SITE + "the-other-details/media/rb-share.jpg"
        if rel in ("the-other-details/wood-stone-wood.html", "the-other-details/bus-stop.html"):
            image = SITE + "the-other-details/media/" + ("ws" if "wood" in rel else "bs") + "-share.jpg"
        if rel == "magazine/index.html" or rel.startswith("magazine/issue-"):   # a shared issue shows its own cover
            pic = f'share-{ISSUES[0]["slug"] if rel.endswith("index.html") else rel[9:-5]}.jpg'; image = f"{SITE}magazine/img/{pic}?v={sha('img', pic)}"
        if rel == "independent-society.html":
            image = SITE + "media/ep-conversation.jpg"
        if rel.startswith("episodes/"):
            image = SITE + ("media/share.jpg" if "shukla" in rel else "media/as-portrait.jpg")
        if rel in STUDY_DESCS:
            desc = E(STUDY_DESCS[rel])
            html = _re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="' + desc + '">', html, count=1)
        if rel in STUDY_TITLES:
            title = STUDY_TITLES[rel]
            html = _re.sub(r"<title>.*?</title>", "<title>" + E(title) + "</title>", html, count=1, flags=_re.S)
        tags = (f'\n<link rel="canonical" href="{url}">'
                f'\n<link rel="alternate" type="application/rss+xml" title="The Other Details, by Zeroing" href="{SITE}feed.xml">'
                f'\n<meta property="og:type" content="website"><meta property="og:site_name" content="Zeroing"><meta property="og:locale" content="en_IN">'
                f'\n<meta property="og:url" content="{url}"><meta property="og:title" content="{title}">'
                f'\n<meta property="og:description" content="{desc}"><meta property="og:image" content="{image}">'
                f'\n<meta name="twitter:card" content="summary_large_image">')
        if rel in ("index.html", "independent-society.html"):
            import json as _json
            org = {"@type": "Organization", "@id": SITE + "#org", "name": "Zeroing",
                   "alternateName": ["Zeroing India", "zeroingnow", "Zeroing Now"], "url": SITE, "logo": SITE + "icon-512.png",
                   "description": "Zeroing is a New Delhi home for homegrown Indian brands, the Independent Society podcast and The Other Details research lab.",
                   "email": "contact@zeroingnow.com", "foundingLocation": {"@type": "Place", "name": "New Delhi, India"}, "legalName": "Zero India", "address": {"@type": "PostalAddress", "streetAddress": "124-GF/AK-III, Indirapuram", "addressLocality": "Ghaziabad", "addressRegion": "Uttar Pradesh", "postalCode": "201014", "addressCountry": "IN"}, "areaServed": "IN",
                   "founder": {"@type": "Person", "name": "Anshul Kumar", "sameAs": ["https://www.instagram.com/anzhuls/"]},
                   "brand": [{"@type": "Brand", "name": b["name"], "url": b.get("site") or b.get("website")} for b in BRANDS if (b.get("site") or b.get("website")) and b.get("show_on_home", True)],
                   "sameAs": [u for u in ["https://www.instagram.com/zeroingnow/", "https://www.instagram.com/theotherdetails/",
                                          "https://www.youtube.com/@zeroingnow", PODCAST.get("spotify_show", ""),
                                          "https://github.com/zeroingindia-png"] if u]}
            faq = {"@type": "FAQPage", "mainEntity": [
                {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in [
                    ("What is Zeroing?", "Zeroing is where things made in India meet the people who made them. Its free app shows over " + THINGS + " things from Indian makers, and tells you who made each one, where and from what. It is run by Zero India, New Delhi."),
                    ("How do I buy something on Zeroing?", "Pick a product, see who made it, then buy it from the maker. You pay the brand in its own shop, and the brand packs and sends it. Zeroing takes no payment."),
                    ("How can I check a product before I buy it?", "Paste its link into Boot, Zeroing's free tool. It reads the page and tells you what the seller has said about who made it, what it is made of, the price and returns, and what is missing."),
                    ("Which brands work with Zeroing?", "Indso (botanical skincare), Ampor Eyewear, Vedi Kade (modern clothing with Tamil history in it) and Syzygy Living (design homeware), with three more brands that joined in 2026."),
                    ("What is Independent Society?", "Independent Society is Zeroing's podcast: one person at a time, a long honest conversation about working life in India. It is hosted by Anshul Kumar and is on Spotify and YouTube."),
                    ("What is The Other Details?", "The Other Details is the research lab of Zeroing. It traces every number it publishes to the page it was first printed on."),
                    ("How can a brand join Zeroing?", "A brand applies on the Join page, says what it makes and names one door it could open for another brand. Zeroing replies within 14 days.")]]}
            data = org if rel == "index.html" else {
                "@type": "PodcastSeries", "name": "Independent Society", "url": url, "author": {"@type": "Person", "name": "Anshul Kumar"},
                "publisher": org, "sameAs": [PODCAST.get("spotify_show", "")], "description": desc}
            data["@context"] = "https://schema.org"
            tags += '\n<script type="application/ld+json">' + _json.dumps(data, ensure_ascii=False) + "</script>"
        for d in extra_ld(rel, html, url, title, desc):
            d["@context"] = "https://schema.org"
            tags += '\n<script type="application/ld+json">' + __import__("json").dumps(d, ensure_ascii=False) + "</script>"
        if rel.startswith("lab/"):
            tags += '\n<meta name="robots" content="noindex">'
        html = html.replace("</title>", "</title>" + tags, 1)
        open(full, "w", encoding="utf-8").write(html)
    urls, days = [], {}
    for full in sorted(glob.glob(os.path.join(OUT, "**", "*.html"), recursive=True)):
        rel = os.path.relpath(full, OUT).replace(os.sep, "/")
        if rel.startswith(("media/", "lab/", "app/in/", "app/t/", "android/", "ios/")) or rel in ("404.html", "boot/desk.html"):
            continue
        txt = open(full, encoding="utf-8").read()
        if 'name="robots" content="noindex"' in txt:
            continue
        own = _re.search(r'rel="canonical" href="([^"]+)"', txt)   # the address the page itself gives, so search engines see one address for one page
        u = own.group(1) if own else SITE + _clean_path(rel)
        if not u.startswith(SITE):   # an issue belongs to theotherdetails.com, which has its own list
            continue
        when = _re.search(r'"date(?:Modified|Published)":\s*"(\d{4}-\d\d-\d\d)', txt)   # only a date the page itself states
        if when:
            days[u] = when[1]
        if u not in urls:
            urls.append(u)
    open(os.path.join(OUT, "sitemap.xml"), "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{u}</loc>" + (f"<lastmod>{days[u]}</lastmod>" if u in days else "") + "</url>\n" for u in urls) + "</urlset>\n")
    bots = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Google-Extended", "Applebot-Extended", "CCBot"]
    open(os.path.join(OUT, "robots.txt"), "w").write("User-agent: *\nAllow: /\n\n" + "".join(f"User-agent: {b}\nAllow: /\n\n" for b in bots) + "".join(f"Sitemap: {SITE}{m}\n" for m in ("sitemap.xml", "boot/guides/sitemap.xml", "boot/brands/sitemap.xml", "boot/search/sitemap.xml", "boot/india/sitemap.xml")))
    lines = ["# Zeroing", "",
             f"> Zeroing (zeroingnow.com) is where things made in India meet the people who made them. Run by Zero India, New Delhi. Its free app shows over {THINGS} things from {SHOWN} Indian makers, each with a tag that says who made it, where and from what, and what its page does not say. There are pages on {KNOWN} brands. Each brand sells from its own shop. Boot, its free tool, reads any product page before you buy. Zeroing also runs Independent Society, a long-form podcast about working life in India, and The Other Details, a research lab that traces every number it publishes to its source.", "",
             "## Brands"]
    for b in BRANDS:
        site = f" Shop: {b['site']}." if b.get("site") else ""
        lines.append(f"- [{b['name']}]({SITE}brands/{b['slug']}): {b['line']}{site}")
    import open_data
    lines += open_data.llms(OUT, SITE, JOURNAL, ISSUES, len(open_data.crafts(ROOT)))
    lines += ["", "## Pages",
              f"- [Home]({SITE}): what Zeroing is and why it exists",
              f"- [Our brands]({SITE}community): the brands and what we learned from similar efforts",
              f"- [Shop the brands]({SITE}shop): buy from each brand on its own shop; practices labelled Founder says, Proof shared or Checked by Zeroing",
              f"- [Independent Society]({SITE}independent-society): the podcast, hosted by Anshul Kumar (Instagram @anzhuls), on Spotify and YouTube",
              f"- [Akanksha Sood Singh episode]({SITE}episodes/akanksha-sood-singh): wildlife filmmaker, two parts",
              f"- Episode 01 (19 June 2026) and Episode 02 (23 October 2026): Akanksha Sood Singh with Anshul Kumar, on Spotify and YouTube (youtube.com/watch?v=YZ1K7wolPtA, youtube.com/watch?v=Uqa-n-kpuPQ)",
              f"- Coming next on Independent Society: Inderjeet Singh, shot putter; then [Vijay Kumar Shukla]({SITE}episodes/vijay-kumar-shukla), retired CBI investigator",
              f"- Studies: [Why a wall of wood and stone without cement stands]({SITE}the-other-details/wood-stone-wood), [Bus stops in Delhi: the wait and the shade]({SITE}the-other-details/bus-stop), [Night shelters in Delhi, and a rain basera drawn again]({SITE}the-other-details/rain-basera), [Roads]({SITE}the-other-details/roads), [Medicine]({SITE}the-other-details/medicine), [Ethanol]({SITE}the-other-details/ethanol), [Data centres]({SITE}the-other-details/data-centres), [Gold]({SITE}the-other-details/gold), [Groundwater: the 10-metre straw]({SITE}the-other-details/straw), [How we check data]({SITE}the-other-details/method)",
              f"- [The Other Details]({SITE}the-other-details/): research lab studies on old walls, bus stops, night shelters, data centres, gold, roads, medicine and ethanol, with reels on YouTube @zeroingnow",
              f"- [Take part]({SITE}take-part): vote on the next research topic, nominate a podcast guest, volunteer to translate",
              f"- [Open notebook]({SITE}playbooks): lessons for small brands from Indso's own store and ads",
              f"- [Startup money guide]({SITE}funding-guide): government and angel funding routes in India, common scams, and official places to check or complain",
              f"- [The Zeroing standard]({SITE}standards): eight questions Zeroing asks every brand, with a thin and a full answer to each; how its own three brands do today; and four Indian marks shoppers can check (Handloom Mark, Silk Mark, Hallmark, Craftmark)",
              f"- [Explore]({SITE}explore): categories and brands from Boot's list of homegrown Indian picks, each read from the brand's own site",
              f"- [Map of India]({SITE}boot/india/): tap a state, then a district, to see what it is known for, from the government's One District One Product list, and the makers we know there. In English and Hindi",
              f"- [Names India protects]({SITE}boot/names/): protected names (GI tags) state by state, what a tag doesn't tell you, and thirty old things with room to grow. In English and [Hindi]({SITE}boot/names/hi.html)",
              f"- [Journal]({SITE}journal/): short, sourced notes from Zeroing and Boot",
              *[f"- [{p['title']}]({SITE}journal/{p['slug']}): {p['dek']}" for p in JOURNAL],
              f"- [Homegrown brands worth knowing]({SITE}brands-we-admire): seven Indian brands Zeroing admires but does not partner with (Phool, Malai, 11.11, Raw Mango, The Whole Truth, Blue Tokai, Paper Boat), each with sources",
              f"- [Join]({SITE}join): how a brand applies",
              f"- [One sari, seven layers]({SITE}deeper): everything one product page should tell you, and the part nobody has told us",
              f"- [Contact]({SITE}contact): contact@zeroingnow.com, Instagram and YouTube @zeroingnow",
              "", "## Notes", "- Zeroing does not sell products itself and takes no payment.", "- Claims about how brands make things are labelled by how far they have been checked."]
    open(os.path.join(OUT, "llms.txt"), "w").write("\n".join(lines) + "\n")


if __name__ == "__main__":
    build()
    doors_elsewhere()
    import own_address; own_address.run(OUT)
