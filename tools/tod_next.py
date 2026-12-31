"""theotherdetails.com/next: an early look at the next five issues. Every cover that isn't out has one hole in it, the full stop of the logo, and you can move it.
Only checked facts go here, each with its source. An issue leaves this page by itself on the day it comes out."""
import datetime, os, re, sys
from html import escape as E
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, R)
from tod_plan import PLAN
MAIL = "mailto:contact@zeroingnow.com?subject="
day = lambda d: datetime.date.fromisoformat(d).strftime("%A %-d %B")
def ahead():
    import build
    out = {x["slug"] for x in build.ISSUES}
    return [p for p in PLAN if p["slug"] not in out]

CSS = """
.pk{list-style:none;margin:44px 0 0;padding:0;display:grid;gap:20px}@media(min-width:760px){.pk{grid-template-columns:repeat(4,minmax(0,1fr))}.pk li:first-child{grid-column:1/-1}}@media(min-width:1100px){.pk{grid-template-columns:minmax(0,1.62fr) repeat(4,minmax(0,1fr));align-items:end}.pk li:first-child{grid-column:auto}}
@media(max-width:759px){.pk{grid-template-columns:1fr 1fr}.pk li:first-child{grid-column:1/-1}}
.pc{position:relative;display:block;width:100%;aspect-ratio:10/13;overflow:hidden;border-radius:4px;color:#fbf5e8!important;text-decoration:none;background:var(--c,#2a221b);box-shadow:0 26px 44px -28px rgba(27,21,17,.85);touch-action:pan-y;user-select:none;-webkit-user-select:none}
.pc>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;-webkit-user-drag:none}.pc .sh{position:absolute;inset:0;background:var(--c);--h:23%;--x:50%;--y:45%;-webkit-mask:radial-gradient(circle at var(--x) var(--y),transparent calc(var(--rr) - 1px),#000 var(--rr));mask:radial-gradient(circle at var(--x) var(--y),transparent calc(var(--rr) - 1px),#000 var(--rr));transition:opacity .5s}.pc{--rr:62px}
.pc .rg{position:absolute;left:0;top:0;width:calc(var(--rr)*2);height:calc(var(--rr)*2);margin:calc(var(--rr)*-1) 0 0 calc(var(--rr)*-1);border-radius:50%;border:4px solid #fbf5e8;box-shadow:0 14px 30px -10px rgba(0,0,0,.6),inset 0 10px 24px -8px rgba(0,0,0,.55);cursor:grab;transition:opacity .4s}.pc.open .sh,.pc.open .rg{opacity:0}
.pc .lg{position:absolute;inset:auto;left:8%;top:6%;width:84%;height:auto}.pc .tt{position:absolute;left:8%;right:8%;bottom:6%;pointer-events:none;transition:opacity .3s}.pc small{display:block;font-size:1rem;opacity:.95}.pc b{display:block;font:italic 400 clamp(1.7rem,2.3vw,2.3rem)/1.04 var(--sf);text-wrap:balance}.pk li:first-child .pc b{font-size:clamp(2.3rem,3.6vw,3.5rem)}
.pc.full:after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(20,13,8,.5),transparent 32%,transparent 48%,rgba(20,13,8,.86))}.pc.full .lg,.pc.full .tt{z-index:1}@media(max-width:1099px) and (min-width:760px){.pk li:first-child .pc{aspect-ratio:16/10}}
.jan{position:relative;background:#1b1511;color:#fbf5e8;overflow:hidden}.jan>picture img{display:block;width:100%;height:min(118vw,70svh);object-fit:cover;object-position:62% 40%}.jan .in{padding:clamp(36px,5vw,72px) var(--g) clamp(56px,7vw,100px);display:grid;gap:36px}.jan h2{font:italic 400 clamp(3rem,8.4vw,7rem)/.94 var(--sf)}.jan .wh{font-size:1.2rem;color:#f3c9a8;margin:0 0 12px!important}.jan .dk{font-size:1.24rem;max-width:36ch;margin:20px 0 0!important;color:#e7dccb}.jan ol{list-style:none;margin:0;padding:0}.jan ol li{display:grid;grid-template-columns:7.2em 1fr;gap:12px;padding:15px 0;border-top:1px solid rgba(251,245,232,.2)}.jan ol li span{color:#cdbfab}.jan ol li b{font:400 1.45rem/1.12 var(--sf)}.jan .bts{display:flex;flex-wrap:wrap;gap:12px 26px;align-items:center;margin-top:30px}.jan .bt{background:var(--r);color:#fff!important}.jan .bt:hover{background:#fbf5e8;color:#1b1511!important}.jan .ln{color:#fbf5e8}
@media(min-width:900px){.jan>picture img{height:min(92svh,860px);object-position:50% 34%}.jan .in{grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:64px;align-items:end;margin-top:-34svh;position:relative;background:linear-gradient(transparent,rgba(27,21,17,.82) 24%,rgba(27,21,17,.95) 44%,#1b1511 62%)}.jan .in{padding-top:12svh}}
.try{background:#241b15;color:#f4ede1;display:grid;gap:34px}.try h2{font-size:clamp(2.4rem,5vw,4.2rem);line-height:1}.try p{font-size:1.18rem;max-width:36ch;margin:16px 0 0!important;color:#e0d5c5}.try .q{color:#f3c9a8;min-height:3em}.try button{background:none;color:inherit;border:1px solid rgba(244,237,225,.55);min-height:50px;border-radius:99px;padding:0 22px;font:inherit;font-weight:600;cursor:pointer;margin:18px 10px 0 0}.try button:hover{background:#f4ede1;color:#1b1511}.rub{position:relative;width:min(100%,520px);aspect-ratio:1;touch-action:none;cursor:grab;justify-self:center}.rub img,.rub canvas{position:absolute;inset:0;width:100%;height:100%}.try .nt{font-size:1rem;color:#bdb09d}@media(min-width:900px){.try{grid-template-columns:1fr 1fr;align-items:center;gap:72px}}
.fm{background:#1b1511;color:#f4ede1;display:grid;gap:32px}.fm video{width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;background:#000;justify-self:center}.fm h2{font-size:clamp(2.4rem,5vw,4.2rem);line-height:1}.fm p{font-size:1.18rem;max-width:38ch;margin:16px 0 0!important;color:#e0d5c5}@media(min-width:900px){.fm{grid-template-columns:4fr 7fr;align-items:center;gap:72px}}
.ht{display:grid;gap:40px}.ht p{font-size:1.18rem;max-width:38ch;margin:16px 0 0!important}.ht .mg-key{font-size:1rem;color:#6a6154}.ht svg{width:100%;max-width:620px;height:auto}@media(min-width:900px){.ht{grid-template-columns:5fr 7fr;align-items:center;gap:72px}}
.iss{color:var(--i);background:var(--b);display:grid;gap:40px;scroll-margin-top:0}.iss .no{font-size:1.1rem;opacity:.85;margin:0 0 10px!important}.iss h2{font:italic 400 clamp(3.2rem,9vw,8rem)/.9 var(--sf)}.iss .ln1{font:500 clamp(1.45rem,1.9vw,1.75rem)/1.3 TA,sans-serif;margin:22px 0 0!important;max-width:20em;text-wrap:balance}.iss .fg svg{width:100%;height:auto;max-width:620px}.iss .fg p{margin:14px 0 0!important;font-size:1rem;opacity:.85;max-width:44ch}.iss dl{margin:0;display:grid;gap:22px}.iss dt{font-weight:600;font-size:1.08rem}.iss dd{margin:4px 0 0;font-size:1.12rem;max-width:44ch;opacity:.94}.iss .ln{margin-top:6px}@media(min-width:900px){.iss{grid-template-columns:minmax(0,6fr) minmax(0,6fr);gap:56px 72px;align-items:center}.iss.fl .fg{order:-1}.iss dl{grid-column:1/-1;grid-template-columns:repeat(3,1fr);gap:40px;border-top:1px solid color-mix(in srgb,var(--i) 26%,transparent);padding-top:32px}}
.tx .iss svg text{fill:var(--i)}.nxh{padding-top:clamp(24px,3.4vw,48px)}.nxh h1{font-size:clamp(2.9rem,8vw,6.6rem);line-height:.95;max-width:12em}.nxh h1 i{color:var(--r)}.nxh h1+p{font-size:1.24rem;max-width:42ch;margin:20px 0 0;color:#4d463c}.tx.nx1 .th nav{color:var(--k)}
.how3{display:grid;gap:28px}@media(min-width:900px){.how3{grid-template-columns:5fr 7fr;gap:72px}}.how3 h2{font-size:clamp(2.3rem,4.6vw,3.8rem);line-height:1.02}.how3 p{max-width:46ch;font-size:1.16rem;margin:0 0 14px!important}.how3 .bt{margin:10px 22px 0 0}
.nb{background:var(--p)}.nb .hd1{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:14px 40px}.nb h2{font-size:clamp(2.5rem,6vw,4.6rem);line-height:1}.nb .hd1 p{max-width:40ch;color:#4d463c;font-size:1.18rem}
"""
JS = r"""
(()=>{const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* the hole in the cover: it wanders a little by itself, and follows a finger or the mouse */
document.querySelectorAll('.pc[data-k]').forEach((c,i)=>{const s=c.querySelector('.sh'),r=c.querySelector('.rg');let me=0,t0=0,vis=0;const rr=()=>c.clientWidth*.25;
const put=(x,y)=>{const w=c.clientWidth,h=c.clientHeight,q=rr();x=Math.max(q*.5,Math.min(w-q*.5,x));y=Math.max(h*.15+q*.9,Math.min(h*.86,y));c.style.setProperty('--rr',q+'px');s.style.setProperty('--x',x+'px');s.style.setProperty('--y',y+'px');r.style.transform=`translate(${x}px,${y}px)`};
const go=t=>{if(!me&&vis){const w=c.clientWidth,h=c.clientHeight,a=t/2600+i*1.7;put(w*(.5+.2*Math.sin(a)),h*(.45+.075*Math.sin(a*1.37+1)))}if(vis&&!still)requestAnimationFrame(go)};
new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!vis){vis=1;requestAnimationFrame(go)}vis=v?1:0}).observe(c);put(c.clientWidth*.5,c.clientHeight*.45);addEventListener('resize',()=>put(c.clientWidth*.5,c.clientHeight*.45));
const at=e=>{const b=c.getBoundingClientRect();put(e.clientX-b.left,e.clientY-b.top)};c.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons){me=1;at(e)}});c.addEventListener('pointerdown',e=>{me=1;at(e)});c.addEventListener('pointerleave',()=>me=0)});
/* how many days */
const d=document.querySelector('[data-day]');if(d){const n=Math.ceil((new Date(d.dataset.day+'T00:00:00+05:30')-Date.now())/864e5);if(n>0)d.textContent+=n===1?', tomorrow':`, in ${n} days`}
/* wipe the tin on */
const B=document.querySelector('.rub');if(B){const c=B.querySelector('canvas'),x=c.getContext('2d',{willReadFrequently:true}),S=document.querySelector('.try .q'),im=new Image();let last=null,done=false,n=0,w=0;
const start=()=>{clearTimeout(w);c.style.transition='';c.style.opacity=1;done=false;n=0;x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,720,720);x.drawImage(im,0,0,720,720);S.textContent='Rub the pot with a finger or the mouse.'};im.onload=start;im.src='/img/wipe-bare.webp';
const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*720/r.width,(e.clientY-r.top)*720/r.height]};
const end=()=>{done=true;c.style.transition='opacity .6s';c.style.opacity=0;w=setTimeout(()=>{x.clearRect(0,0,720,720);c.style.transition='';c.style.opacity=1},650);S.textContent='Silver and even. That is what a good lining looks like.'};
const rub=e=>{const p=at(e);x.globalCompositeOperation='destination-out';for(let i=0;i<5;i++){x.globalAlpha=.42;x.lineWidth=58+i*13;x.lineCap='round';x.beginPath();x.moveTo(...(last||p));x.lineTo(p[0]+.1,p[1]);x.stroke()}last=p;if(++n%9===0&&!done){const d=x.getImageData(0,0,720,720).data;let a=0,t=0;for(let y=60;y<660;y+=20)for(let q=60;q<660;q+=20)if((q-360)**2+(y-360)**2<78400){t++;if(d[(y*720+q)*4+3]<90)a++}const f=a/t;if(f>.93)end();else S.textContent=f>.55?'Nearly. Look for the red that is left.':'Keep going, right up to the rim.'}};
c.addEventListener('pointerdown',e=>{last=null;c.setPointerCapture(e.pointerId);rub(e)});c.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)rub(e)});c.addEventListener('pointerleave',()=>last=null);document.getElementById('again').onclick=start;document.getElementById('doit').onclick=()=>{if(!done)end()}}
})();
"""

