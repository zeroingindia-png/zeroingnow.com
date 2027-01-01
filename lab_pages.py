"""How The Other Details' studies look: the magazine's paper, one serif, real photographs, numbers drawn true to size.
The facts stay in research.py and src/research; research.py calls these to draw them. No pills, stickers, cards or dark dashboards."""
import html, re
import mag

E = html.escape
plain = lambda s: re.sub(r"\s+", " ", re.sub("<[^>]+>", "", s)).strip()
YT = "https://www.youtube.com/@zeroingnow"
FONTS = '<link rel="stylesheet" href="../fonts/site.css">'
CSS = """
:root{--paper:#f6f1e8;--sand:#ebe3d5;--ink:#24211d;--ink-2:#645d52;--line:rgba(36,33,29,.16);--sindoor:#a92c22;--s:"Instrument Serif",Georgia,serif;--font:"Anek Latin","Anek Devanagari","Segoe UI",system-ui,sans-serif;--e:clamp(20px,5vw,72px)}
*{box-sizing:border-box}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}body{margin:0;background:var(--paper);color:var(--ink);font:400 1.1rem/1.62 var(--font);-webkit-font-smoothing:antialiased}
img,svg{display:block;max-width:100%}a{color:inherit;text-underline-offset:4px;text-decoration-thickness:1px}h1,h2,h3{font-family:var(--s);font-weight:400;letter-spacing:-.015em;margin:0;text-wrap:balance}p{margin:0}:focus-visible{outline:2px solid var(--sindoor);outline-offset:4px;border-radius:3px}:where([id]){scroll-margin-top:28px}
.th{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:18px var(--e)}.th img{width:min(200px,44vw);height:auto}.th nav{display:flex;gap:26px;overflow-x:auto;scrollbar-width:none}.th nav a{text-decoration:none;font-weight:500;white-space:nowrap;padding:11px 0}.th nav a:hover,.th nav a[aria-current]{text-decoration:underline;text-underline-offset:6px}@media(max-width:700px){.th nav{gap:18px}.th nav .w{display:none}}
.w1{max-width:1240px;margin:0 auto;padding:0 var(--e)}.c1{max-width:760px;margin:0 auto;padding:0 var(--e)}
.k{color:var(--sindoor);font-weight:600;font-size:1rem}.dek{font:italic 400 clamp(1.35rem,1.1rem + .9vw,1.8rem)/1.32 var(--s);color:var(--ink-2);margin-top:14px}.src{font-size:.92rem;color:var(--ink-2);line-height:1.5}
.open{padding:clamp(44px,8vw,110px) 0 clamp(40px,6vw,80px)}.open h1{font-size:clamp(3.6rem,1.8rem + 8vw,8.6rem);line-height:.92}.open .dek{max-width:26em}
.list{list-style:none;margin:0;padding:0 0 clamp(60px,9vw,130px);display:grid;gap:clamp(44px,6vw,84px) clamp(24px,4vw,56px)}@media(min-width:800px){.list{grid-template-columns:repeat(6,1fr)}.list li{grid-column:span 3}.list li:first-child{grid-column:1/-1}.list li:first-child a{display:grid;grid-template-columns:1.55fr 1fr;gap:clamp(24px,4vw,60px);align-items:end}.list li:first-child h2{font-size:clamp(2.6rem,1.4rem + 3.4vw,4.8rem)}}
.list a{text-decoration:none;display:block}.list img{width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;filter:saturate(.82)}@media(min-width:800px){.list li:nth-child(n+4){grid-column:span 2}.list li:nth-child(n+4) h2{font-size:clamp(1.7rem,1.2rem + 1.2vw,2.4rem)}}.list h2{font-size:clamp(2rem,1.5rem + 1.8vw,3.1rem);line-height:1.02;margin-top:20px}.list p{color:var(--ink-2);margin-top:12px;max-width:30em}.list a:hover h2{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:6px}
.sand{background:var(--sand);padding:clamp(56px,8vw,120px) 0}.pad{padding:clamp(56px,8vw,120px) 0}.sand h2,.pad h2,.big{font-size:clamp(2.4rem,1.6rem + 3vw,4.4rem);line-height:1}
.ar{list-style:none;margin:34px 0 0;padding:0;columns:1}@media(min-width:860px){.ar{columns:2;column-gap:64px}}.ar li{break-inside:avoid;border-top:1px solid var(--line)}.ar a,.ar span.n{display:block;padding:17px 0;text-decoration:none}.ar b{font:400 1.42rem/1.15 var(--s);display:block}.ar small{font-size:1rem;color:var(--ink-2)}.ar a:hover b{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px}
.two{display:grid;gap:clamp(28px,5vw,80px)}@media(min-width:860px){.two{grid-template-columns:1fr 1.15fr}}.two>div>p+p{margin-top:1em}
form{display:grid;gap:16px}label{font-weight:500}input:not([type=checkbox]),textarea{width:100%;font:inherit;padding:13px 16px;border:1px solid rgba(36,33,29,.34);border-radius:12px;background:#fffdf8;color:inherit}.half{display:grid;gap:16px}@media(min-width:560px){.half{grid-template-columns:1fr 1fr}}.consent{display:flex;gap:10px;font-weight:400;font-size:.98rem;align-items:flex-start}.consent input{width:18px;height:18px;margin-top:4px;flex:none;accent-color:var(--sindoor)}.hp{position:absolute;left:-9999px}
.b{display:inline-block;font:600 1rem/1 var(--font);background:var(--ink);color:var(--paper);border:0;border-radius:99px;padding:16px 26px;text-decoration:none;cursor:pointer;justify-self:start}.b.o{background:none;color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}.b:hover{background:var(--sindoor);color:#fff;box-shadow:none}.bs{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.top{display:flex;flex-direction:column}.top>img{order:2;width:100%;height:min(74vh,760px);object-fit:cover}.top>div{padding:clamp(26px,5vw,72px) var(--e) clamp(26px,4vw,54px);max-width:1240px;width:100%;margin:0 auto}.top h1{font-size:clamp(2.9rem,1.7rem + 5.6vw,6.8rem);line-height:.96;max-width:12em}.top p{font-size:clamp(1.12rem,1rem + .5vw,1.35rem);max-width:38em;margin-top:20px}.top .k{margin:0 0 14px}@media(max-width:700px){.top>img{height:46vh}}
.nums{list-style:none;margin:36px 0 0;padding:0}.nums li{display:grid;gap:4px 40px;padding:22px 0;border-top:1px solid var(--line);align-items:baseline}.nums b{font:400 clamp(2.4rem,1.7rem + 2.6vw,4.2rem)/1 var(--s);color:var(--ink)}.nums .hot{color:var(--sindoor)}@media(min-width:700px){.nums li{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr)}}
.word{margin:28px 0 0;display:grid;gap:18px}.word dt{font:italic 400 1.5rem/1.1 var(--s)}.word dd{margin:4px 0 0;color:var(--ink-2)}
.ch{padding:clamp(48px,7vw,100px) 0;border-top:1px solid var(--line)}.ch .two{align-items:center}.ch h2{font-size:clamp(2.2rem,1.5rem + 2.6vw,3.8rem);line-height:1}.ch p{margin-top:18px}.ch .why{font:italic 400 1.42rem/1.36 var(--s);color:var(--ink)}.ch .why b{font-weight:400;color:var(--sindoor)}.ch img{width:100%;height:auto;aspect-ratio:4/5;object-fit:cover}.ch:nth-of-type(even) .two>div:first-child{order:2}@media(max-width:859px){.ch:nth-of-type(even) .two>div:first-child{order:0}}
.fig svg,.mgv svg{width:100%;height:auto;overflow:visible}.fig text,.mgv text{font-family:var(--font);fill:var(--ink-2);font-size:14px}.fig .val,.mgv .big{font:400 30px var(--s);fill:var(--ink)}.fig .lab{fill:var(--ink)}.key,.mg-key{margin-top:14px!important;color:var(--ink-2);font-size:.95rem}.mgv .r{fill:var(--sindoor)}.mgv .q{fill:rgba(36,33,29,.16)}.mgv .t{fill:#2f7f78}@media(max-width:700px){.fig text,.mgv text{font-size:19px}#f-depth text{font-size:14px}#f-depth .val{font-size:24px}.fig .val,.mgv .big{font-size:34px}}
.wide{width:100%;height:auto;max-height:78vh;object-fit:cover}
.takes{list-style:none;margin:34px 0 0;padding:0}.takes li{font:400 clamp(1.5rem,1.2rem + 1.1vw,2.1rem)/1.26 var(--s);padding:22px 0;border-top:1px solid var(--line)}
.led{width:100%;border-collapse:collapse;margin-top:32px;font-size:1rem}.led th{text-align:left;font-weight:600;padding:0 16px 10px 0}.led td{border-top:1px solid var(--line);padding:13px 16px 13px 0;vertical-align:top}.led td:nth-child(n+3){color:var(--ink-2)}@media(max-width:700px){.led thead{display:none}.led tr{display:grid;padding:14px 0;border-top:1px solid var(--line)}.led td{border:0;padding:1px 0}.led td:nth-child(2){font:400 1.6rem/1.2 var(--s)}}
.pp{padding:clamp(40px,6vw,84px) 0;border-top:1px solid var(--line)}.pp h2{font-size:clamp(2rem,1.4rem + 2.2vw,3.3rem);line-height:1.04;margin-top:8px}.pp .big{color:var(--sindoor);display:block;margin-top:26px}.pp dl{display:grid;gap:22px 44px;margin:28px 0}@media(min-width:760px){.pp dl{grid-template-columns:1fr 1fr}}.pp dt{font-weight:600}.pp dd{margin:4px 0 0;color:var(--ink-2)}.pp ul{margin:0;padding:0;list-style:none;display:grid;gap:8px}
.tf{background:#1b1511;color:#e9e1d3;padding:clamp(48px,7vw,96px) var(--e)}.tf>img{width:min(520px,100%);height:auto}.tf p{max-width:46ch;margin-top:18px}.tf nav{display:flex;flex-wrap:wrap;gap:6px 26px;margin:32px 0;padding-top:26px;border-top:1px solid rgba(233,225,211,.2)}.tf nav a{text-decoration:none;padding:8px 0}.tf nav a:hover{text-decoration:underline}.tf small{opacity:.7}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}
"""
NAV = [("../magazine/", "Issues", "", ""), ("index.html", "Studies", "home", ""), ("papers.html", "Papers", "papers", "w"), ("method.html", "How we check", "method", "w")]


