import re
"""The Wednesday letter: one JSON file a week in src/letter, turned into the email, a page to read it on, and letter/next.json for the engine.
How to write one: zeroing-boot/docs/LETTER.md. "approved" becomes true only when ZI has said yes to that letter."""
import datetime, glob, json, os
from html import escape as E

HERE = os.path.dirname(os.path.abspath(__file__)); SITE = "https://zeroingnow.com/"
INK, SOFT, RED, PAPER, SAND, LINE = "#24211d", "#5f5950", "#a92c22", "#f6f1e8", "#ebe3d5", "#ddd4c4"
SERIF, SANS = "Georgia,'Times New Roman',serif", "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"
day = lambda d: datetime.date.fromisoformat(d).strftime("%-d %B %Y")


def load():
    return sorted((json.load(open(f, encoding="utf-8")) for f in glob.glob(os.path.join(HERE, "src/letter/20*.json"))), key=lambda l: l["date"], reverse=True)


def where(l, to, thing_id, items):
    if to.startswith("THING:"):
        b, n = to[6:].split("|"); i = next(x for x in items if x["brand"] == b and x["name"] == n); to = "app/?from=letter#/t/" + thing_id(i["url"]); return SITE + to
    p, _, h = to.partition("#"); return f"{SITE}{p}?utm_source=letter&utm_medium=email&utm_campaign={l['date']}" + ("#" + h if h else "")


def bars(b):
    """Bars made of table cells: they show even where a mail app hides pictures. Widths are true to the numbers."""
    top = max(x[1] for x in b)
    return "".join(f'<p style="margin:16px 0 6px;font:15px/1.4 {SANS};color:{SOFT}">{E(t)}</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="{round(v / top * 78)}%" bgcolor="{c}" style="height:44px;border-radius:6px;font-size:1px;line-height:1px">&nbsp;</td><td style="padding-left:12px;font:24px/1 {SERIF};color:{INK};white-space:nowrap">{E(s)}</td></tr></table>' for t, v, s, c in b)


def part(l, k, go, soft):
    s = l[k]; p = lambda t: f'<p style="margin:14px 0 0;font:17px/1.6 {SANS};color:{INK}">{E(t)}</p>'
    a = f'<p style="margin:22px 0 0"><a href="{E(go(s["link"][1]))}" style="display:inline-block;font:600 16px/1 {SANS};color:{INK};text-decoration:none;border:1px solid {INK};border-radius:99px;padding:14px 22px">{E(s["link"][0])}</a></p>' if s.get("link") else ""
    return f'<tr><td class="px" bgcolor="{SAND if soft else PAPER}" style="padding:38px 40px 42px"><p style="margin:0;font:600 14px/1.3 {SANS};color:{RED}">{E(s["kicker"])}</p><h2 style="margin:8px 0 0;font:400 30px/1.15 {SERIF};color:{INK}">{E(s["title"])}</h2>{bars(s["bars"]) if s.get("bars") else ""}{"".join(p(t) for t in s["text"])}{a}</td></tr>'