TRY = '<a class="bt" href="#try">Try one page now</a>'
def cover(p, href, first=False, eager=False):
    lg = '<img class="lg" src="/img/tod-white.webp" alt="" width="1200" height="185" loading="lazy">'; tt = f'<span class="tt"><small>{day(p["date"])}</small><b>{E(p["name"])}</b></span>'
    im = f'<img src="/{p["photo"]}" alt="{E(p["alt"])}" width="1200" height="1560"{"" if eager else " loading=lazy"} style="object-position:{p.get("at", "50% 50%")}" draggable="false">'
    if p.get("cover"): return f'<li><a class="pc full" href="{href}">{im}{lg}{tt}</a></li>'
    return f'<li><a class="pc" data-k style="--c:{p["c"]}" href="{href}">{im}<span class="sh"></span><span class="rg"></span>{lg}{tt}</a></li>'

def band():
    """The strip on the front page."""
    A = ahead()[:5]
    return "" if not A else f'<section class="sec nb" id="next"><div class="hd1"><h2>Coming next</h2><p>These covers aren\'t out yet. Each one has a hole in it. Move it and look.</p></div><ul class="pk">{"".join(cover(p, "/next#" + p["id"], k == 0) for k, p in enumerate(A))}</ul><a class="ln" style="margin-top:26px" href="/next">An early look at all of them</a></section>'