def shell(title, desc, here, main):
    nav = "".join(f'<a href="{u}"{f" class={c}" if c else ""}{" aria-current=page" if k == here else ""}>{t}</a>' for u, t, k, c in NAV)
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(title)}</title><meta name="description" content="{E(desc)}">
<link rel="icon" href="../favicon.ico" sizes="32x32"><link rel="icon" href="../favicon.svg" type="image/svg+xml">{FONTS}<style>{CSS}</style></head>
<body><header class="th"><a href="../magazine/" aria-label="The Other Details, front page"><img src="../magazine/img/tod-ink.webp" alt="The Other Details" width="1200" height="185"></a><nav aria-label="Main">{nav}</nav></header>
<main>
{main}
</main>
<footer class="tf"><img src="../magazine/img/tod-white.webp" alt="The Other Details" width="1200" height="185" loading="lazy"><p>Every figure is traced to the report that first published it. Data belongs to its owners. We only present it, so more people can understand it.</p>
<nav aria-label="More"><a href="../magazine/">The magazine</a><a href="index.html">All studies</a><a href="papers.html">Papers</a><a href="method.html">How we check</a><a href="{YT}" rel="noopener">Films on YouTube</a><a href="https://www.instagram.com/theotherdetails/" rel="noopener">Instagram</a><a href="../">Zeroing</a><a href="../legal.html">Disclaimer and privacy</a><a href="../contact.html">Contact</a></nav><small>© 2026 The Other Details, published by Zeroing. Zero India, New Delhi.</small></footer>
<script src="charts.js"></script>
</body></html>
"""


INDEX = [("wood-stone-wood", "ws-share", "Why doesn’t this wall fall?", "In Himachal, old walls stack wood and stone with no cement. Shake two rooms yourself and see which one stays up."),
         ("bus-stop", "bs-night", "How long can you stand at a bus stop?", "At half of Delhi’s bus stops the average wait is over 15 minutes. By five the roof’s shade has moved five metres away. We drew another stop."),
         ("rain-basera", "rb-night", "Why would anyone choose the pavement?", "58 of every 100 people found sleeping outside in Delhi said no to a shelter. We drew a different one."),
         ("data-centres", "dc-servers", "Where does the internet live, and what does it drink?", "One large data centre can use as much water in a day as 15,000 people."),
         ("straw", "st-fields", "Why does Punjab keep digging for water?", "It pumps 152 litres for every 100 it can safely take."),
         ("gold", "gd-bazaar", "Why do Indian families keep their gold?", "In 2025 they bought 11 percent less of it, and paid 30 percent more."),
         ("roads", "tod-road", "Who dies on India's roads, and when?", "485 people a day. The deadliest hours are six to nine in the evening."),
         ("medicine", "tod-medicine", "Why does the same medicine cost so much more?", "₹229 with a brand name on it. ₹18.70 at a Jan Aushadhi shop."),
         ("ethanol", "tod-farm", "What is in your petrol now, and who pays for it?", "20 litres in every 100 now come from a field.")]
FORM = """<form id="detail" novalidate><input class="hp" type="text" name="company_website" tabindex="-1" autocomplete="off" aria-hidden="true"><div><label for="d-a">Your answer</label><textarea id="d-a" name="answer" required maxlength="1800" rows="5"></textarea></div><div class="half"><div><label for="d-n">Your name</label><input id="d-n" name="name" required maxlength="120" autocomplete="name"></div><div><label for="d-e">Email</label><input id="d-e" name="email" type="email" required autocomplete="email"></div></div><label class="consent" for="d-c"><input type="checkbox" id="d-c" required><span>I agree that Zeroing can keep my answer as a research lead and write to me about it, as set out in the <a href="../legal.html#privacy">privacy notice</a>.</span></label><button class="b" type="submit">Send the detail</button><p class="status" role="status"></p></form>
<script>(function(){var f=document.getElementById('detail'),s=f.querySelector('.status'),b=f.querySelector('button');f.addEventListener('submit',function(e){e.preventDefault();var x=[].find.call(f.elements,function(q){return q.willValidate&&!q.checkValidity()});if(x){s.textContent=x.type==='checkbox'?'Tick the box so we can keep your answer.':x.type==='email'?'Enter an email address like name@example.com.':'Fill in every box.';x.focus();return}
if(f.company_website.value){s.textContent='Thank you.';return}b.disabled=true;s.textContent='Sending.';fetch('https://formsubmit.co/ajax/zeroingindia@gmail.com',{method:'POST',headers:{'content-type':'application/json',accept:'application/json'},body:JSON.stringify({form:'details',answer:f.answer.value,name:f.name.value,email:f.email.value,consent:'yes',_subject:'The Other Details: a detail',_template:'table',_captcha:'false',_replyto:f.email.value})}).then(function(r){return r.json()}).then(function(j){if(String(j.success)==='true'){f.reset();s.textContent='Thank you. It has reached us, and it may become a lead for our research.'}else throw 0}).catch(function(){s.textContent='That did not go through. Try again, or write to contact@zeroingnow.com.'}).then(function(){b.disabled=false})})})();</script>"""


def home(archive):
    items = "".join(f'<li><a href="{s}.html"><img src="media/{i}.jpg" alt="" width="1200" height="800"{"" if n == 0 else " loading=lazy"}><div><h2>{E(q)}</h2><p>{E(a)}</p></div></a></li>' for n, (s, i, q, a) in enumerate(INDEX))
    known = {f"{s}.html" for s, *_ in INDEX}; rest = [(t, d, u) for t, d, u in archive if u not in known]
    more = "".join(f'<li><a href="{u}"><b>{t}</b><small>{d}</small></a></li>' if u else f'<li><span class="n"><b>{t}</b><small>{d} Coming.</small></span></li>' for t, d, u in rest)
    return shell("Studies · The Other Details", "Nine questions about India, answered from the original reports: old walls, bus stops, night shelters, data centres, groundwater, gold, roads, medicine and petrol. Every number has its source.", "home", f"""<div class="w1"><section class="open"><h1>Studies</h1><p class="dek">One question at a time. We open the report behind the headline, check how old the number is, and draw it so you can see it.</p></section>