def email(l, go):
    body = "".join(part(l, k, go, n % 2 == 0) for n, k in enumerate(("number", "useful", "thing", "question")))
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>{E(l["subject"])}</title><style>@media(max-width:560px){{.px{{padding-left:22px!important;padding-right:22px!important}}}}</style></head>
<body style="margin:0;background:{SAND}"><div style="display:none;max-height:0;overflow:hidden">{E(l["preview"])}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="{SAND}"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px" bgcolor="{PAPER}">
<tr><td class="px" style="padding:30px 40px 6px"><a href="{SITE}?utm_source=letter"><img src="{SITE}letter/zeroing.png" alt="Zeroing" width="132" height="32" style="display:block;border:0"></a><p style="margin:26px 0 0;font:14px/1.4 {SANS};color:{SOFT}">Wednesday, {day(l["date"])}</p></td></tr>
<tr><td class="px" style="padding:4px 40px 34px">{"".join(f'<p style="margin:12px 0 0;font:21px/1.45 {SERIF};color:{INK}">{E(t)}</p>' for t in l["hello"])}</td></tr>
{body}
<tr><td class="px" bgcolor="{INK}" style="padding:30px 40px 36px;font:14px/1.6 {SANS};color:#d9d1c4"><p style="margin:0">You asked for this letter and pressed yes. It comes on Wednesdays. We don't track who opens it.</p><p style="margin:12px 0 0"><a href="{{{{stop}}}}" style="color:#fff">Stop the letter</a>, and we delete your address.</p><p style="margin:12px 0 0">Zero India, 124-GF/AK-III, Indirapuram, Ghaziabad 201014, Uttar Pradesh. contact@zeroingnow.com</p></td></tr>
</table></td></tr></table></body></html>"""


def plain(l, go):
    o = [*l["hello"], ""]
    for k in ("number", "useful", "thing", "question"):
        s = l[k]; o += [s["kicker"].upper(), s["title"], *[f"{b[0]}: {b[2]}" for b in s.get("bars", [])], "", *s["text"]] + ([f'{s["link"][0]}: {go(s["link"][1])}'] if s.get("link") else []) + ["", ""]
    return "\n\n".join(x for x in "\n".join(o).split("\n") if x) + "\n\nStop the letter: {{stop}}\nZero India, 124-GF/AK-III, Indirapuram, Ghaziabad 201014, Uttar Pradesh"


FORM = """<form class="lt-form letter ph-no-capture" data-form="newsletter" novalidate><input class="hp" type="text" name="company_website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="row"><label class="sr-only" for="lt-email">Email</label><input type="email" id="lt-email" name="email" placeholder="you@example.com" autocomplete="email" required><button type="submit">Send me the letter</button></div><p class="consent" data-consent>Press it and we email you once, to check it is you. Say yes there, and a letter comes on Wednesdays. Stop any time.</p><p class="status" role="status"></p></form>"""
CSS = """<style>.lt{max-width:1180px;margin:0 auto;padding:clamp(120px,16vh,170px) var(--edge) clamp(60px,9vw,120px);display:grid;gap:clamp(34px,5vw,80px)}@media(min-width:900px){.lt{grid-template-columns:1fr 1.1fr;align-items:start}}.lt h1{font:400 clamp(2.7rem,1.8rem + 4vw,5rem)/1.02 var(--serif,Georgia,serif);letter-spacing:-.02em;margin:0}.lt .lede{font-size:1.2rem;line-height:1.55;margin:20px 0 26px;max-width:32em}.lt-form.letter input[type=email]{color:var(--ink);border-color:rgba(36,33,29,.35);background:#fff}.lt-form.letter input::placeholder{color:rgba(36,33,29,.55)!important}.lt-form.letter button{background:var(--ink);color:var(--paper)}.lt-form.letter p.consent,.lt .note{color:rgba(36,33,29,.74)}.lt iframe{width:100%;border:1px solid rgba(36,33,29,.14);border-radius:18px;background:#f6f1e8;display:block}.lt-ask{border:1px solid rgba(36,33,29,.16);border-radius:18px;padding:26px}.lt-past{list-style:none;padding:0;margin:30px 0 0}.lt-past a{display:flex;justify-content:space-between;gap:16px;padding:16px 0;border-top:1px solid rgba(36,33,29,.14)}</style>"""
JS = """<script>(function(){var q=new URLSearchParams(location.search),k=q.get('yes')?'yes':q.get('stop')?'stop':'',t=k&&q.get(k),f=document.getElementById('lt-new'),a=document.getElementById('lt-ask');if(!k)return;history.replaceState(null,'',location.pathname);f.hidden=true;a.hidden=false;
var W={yes:['One press, and it is yours.','The letter comes on Wednesdays.','Yes, send it to me','You are on the list. See you on Wednesday.'],stop:['Stop the letter?','We will delete your address. You can ask for the letter again whenever you like.','Stop it','Done. Your address is deleted, and no more letters will come.']}[k],b=a.querySelector('button'),s=a.querySelector('.status');a.querySelector('h2').textContent=W[0];a.querySelector('p').textContent=W[1];b.textContent=W[2];
b.onclick=function(){b.disabled=true;s.textContent='One moment.';fetch('https://zeroing-boot.zeroingindia.workers.dev/api/letter/'+k,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({t:t})}).then(function(r){return r.json()}).then(function(j){if(j.on||j.off){a.querySelector('h2').textContent=W[3];a.querySelector('p').hidden=true;b.hidden=true;s.textContent=''}else{s.textContent=j.error||'That did not work. Try again.';b.disabled=false}}).catch(function(){s.textContent='That did not go through. Check your connection and try again.';b.disabled=false})}})();</script>"""