def ics(p):
    d = p["date"].replace("-", ""); e = (datetime.date.fromisoformat(p["date"]) + datetime.timedelta(1)).strftime("%Y%m%d")
    return "\r\n".join(["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//The Other Details//EN", "BEGIN:VEVENT", f"UID:{p['slug']}@theotherdetails.com", "DTSTAMP:20261230T000000Z", f"DTSTART;VALUE=DATE:{d}", f"DTEND;VALUE=DATE:{e}", f"SUMMARY:The Other Details: {p['title']}", f"URL:https://theotherdetails.com/{p['slug']}", "END:VEVENT", "END:VCALENDAR", ""])

def page(shell, header, foot, base_css):
    """The whole page. shell is the front page's head, its tags are changed for this one."""
    import mag
    A = ahead()[:5]
    if not A: return None
    p = A[0]; T = "Coming next: an early look"; D = f'An early look at the next issues of The Other Details: {", ".join(x["name"].rstrip("?") for x in A[:3])} and more. See what is in them before they come out.'
    h = re.sub(r"<title>.*?</title>", f"<title>{T} · The Other Details</title>", shell, count=1, flags=re.S); h = re.sub(r'(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*', lambda m: m[1] + E(D), h); h = re.sub(r'(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*', lambda m: m[1] + T, h)
    h = re.sub(r'(<link rel="canonical" href=")[^"]*', r"\1https://theotherdetails.com/next", h); h = re.sub(r'(<meta property="og:url" content=")[^"]*', r"\1https://theotherdetails.com/next", h); h = re.sub(r'<script type="application/ld\+json">.*?</script>\s*', "", h, flags=re.S)
    if p["slug"] == "issue-6": h = re.sub(r'(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*', r"\1https://theotherdetails.com/img/share-issue-6.jpg", h)
    R1 = sum(1 for x in A if x.get("pages"))
    top = f'<section class="sec nxh"><h1>{["", "One issue", "Two issues", "Three issues", "Four issues", "Five issues"][len(A)]} that <i>aren’t out yet.</i></h1><p>{["None is ready yet", "One is ready", "Two are ready", "Three are ready", "Four are ready", "All of them are ready"][R1]}{"" if R1 == len(A) else ". " + ["", "One is", "Two are", "Three are", "Four are", "Five are"][len(A) - R1] + " still being worked on"}. Every closed cover has one hole in it, the full stop of our name. Move it and look.</p><ul class="pk">{"".join(cover(x, "#" + x["id"], k == 0, k == 0) for k, x in enumerate(A))}</ul></section>'
    body = ""
    for k, x in enumerate(A):
        if x.get("pages") and (k == 0 or x["slug"] == "issue-6"):
            six = "".join(f"<li><span>{E(a)}</span><b>{E(b)}</b></li>" for a, b in x["pages"])
            body += f'''<section class="jan" id="{x["id"]}"><picture><source media="(min-width:900px)" srcset="/{x["wide"]}"><img src="/{x["cover"]}" alt="{E(x["alt"])}" width="1200" height="1500" loading="lazy"></picture><div class="in"><div><p class="wh" data-day="{x["date"]}">{day(x["date"])}</p><h2>{E(x["title"])}</h2><p class="dk">{E(x["line"])}</p><div class="bts">{TRY if x["slug"] == "issue-6" else ""}<a class="ln" href="/{x["slug"]}.ics" download>Put the day in my calendar</a></div></div><ol aria-label="The six pages">{six}</ol></div></section>'''
            if x["slug"] == "issue-6": body += f'''<section class="sec try" id="try"><div><h2>Wipe the pot silver</h2><p>From The Hands, the long read. Copper gets into sour food, so for centuries a man came down the lane, heated the pot over coals and wiped a skin of tin round the inside.</p><p>It takes him a few minutes. The pot is hot, the tin has melted. Now you.</p><p class="q" role="status" aria-live="polite">Rub the pot with a finger or the mouse.</p><button type="button" id="doit">Wipe it for me</button><button type="button" id="again">Start again</button><p class="nt">The pot is a model made on a computer. Please only do this here: the real smoke hurts your lungs, and molten tin burns.</p></div><div class="rub"><img src="/img/wipe-tin.webp" alt="The inside of a pot, seen from above, silver with tin" width="720" height="720" loading="lazy"><canvas width="720" height="720" aria-hidden="true"></canvas></div></section>
<section class="sec ht"><div><h2 style="font-size:clamp(2.4rem,5vw,4.2rem);line-height:1">One flame, six metals</h2><p>Same gas, same onions. Why do they burn in one pan and not in the other?</p><p>Copper passes heat along about 28 times better than stainless steel. Turn your steel pan over: a good one often hides a plate of another metal in its base.</p></div><div>{mag.V["heat"]()}</div></section>
<section class="sec fm"><div><h2>Why his trade came back</h2><p>Thirty seconds about the man with the tin, and the one dish that needed him.</p><p>What we ask in the issue: who will do this work next, and is it safe for him?</p></div><video controls playsinline preload="none" poster="/img/kalai-film.webp" width="1920" height="1080" aria-label="A 30-second film about tinning copper pots"><source src="/img/kalai.mp4" type="video/mp4"></video></section>'''
            continue
        dl = f'<div><dt>Somebody we want to meet</dt><dd>{x["who"]}</dd></div><div><dt>Try this at home</dt><dd>{x["home"]}</dd></div><div><dt>Still being checked</dt><dd>{x["open"]}</dd></div>' if not x.get("pages") else "".join(f"<div><dt>{E(a)}</dt><dd>{E(b)}</dd></div>" for a, b in x["pages"])
        body += f'''<section class="sec iss{" fl" if k % 2 == 0 else ""}" id="{x["id"]}" style="--b:{x["b"]};--i:{x["i"]}"><div><p class="no">{day(x["date"])}</p><h2>{E(x["name"])}</h2><p class="ln1">{x["line"]}</p></div><div class="fg">{x["fig"]()}<p>{x["src"]}</p></div><dl>{dl}</dl></section>'''
    end = f'''<section class="sec how3"><h2>Why show it before it’s finished?</h2><div><p>Because you may know something we don’t. If a dyer, a shepherd, a potter or a well is near you, tell us before we print.</p><p>Dates are every second Friday. If the facts aren’t ready, an issue comes out a week late. Titles can still change.</p><a class="bt" href="{MAIL}For%20a%20coming%20issue">Tell us what you know</a> <a class="ln lx" href="/#letter">Or get the letter on Wednesdays</a></div></section>'''
    return h + "<style>" + base_css + CSS + '</style></head><body class="tx nx1">' + header + "<main>" + top + body + end + "</main>" + foot + "<script>" + JS + "</script></body></html>\n"