<ul class="list">{items}</ul></div>
<section class="sand" id="archive"><div class="w1"><h2>Shorter notes</h2><p class="dek">Each began as a question somebody asked us.</p><ul class="ar">{more}</ul><p class="bs"><a class="b o" href="{YT}" rel="noopener">Watch them as films</a></p></div></section>
<section class="pad" id="about"><div class="w1 two"><div><h2>Every story about India gets edited.</h2></div><div><p>The unpaid invoice. The permission letter that sat on a desk for three months. The savings that paid the rent while the work got done. That is the part we keep.</p><p>We do two jobs. We trace every number we print to the page it first appeared on. And we read the proof that brands on Zeroing share about how they make things.</p><p><a href="method.html">How we check a number</a></p></div></div></section>
<section class="sand" id="lead"><div class="w1 two"><div><h2>What part of your work never makes it into the story?</h2><p class="dek">Tell us. It may become the next study. We ask before we use anything.</p></div><div>{FORM}</div></div></section>""")


VERDICT = {"current": "Current", "outdated": "Older figure", "check": "Second-hand", "excluded": "Left out"}


def study(s):
    nums = "".join(f'<li><b{" class=hot" if c == "red" else ""}>{n}</b><span>{l}</span></li>' for l, n, c in s["stats"])
    words = "".join(f"<div><dt>{w}</dt><dd>{d}</dd></div>" for w, d in s["words"]); ch = ""
    for i, c in enumerate(s["chapters"]):
        pic = f'<div class="fig" id="f-{c["fig"]}"></div>' if c["fig"] else f'<img src="media/{c["video"]}.jpg" alt="" loading="lazy" width="800" height="1000">'
        ch += f'<section class="ch"><div class="w1 two"><div>{pic}</div><div><h2>{plain(c["title"])}</h2><p>{c["text"]}</p><p class="why">{re.sub(r"<b>Why it matters[.]</b>", "", c["why"]).strip()}</p><p class="src">{c["src"]}</p></div></div></section>'
        if i == 1 and c["fig"]: ch += f'<img class="wide" src="media/{c["video"]}.jpg" alt="" loading="lazy" width="1600" height="1000">'
    led = "".join(f"<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{VERDICT[d]}</td></tr>" for a, b, c, d in s["ledger"])
    film = f'<p class="bs"><a class="b o" href="{s["_film"]}" rel="noopener">Watch it as a film</a></p>' if s.get("_film") else ""
    t = plain(s["title"] + " " + s["ital"])
    return shell(f"{t} · The Other Details", s["lede"], s["slug"], f"""<header class="top"><img src="media/{s["hero"]}.jpg" alt="" width="1600" height="1000" fetchpriority="high"><div><p class="k">{s["read"]} read</p><h1>{E(t)}</h1><p>{s["lede"]}</p></div></header>