def index(l, out):
    past = "".join(f'<li><a href="{x["date"]}"><b>{E(x["subject"])}</b><span>{day(x["date"])}</span></a></li>' for x in out[1:])
    show = f'<div><iframe src="{out[0]["date"]}" title="The letter of {day(out[0]["date"])}" height="720" loading="lazy"></iframe></div>' if out else '<div class="note"><p><b>What comes in it</b></p><p>One number, drawn so you can see it. One useful thing for the week. One thing made in India and who makes it. One question for you.</p></div>'
    return CSS + f'<section class="lt"><div><div id="lt-new"><h1>A letter, on Wednesdays</h1><p class="lede">Two minutes. One number, one useful thing, one thing made here, one question. We don\'t track who opens it.</p>{FORM}</div><div class="lt-ask" id="lt-ask" hidden><h2></h2><p></p><button type="button" class="pill solid"></button><p class="status" role="status"></p></div>{f"<ul class=lt-past>{past}</ul>" if past else ""}</div>{show}</section>' + JS


def build(write, page, full_doc, analytics, thing_id):
    items = json.load(open(os.path.join(HERE, "public/boot/catalog.json"), encoding="utf-8"))["items"]; ls = load(); os.makedirs(os.path.join(HERE, "public/letter"), exist_ok=True)
    for l in ls:
        go = lambda to: where(l, to, thing_id, items); l["_html"], l["_text"] = email(l, go), plain(l, go)
    out = [l for l in ls if l["approved"]]  # a letter is public only once it may go out
    def web(l, h):  # the page on the site: one main heading and a line for search engines, same look as the email
        h = re.sub(r"<h2([^>]*)>(.*?)</h2>", r"<h1\1>\2</h1>", h, count=1, flags=re.S)
        d = l["preview"] if len(l["preview"]) >= 60 else l["preview"] + " The Wednesday letter from Zeroing."
        ld = json.dumps({"@context": "https://schema.org", "@type": "Article", "headline": l["subject"], "description": d, "datePublished": l["date"], "url": f'{SITE}letter/{l["date"]}', "publisher": {"@type": "Organization", "name": "Zeroing"}}, ensure_ascii=False)
        return h.replace("</title>", f'</title><meta name="description" content="{E(d)}"><script type="application/ld+json">{ld}</script>', 1)
    for l in out: write(f'letter/{l["date"]}.html', web(l, l["_html"].replace('<a href="{{stop}}" style="color:#fff">Stop the letter</a>, and we delete your address.', f'<a href="{SITE}letter/" target="_top" style="color:#fff">Get this letter on Wednesdays</a>').replace("You asked for this letter and pressed yes. It comes on Wednesdays.", "This is the web copy.")))
    n = out[0] if out else None
    write("letter/next.json", json.dumps({"date": n["date"], "approved": True, "subject": n["subject"], "text": n["_text"], "html": n["_html"]} if n else {"approved": False}, ensure_ascii=False))
    head, body = page("The Wednesday letter · Zeroing", "One number, one useful thing, one thing made in India and one question. Every Wednesday, by email.", index(None, out), P="../", H="../index.html")
    ld = json.dumps({"@context": "https://schema.org", "@type": "CollectionPage", "name": "The Wednesday letter", "url": f"{SITE}letter/", "publisher": {"@type": "Organization", "name": "Zeroing"}})
    write("letter/index.html", full_doc(head, body).replace(analytics, "").replace("</head>", f'<script type="application/ld+json">{ld}</script></head>', 1))  # no visit counter here: the links in emails end on this page
    return ls