<section class="pad"><div class="w1 two"><div><h2>In four numbers</h2>{film}</div><div><ul class="nums" style="margin-top:0">{nums}</ul></div></div></section>
{ch}
<section class="sand"><div class="w1 two"><div><h2>What to take with you</h2></div><div><ul class="takes" style="margin-top:0">{"".join(f"<li>{x}</li>" for x in s["takeaways"])}</ul></div></div></section>
<section class="pad"><div class="w1 two"><div><h2>Three words</h2><p class="dek">So the rest makes sense.</p></div><div><dl class="word" style="margin-top:0">{words}</dl></div></div></section>
<section class="sand"><div class="w1"><h2>Where each number came from</h2><p class="dek">{len(s["ledger"])} facts. "Older figure" means there is a newer one, or it is more than about two years old.</p><table class="led"><thead><tr><th>Claim</th><th>Number</th><th>Source and date</th><th>How it stands</th></tr></thead><tbody>{led}</tbody></table></div></section>""")


DRAWN = {"roads": "roads", "medicine": "medicine", "ethanol": "petrol"}


def brief(b):
    h = plain(b["h1"]); nums = "".join(f'<li><b{" class=hot" if i == 0 else ""}>{n}</b><span>{t}</span></li>' for i, (n, t) in enumerate(b["facts"]))
    return shell(f'{b["chip"].split(" · ")[1]} · The Other Details', h + " " + b["lede"], b["slug"], f"""<header class="top"><img src="media/{b["img"]}.jpg" alt="" width="1600" height="1000" fetchpriority="high"><div><p class="k">2 min read</p><h1>{E(h)}</h1><p>{b["lede"]}</p></div></header>
<section class="pad"><div class="c1 mgv">{mag.V[DRAWN[b["slug"]]]()}</div></section>
<section class="sand"><div class="w1 two"><div><h2>Five numbers</h2><p class="dek">{b["why"]}</p><p class="bs"><a class="b" href="{b.get("yt", YT)}" rel="noopener">Watch it as a film</a><a class="b o" href="method.html">How we check</a></p></div><div><ul class="nums" style="margin-top:0">{nums}</ul></div></div></section>
<section class="pad"><div class="c1"><h2>Where this came from</h2><ul class="ar" style="columns:1">{"".join(f'<li><span class="n">{x}</span></li>' for x in b["sources"])}</ul></div></section>""")


def papers(ps):
    one = lambda p: f"""<article class="pp" id="{p["id"]}"><div class="c1"><p class="k">{p["topic"]}</p><h2>{p["q"]}</h2><b class="big" style="font-family:var(--s);font-weight:400">{p["stat"]}</b><p>{p["statl"]}</p><dl><div><dt>What they studied</dt><dd>{p["studied"]}</dd></div><div><dt>What they found</dt><dd>{p["found"]}</dd></div><div><dt>What it doesn't show</dt><dd>{p["limits"]}</dd></div><div><dt>Read alongside</dt><dd><ul>{"".join(f'<li><a href="{u}" rel="noopener">{t}</a></li>' for t, u in p["alongside"])}</ul></dd></div></dl><p class="src">{p["cite"]} <a href="{p["link"]}" rel="noopener">{p["linkl"]}</a><br>{p["kind"]}, {p["period"]}. {VERDICT[p["verdict"]]}. Used in: {p["used"]}</p></div></article>"""
    return shell("Papers, read for you · The Other Details", "The peer-reviewed papers behind The Other Details: what each studied, found and doesn't show, with full citations.", "papers", f"""<div class="c1"><section class="open"><h1>Papers, read for you</h1><p class="dek">Government data tells us what happened. Research often explains why. {len(ps)} papers, and what each one doesn't show.</p></section></div><div class="c1"><ul class="ar" style="margin-top:0;padding-bottom:60px">{"".join(f'<li><a href="#{p["id"]}"><b>{p["topic"]}</b></a></li>' for p in ps)}</ul></div>{"".join(one(p) for p in ps)}
<section class="sand"><div class="c1"><h2>How we cite</h2><p style="margin-top:20px">Every author up to twenty, the year of the printed issue, and a DOI or a lasting link. A paper more than about two years old is marked "Older figure". We use it when it is the best there is, and say so. Working papers are marked as not peer-reviewed.</p><p style="margin-top:14px">Papers belong to their authors and publishers. We only summarise them.</p></div></section>""")


RULES = [("Find where it began", "Every figure goes back to the report that first printed it, not the article that repeated it."), ("Ask how old it is", "Older than about two years, or a sum that doesn't add up: we say so, or replace it."), ("Keep the range", "If experts say 25,000 to 34,600, we don't print the bigger one alone. \"More than\" keeps its open end."), ("Draw it true", "A bar twice as long means twice as much. One dot is one real thing, and we say what."), ("Take no side", "No party, no mockery. The number goes first."), ("Read the papers", "Each topic also gets a search of peer-reviewed journals. We say when a paper is old, or from another country."), ("Say who owns it", "Data belongs to the people who gathered it. We name them on the page."), ("Correct it in the open", "When we are wrong, the page changes and the date of the change is on it.")]


def method():
    return shell("How we check a number · The Other Details", "How The Other Details checks every number before it reaches a page or a film.", "method", f"""<div class="w1"><section class="open"><h1>Numbers can be wrong. So we check.</h1><p class="dek">The same rules for every study, from the first search to the last line.</p></section></div>
<section class="sand"><div class="w1"><ul class="nums" style="margin:0">{"".join(f'<li><b style="font-size:clamp(1.9rem,1.5rem + 1.6vw,2.9rem)">{h}</b><span>{p}</span></li>' for h, p in RULES)}</ul></div></section>
<section class="pad"><div class="w1 two"><div><h2>Seen a number that looks wrong?</h2></div><div><p>Send it, with where you saw it. We will trace it and tell you what we find.</p><p class="bs"><a class="b" href="index.html#lead">Send a number</a></p></div></div></section>""")
