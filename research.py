"""Build The Other Details, the research lab of Zeroing, into public/the-other-details/.

    python3 build.py          (calls build_research() at the end)

Studies live in src/research/studies.json: add one entry to add a study page.
Styling is Tailwind (src/research/input.css + utilities in the markup below),
compiled to public/research/lab.css by the Tailwind standalone CLI.
"""
import html, json, os, re, shutil, subprocess

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src", "research")
OUT = os.path.join(ROOT, "public", "the-other-details")
TAILWIND = os.environ.get("TAILWIND", "tailwindcss")   # path to the standalone CLI (v3.4)
DOT = {"teal": "bg-teal", "red": "bg-red", "gold": "bg-gold"}
VERDICT = {"current": "Current", "outdated": "Outdated", "check": "Check", "excluded": "Excluded"}


YT = "https://www.youtube.com/@zeroingnow"


YTS = {"reel-cloud": "https://www.youtube.com/shorts/DeULSNoHQLk", "reel-gold": "https://www.youtube.com/shorts/lK1x8mSUcNs"}


def loop(name, cls="loop"):
    return f'<img class="{cls}" src="media/{name}.jpg" alt="" loading="lazy" decoding="async">'


def rows(items):
    return "".join(f'<div class="row"><span class="dot {DOT[c]}"></span><span class="l">{l}</span><span class="n">{n}</span></div>'
                   for l, n, c in items)


def shell(title, desc, here, main):
    nav = [("index.html", "Studies", "home"), ("data-centres.html", "Data centres", "data-centres"),
           ("gold.html", "Gold", "gold"), ("roads.html", "Roads", "roads"), ("medicine.html", "Medicine", "medicine"), ("ethanol.html", "Ethanol", "ethanol"), ("straw.html", "Straw", "straw"), ("papers.html", "Papers", "papers"), ("index.html#archive", "Archive", "archive"), ("method.html", "Method", "method")]
    links = "".join(f'<a href="{h}" class="whitespace-nowrap rounded-lg px-2 py-1.5 text-[12px] sm:px-3 sm:text-[13px] font-semibold no-underline '
                    f'{"bg-white/[.07] text-paper ring-1 ring-inset ring-edge" if k == here else "text-muted hover:text-paper"}"'
                    f'{" aria-current=page" if k == here else ""}>{t}</a>' for h, t, k in nav)
    crumb = dict((k, t) for _, t, k in nav).get(here, "Studies")
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{html.escape(title)}</title><meta name="description" content="{html.escape(desc)}">
<link rel="icon" href="../favicon.ico" sizes="32x32"><link rel="icon" href="../favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="../apple-touch-icon.png"><link rel="stylesheet" href="lab.css"></head>
<body>
<header class="sticky top-0 z-40 border-b border-edge bg-ink/80 backdrop-blur-md">
  <div class="wrap flex items-center justify-between gap-2 py-3.5">
    <a href="../index.html" class="chip no-underline tod-back"><span class="tod-long">Zeroing</span><img class="tod-short" src="../favicon.svg" alt="Zeroing home" width="22" height="22"></a>
    <nav aria-label="Research" class="flex gap-0.5" style="min-width:0;max-width:100%;overflow-x:auto;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,#000 85%,transparent);mask-image:linear-gradient(90deg,#000 85%,transparent);padding-right:24px">{links}</nav>
    <a href="index.html" class="tod-logo" aria-label="The Other Details research, home"><img src="tod-logo.png" alt="the other details." class="h-4 w-auto shrink-0 sm:h-5"></a>
  </div>
</header>
<main>
{main}
</main>
{footer(crumb)}
<script src="charts.js"></script>
{LAB_POLISH}
</body></html>
"""


LAB_POLISH = """<div class="lab-progress" aria-hidden="true"></div>
<style>
header nav a{display:inline-flex;align-items:center;min-height:40px}
footer li a{display:inline-block;padding:3px 0}
.tod-short{display:none}
@media (max-width:639px){.tod-long,.tod-logo,.tod-back::before{display:none}.tod-short{display:block;width:22px;height:22px;border-radius:5px}.tod-back{padding:0;min-height:40px;min-width:40px;display:inline-flex;align-items:center;justify-content:center;background:none;border:0}header nav a{padding-inline:6px;font-size:.8rem}}
@media (min-width:900px){.tod-reels{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:28px!important}}
:where([id]){scroll-margin-top:84px}
:focus-visible{outline:2px solid #f4b942;outline-offset:3px;border-radius:4px}
.lab-progress{position:fixed;top:0;left:0;right:0;height:2px;z-index:60;pointer-events:none;transform-origin:0 50%;transform:scaleX(0);background:#e0505c}
@media (max-width:640px){footer li a{padding:7px 0}}
</style>
<script>
(function(){var b=document.querySelector('.lab-progress');if(!b)return;
if(document.documentElement.scrollHeight<innerHeight*4){b.remove();return}
var t=false;function p(){t=false;var m=document.documentElement.scrollHeight-innerHeight;b.style.transform='scaleX('+(m>0?Math.min(1,scrollY/m):0)+')'}
addEventListener('scroll',function(){if(!t){t=true;requestAnimationFrame(p)}},{passive:true});addEventListener('resize',p);p()})();
</script>"""


def footer(crumb):
    col = lambda h, items: (f'<div><h4 class="mb-2.5 text-xs font-semibold text-paper">{h}</h4><ul class="grid gap-2">'
                            + "".join(f'<li><a class="text-muted no-underline hover:text-paper hover:underline" href="{u}"'
                                      f'{" target=_blank rel=noopener" if u.startswith("http") else ""}>{t}</a></li>' for t, u in items)
                            + "</ul></div>")
    return f"""<footer class="border-t border-edge bg-ink/90 pb-10 pt-7 text-xs leading-relaxed text-muted">
 <div class="wrap">
  <div class="grid gap-2.5 border-b border-edge pb-5">
   <p class="max-w-[110ch]">Every figure is traced to the report that first published it and marked with a verdict. <b class="text-paper">Current</b>: primary source, recent. <b class="text-paper">Outdated</b>: older than about two years and still widely quoted. <b class="text-paper">Check</b>: reported second-hand or does not reconcile. <b class="text-paper">Excluded</b>: no named or reliable source.</p>
   <p>Data belongs to its original sources and owners. The Other Details only presents it, to help more people understand it. Each study lists its sources on its own page.</p>
  </div>
  <div class="flex items-center gap-2.5 border-b border-edge py-4 text-paper"><img src="tod-logo.png" alt="the other details." class="h-3.5 w-auto"><span class="text-dim">›</span><span>{crumb}</span></div>
  <div class="grid grid-cols-1 gap-6 py-6 sm:grid-cols-2 lg:grid-cols-5">
   {col("Studies", [("The cloud has an address", "data-centres.html"), ("The gold at home", "gold.html"), ("Roads", "roads.html"), ("Medicine", "medicine.html"), ("Ethanol", "ethanol.html"), ("The 10-metre straw", "straw.html"), ("From the research: papers", "papers.html"), ("Research archive", "index.html#archive")])}
   {col("The lab", [("How we check data", "method.html"), ("Why the lab exists", "index.html#about"), ("Send us a detail", "index.html#lead"), ("Videos on YouTube", "https://www.youtube.com/@zeroingnow")])}
   {col("Primary sources", [("World Gold Council", "https://www.gold.org/goldhub"), ("Ministry of Road Transport", "https://morth.nic.in"), ("Jan Aushadhi (PMBI)", "https://janaushadhi.gov.in"), ("PPAC, petroleum data", "https://ppac.gov.in"), ("Central Ground Water Board", "https://cgwb.gov.in"), ("BPCL petrol price build-up", "https://www.bharatpetroleum.in/pdf/MS_Delhi_Price_Web_Upload.pdf"), ("CRISIL Roti Rice Rate", "https://coalitiongreenwichuat.crisil.com/content/dam/crisil-intelligence/what-we-think/reports/2026/06/roti-rice-rate-june2026.pdf"), ("Reserve Bank of India", "https://www.rbi.org.in")])}
   {col("Zeroing", [("Home", "../index.html"), ("Our brands", "../community.html"), ("Shop the brands", "../shop.html"), ("Independent Society", "../independent-society.html"), ("Join", "../join.html"), ("Contact", "../contact.html")])}
   {col("Follow", [("@theotherdetails", "https://www.instagram.com/theotherdetails/"), ("@zeroingnow", "https://www.instagram.com/zeroingnow/"), ("YouTube", "https://www.youtube.com/@zeroingnow")])}
  </div>
  <div class="flex flex-wrap justify-between gap-3 border-t border-edge pt-4"><span>© Zeroing · The Other Details. All data credited to its owners. New Delhi, 2026.</span><a class="text-muted no-underline hover:text-paper" href="../legal.html">Disclaimer, privacy and terms</a></div>
 </div>
</footer>"""


def hero(video_html, chip, accent, h1, lede, extra="", tall=False):
    return f"""<section class="relative flex {'min-h-[min(86vh,820px)]' if tall else 'min-h-[min(72vh,640px)]'} items-end overflow-hidden border-b border-edge">
  {video_html}
  <div class="absolute inset-0 bg-gradient-to-b from-ink/35 via-ink/55 to-ink"></div>
  <div class="wrap relative w-full pb-16 pt-28"><span class="chip chip-{accent}">{chip}</span><h1 class="h-hero">{h1}</h1><p class="lede">{lede}</p>{extra}</div>
</section>"""


def reel_box(name, label, h3, text):
    return f"""<style>.yt-reel{{position:relative;display:block}}.yt-play{{position:absolute;left:50%;top:50%;width:58px;height:40px;margin:-20px 0 0 -29px;border-radius:12px;background:#FF0000}}.yt-play::after{{content:"";position:absolute;left:23px;top:12px;border-style:solid;border-width:8px 0 8px 14px;border-color:transparent transparent transparent #fff}}</style><div class="glass mt-7 grid items-center gap-10 p-8 md:grid-cols-[300px_1fr]">
  <div class="aspect-[9/16] w-full max-w-[280px] rounded-[28px] border border-edge bg-[#1b1d23] p-2"><a href="{YTS.get(name, YT)}" target="_blank" rel="noopener" class="yt-reel block h-full w-full overflow-hidden rounded-[21px] bg-black"><img src="media/{name}-poster.jpg" alt="Watch on YouTube" loading="lazy" class="h-full w-full object-cover"><span class="yt-play" aria-hidden="true"></span></a></div>
  <div class="grid gap-3.5"><span class="chip">{label}</span><h3 class="h-sec text-3xl">{h3}</h3><p class="max-w-[52ch] text-muted">{text}</p><a class="btn-ghost w-fit" href="{YT}" target="_blank" rel="noopener">Watch on YouTube &#8599;</a></div>
</div>"""


def study_page(s):
    words = "".join(f'<dt class="font-head font-black">{w}</dt><dd class="mb-2 text-[15px] text-muted">{d}</dd>' for w, d in s["words"])
    chaps = ""
    for i, c in enumerate(s["chapters"]):
        flip = "md:[&>*:first-child]:order-2 md:grid-cols-[1.2fr_.8fr]" if i % 2 else "md:grid-cols-[.8fr_1.2fr]"
        fig = f'<div class="fig glass p-6" id="f-{c["fig"]}"></div>' if c["fig"] else ""
        chaps += f"""
  <article class="mt-16 grid items-start gap-10 {flip}">
    <div class="aspect-[16/10] overflow-hidden rounded-2xl border border-edge md:sticky md:top-24 md:aspect-[4/5]">{loop(c["video"])}</div>
    <div class="grid min-w-0 gap-4"><span class="chip chip-{s['accent']}">{c['chip']}</span><h2 class="h-sec">{c['title']}</h2><p class="max-w-[62ch] text-muted">{c['text']}</p>{fig}<p class="why">{c['why']}</p><p class="src">Sources · {c['src']}</p></div>
  </article>"""
    take = "".join(f"<li>{t}</li>" for t in s["takeaways"])
    ledger = "".join(f'<div class="vrow"><span class="max-md:col-span-2">{a}</span><span class="font-head font-black">{b}</span><span class="text-muted">{c}</span><span><span class="st st-{d}">{VERDICT[d]}</span></span></div>'
                     for a, b, c, d in s["ledger"])
    reel = reel_box(s["reel"], "The film · " + s.get("reel_len", "2:13"), "Watch the study <i>on your phone.</i>", "The same numbers as a vertical film, narrated, with captions and every source on screen.") if s["reel"] else ""
    main = hero(loop(s["hero"], "absolute inset-0 h-full w-full object-cover"), f'{s["chip"]} · {s["read"]} read', s["accent"],
                f'{s["title"]} <i>{s["ital"]}</i>', s["lede"]) + f"""
<div class="wrap pb-24">
  <div class="relative z-10 -mt-12 grid gap-5 md:grid-cols-2">
    <div class="glass"><div class="flex justify-between px-5 pb-2 pt-4 text-xs font-semibold uppercase tracking-[.14em] text-muted"><span>{s['stats_title']}</span><b class="font-semibold text-red">{s['stats_note']}</b></div>{rows(s['stats'])}</div>
    <div class="glass grid gap-3 p-6"><span class="chip chip-{s['accent']}">Before you start</span><h3 class="h-sec text-3xl">Three words <i>you'll need.</i></h3><dl>{words}</dl></div>
  </div>{chaps}
  <div class="glass mt-16 p-7"><span class="chip chip-{s['accent']}">Key takeaways</span><ol class="mt-3.5 grid list-decimal gap-2.5 pl-6 font-head text-xl font-black leading-snug marker:text-teal">{take}</ol></div>
  {reel}
  <div class="glass mt-7 overflow-hidden"><div class="flex justify-between px-5 pb-2 pt-4 text-xs font-semibold uppercase tracking-[.14em] text-muted"><span>Every number, with its verdict</span><b class="font-semibold text-red">{len(s['ledger'])} facts</b></div>
  <div class="vrow max-md:hidden text-[11px] font-semibold uppercase tracking-[.14em] text-muted"><span>Claim</span><span>Value</span><span>Source · as of</span><span>Verdict</span></div>{ledger}</div>
</div>"""
    return shell(f'{s["title"]} {s["ital"]} · The Other Details', s["lede"], s["slug"], main)


ABOUT = """<section id="about" class="lab-about grid gap-6 md:grid-cols-2">
  <div class="grid gap-4" style="align-content:start"><span class="chip">Why the lab exists</span><h2 class="h-sec">Every story about India <i>gets edited.</i></h2></div>
  <div class="grid gap-4 leading-relaxed text-muted" style="align-content:start;font-size:17px">
    <p>The unpaid invoice. The permission letter that sat on a desk for three months. The savings that paid the rent while the work got done. <span class="text-paper">That is the part we keep.</span></p>
    <p>The Other Details is the research lab of Zeroing, a home for homegrown Indian brands. It does two jobs. It traces every number we publish to the page it was first printed on. And it reviews the proof our brands share about how they make things. Only after that review can a practice on the shop page be marked Checked by Zeroing.</p>
    <p><a class="text-teal" href="https://www.instagram.com/theotherdetails/" target="_blank" rel="noopener">Follow @theotherdetails on Instagram</a></p>
  </div>
</section>"""

LEAD = """<section id="lead" class="glass lab-lead mt-20 grid gap-6 p-6 md:grid-cols-2">
  <div class="grid gap-4" style="align-content:start"><span class="chip chip-teal">Send us a detail</span><h2 class="h-sec">What detail of your work <i>never makes it into the story?</i></h2>
    <p class="text-muted">Your answer may become a lead for our research. We ask before we use anything you tell us.</p></div>
  <form class="lab-form" data-form="details" novalidate>
    <input class="hp" type="text" name="company_website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <label for="d-answer">Your answer</label><textarea id="d-answer" name="answer" required maxlength="1800" rows="5"></textarea>
    <div class="two"><div><label for="d-name">Your name</label><input id="d-name" name="name" required maxlength="120" autocomplete="name"></div>
    <div><label for="d-email">Email</label><input id="d-email" name="email" type="email" required autocomplete="email"></div></div>
    <label class="consent" for="d-consent"><input type="checkbox" id="d-consent" name="consent" required><span>I agree that Zeroing can store my answer as a research lead and contact me about it, as set out in the <a href="../legal.html#privacy">privacy notice</a>.</span></label>
    <div class="row"><button class="btn" type="submit">Send the detail</button><p class="status" role="status"></p></div>
  </form>
</section>
<style>
.lab-about{margin-top:96px;scroll-margin-top:96px}.lab-lead{scroll-margin-top:96px}@media(min-width:768px){.lab-lead{padding:40px;gap:40px}}
.lab-form{display:grid;gap:10px;align-content:start}
.lab-form label{font-size:13px;font-weight:600;color:inherit}
.lab-form input:not([type=checkbox]),.lab-form textarea{width:100%;box-sizing:border-box;min-height:48px;padding:12px 14px;border-radius:12px;border:1px solid hsla(0,0%,100%,.16);background:hsla(0,0%,100%,.04);color:inherit;font:inherit;font-size:15px}
.lab-form input:focus,.lab-form textarea:focus{outline:2px solid currentColor;outline-offset:2px}
.lab-form .two{display:grid;grid-template-columns:1fr 1fr;gap:12px}.lab-form .two>div{display:grid;gap:10px}
.lab-form .consent{display:flex;gap:10px;align-items:flex-start;font-weight:400;line-height:1.45;opacity:.85}
.lab-form .consent input{width:18px;height:18px;margin-top:2px;flex:none}
.lab-form .row{display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-top:6px}
.lab-form .status{font-size:14px;font-weight:600}
.lab-form .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.lab-form button[disabled]{opacity:.6}
@media (max-width:640px){.lab-form .two{grid-template-columns:1fr}}
</style>
<script>
document.querySelectorAll('form.lab-form').forEach(function(form){var st=form.querySelector('.status'),b=form.querySelector('button');
form.addEventListener('submit',function(e){e.preventDefault();var bad=[].find.call(form.elements,function(el){return el.willValidate&&!el.checkValidity()});
if(bad){st.textContent=bad.type==='checkbox'?'Tick the consent box so we can store your answer.':bad.type==='email'?'Enter an email address like name@example.com.':'Fill in every field.';bad.focus();return}
var d={form:'details'};new FormData(form).forEach(function(v,k){d[k]=v});d.consent=true;d.consent_text=form.querySelector('.consent').textContent.trim();
b.disabled=true;st.textContent='Sending.';fetch('/api/submit',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)})
.then(function(r){return r.json().catch(function(){return{ok:false}})}).then(function(r){if(r.ok){form.reset();st.textContent='Thank you. Your answer is saved, and it may become a lead for our research.'}else{st.textContent=r.error||'That did not go through. Try again, or email zeroingindia@gmail.com.'}})
.catch(function(){st.textContent='That did not go through. Check your connection and try again.'}).then(function(){b.disabled=false})})});
</script>"""


FINDINGS = f"""<section id="findings" class="mt-20"><div class="grid gap-3.5"><span class="chip chip-teal">Findings</span><h2 class="h-sec">What our studies found. <i>Every number sourced.</i></h2><p class="max-w-[52ch] text-muted">From the lab's own research on roads, medicine, ethanol and groundwater. Each figure is shown with the report it comes from.</p></div>
<div class="fd-grid"><article class="glass fd-card"><img class="fd-gif" src="media/roads-485.gif" alt="" loading="lazy" width="360" height="640"><span class="chip">Roads</span><h3 class="font-head fd-h">Every three minutes</h3><ul class="fd-list"><li class="fd-row"><span class="fd-n">485</span><span class="fd-t">road deaths a day in India, about one every three minutes</span></li><li class="fd-row"><span class="fd-n">46%</span><span class="fd-t">of road deaths were two-wheeler riders</span></li><li class="fd-row"><span class="fd-n">2 in 3</span><span class="fd-t">people killed were aged 18 to 45</span></li><li class="fd-row"><span class="fd-n">~70%</span><span class="fd-t">of road deaths were linked to over-speeding; the deadliest hours are 6 pm to 9 pm</span></li></ul><p class="fd-src">Source: MoRTH, Road Accidents in India 2024, as reported by ThePrint and PolicyEdge</p><a class="fd-go" href="roads.html">Read the study &#8594;</a> <a class="fd-go" href="{YT}" target="_blank" rel="noopener">Watch the reels on YouTube &#8599;</a></article><article class="glass fd-card"><img class="fd-gif" src="media/medicine-229.gif" alt="" loading="lazy" width="360" height="640"><span class="chip">Medicine</span><h3 class="font-head fd-h">What is in the price</h3><ul class="fd-list"><li class="fd-row"><span class="fd-n">₹229 vs ₹18.70</span><span class="fd-t">for a strip of rosuvastatin 10 mg: branded against Jan Aushadhi</span></li><li class="fd-row"><span class="fd-n">82%</span><span class="fd-t">of the medicine market by value has no price ceiling; companies may raise MRP up to 10% a year</span></li><li class="fd-row"><span class="fd-n">43%</span><span class="fd-t">of health spending in India is still paid by families from their own pocket, down from 64% in 2013-14</span></li><li class="fd-row"><span class="fd-n">₹24,000 vs ₹1,100</span><span class="fd-t">typical out-of-pocket cost of a hospital stay: private against government</span></li></ul><p class="fd-src">Source: PMBI 2024 · Parliamentary Standing Committee, Aug 2026 · National Health Accounts 2022-23, NHSRC · NSS 80th round (2025)</p><a class="fd-go" href="medicine.html">Read the study &#8594;</a> <a class="fd-go" href="{YT}" target="_blank" rel="noopener">Watch the reels on YouTube &#8599;</a></article><article class="glass fd-card"><img class="fd-gif" src="media/ethanol-20.gif" alt="" loading="lazy" width="360" height="640"><span class="chip">Ethanol</span><h3 class="font-head fd-h">Cleaner fuel, at a cost</h3><ul class="fd-list"><li class="fd-row"><span class="fd-n">20 in 100</span><span class="fd-t">litres of petrol sold in India is now ethanol, made from crops</span></li><li class="fd-row"><span class="fd-n">1 to 6%</span><span class="fd-t">mileage lost on E20: about 1 to 2% in newer cars, up to 6% in older ones</span></li><li class="fd-row"><span class="fd-n">2,860 L</span><span class="fd-t">of water can go into one litre of ethanol made from sugar</span></li><li class="fd-row"><span class="fd-n">0 of 29</span><span class="fd-t">water samples tested in Zira, Punjab were fit to drink; officials did not prove the cause</span></li></ul><p class="fd-src">Source: PPAC 2025-26 · PIB, Jul 2026 · NITI Aayog ethanol roadmap · CPCB · CPCB and CGWB report to NGT, May 2023</p><a class="fd-go" href="ethanol.html">Read the study &#8594;</a> <a class="fd-go" href="{YT}" target="_blank" rel="noopener">Watch the reels on YouTube &#8599;</a></article></div>
<style>.fd-grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:20px;margin-top:28px}}.fd-card{{padding:28px;display:grid;gap:14px;align-content:start}}.fd-gif{{width:100%;aspect-ratio:4/3;object-fit:cover;object-position:center 50%;border-radius:14px;border:1px solid hsla(0,0%,100%,.1)}}.fd-h{{font-size:1.5rem;line-height:1.15;margin:0}}.fd-list{{list-style:none;margin:0;padding:0;display:grid;gap:14px}}.fd-row{{display:grid;gap:2px;border-top:1px solid hsla(0,0%,100%,.1);padding-top:12px}}.fd-n{{font-family:var(--font-head,inherit);font-weight:900;font-size:1.7rem;color:#ff5a5f;line-height:1.1}}.fd-t{{color:hsla(0,0%,100%,.78);font-size:.95rem;line-height:1.45}}.fd-src{{font-size:.78rem;color:hsla(0,0%,100%,.5);margin:6px 0 0;line-height:1.5}}.fd-go{{font-weight:600;font-size:.92rem;text-decoration:underline;text-underline-offset:3px}}</style>
</section>"""

MORE = """<section id="more" class="mt-20"><div class="grid gap-3.5"><span class="chip chip-teal">New on YouTube</span><h2 class="h-sec">Fresh from the lab. <i>Watch on our channel.</i></h2></div>
<div class="more-grid"><a class="glass more-v" href="https://www.youtube.com/watch?v=WVlbh-SOoIU" target="_blank" rel="noopener"><span class="yt-reel"><img src="https://i.ytimg.com/vi/WVlbh-SOoIU/hqdefault.jpg" alt="" loading="lazy"><span class="yt-play" aria-hidden="true"></span></span><span class="chip">Petrol</span><span class="more-t">₹100 at the petrol pump: who gets what</span><span class="more-f"><b>₹16.59 of ₹102.12</b> is VAT in Delhi. The dealer keeps ₹4.41. The rest, ₹81.12, is the price charged to the dealer, with central excise and freight inside it.</span><span class="more-s">Source: BPCL price build-up, Delhi, 1 October 2026</span></a><a class="glass more-v" href="https://www.youtube.com/watch?v=Y3wDoWPkQCU" target="_blank" rel="noopener"><span class="yt-reel"><img src="https://i.ytimg.com/vi/Y3wDoWPkQCU/hqdefault.jpg" alt="" loading="lazy"><span class="yt-play" aria-hidden="true"></span></span><span class="chip">Ethanol</span><span class="more-t">20 of every 100 litres: can India go to E100?</span><span class="more-f"><b>20 in 100</b> litres of petrol sold in India is now ethanol. Older cars can lose up to 6% mileage on E20.</span><span class="more-s">Source: Petroleum Planning and Analysis Cell, supply year 2025-26</span></a><a class="glass more-v" href="https://www.youtube.com/watch?v=-RWvRpwd1LQ" target="_blank" rel="noopener"><span class="yt-reel"><img src="https://i.ytimg.com/vi/-RWvRpwd1LQ/hqdefault.jpg" alt="" loading="lazy"><span class="yt-play" aria-hidden="true"></span></span><span class="chip">Water</span><span class="more-t">The 10-metre straw: Punjab's falling water</span><span class="more-f"><b>152%</b> of its safe yearly draw is what Punjab pumps. India as a whole pumps about 61%.</span><span class="more-s">Source: CGWB Dynamic Ground Water Resources Assessment 2025; Punjab assessment 2025-26</span></a><a class="glass more-v" href="https://www.youtube.com/watch?v=TgbQAVERFgw" target="_blank" rel="noopener"><span class="yt-reel"><img src="https://i.ytimg.com/vi/TgbQAVERFgw/hqdefault.jpg" alt="" loading="lazy"><span class="yt-play" aria-hidden="true"></span></span><span class="chip">Water</span><span class="more-t">India pumps a quarter of the world's groundwater</span><span class="more-f"><b>~25%</b> of the world's groundwater withdrawals are India's: about 245 billion cubic metres a year. Delhi, Haryana, Punjab and Rajasthan draw more than they recharge.</span><span class="more-s">Source: Public Accounts Committee, 41st report, Lok Sabha, April 2026</span></a></div><a class="btn btn-ghost" style="margin-top:22px;display:inline-flex" href="https://www.youtube.com/@zeroingnow" target="_blank" rel="noopener">All videos on YouTube &#8599;</a>
<style>.more-grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px;margin-top:28px}}.more-v{{display:grid;gap:12px;padding:14px;text-decoration:none;color:inherit}}.more-v img{{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:12px;display:block}}.more-t{{font-weight:700;line-height:1.3}}.more-f{{font-size:.92rem;line-height:1.45;opacity:.85}}.more-f b{{display:block;font-size:1.5rem;color:#ff5a5f;line-height:1.1;margin-bottom:4px}}.more-s{{font-size:.75rem;opacity:.6}}.yt-reel{{position:relative;display:block}}.yt-play{{position:absolute;left:50%;top:50%;width:58px;height:40px;margin:-20px 0 0 -29px;border-radius:12px;background:#FF0000}}.yt-play::after{{content:"";position:absolute;left:23px;top:12px;border-style:solid;border-width:8px 0 8px 14px;border-color:transparent transparent transparent #fff}}</style>
</section>"""

REELS = """<section id="reels" class="mt-20"><div class="grid gap-3.5"><span class="chip chip-teal">Reels</span><h2 class="h-sec">New from the lab. <i>One minute each.</i></h2><p class="max-w-[52ch] text-muted">Roads, medicine and ethanol, each number with its source on screen. Watch them on our YouTube channel.</p></div>
<div class="tod-reels"><figure class="tod-reel"><a class="yt-reel" href="https://www.youtube.com/@zeroingnow" target="_blank" rel="noopener"><img src="media/road-deaths.jpg" alt="Watch on YouTube" loading="lazy"><span class="yt-play" aria-hidden="true"></span></a><figcaption><span class="chip">Roads</span><span class="t">About 485 people die on India's roads every day.</span></figcaption></figure><figure class="tod-reel"><a class="yt-reel" href="https://www.youtube.com/shorts/uNIGWGdrI1A" target="_blank" rel="noopener"><img src="media/medicine-part1.jpg" alt="Watch on YouTube" loading="lazy"><span class="yt-play" aria-hidden="true"></span></a><figcaption><span class="chip">Medicine 1/3</span><span class="t">A strip of cholesterol medicine for 229 rupees?</span></figcaption></figure><figure class="tod-reel"><a class="yt-reel" href="https://www.youtube.com/shorts/ChO-JS3YHIU" target="_blank" rel="noopener"><img src="media/medicine-part2.jpg" alt="Watch on YouTube" loading="lazy"><span class="yt-play" aria-hidden="true"></span></a><figcaption><span class="chip">Medicine 2/3</span><span class="t">Who writes the MRP on your medicine strip?</span></figcaption></figure><figure class="tod-reel"><a class="yt-reel" href="https://www.youtube.com/shorts/FRmaKZW2D5c" target="_blank" rel="noopener"><img src="media/medicine-part3.jpg" alt="Watch on YouTube" loading="lazy"><span class="yt-play" aria-hidden="true"></span></a><figcaption><span class="chip">Medicine 3/3</span><span class="t">What a typical stay in a private hospital costs.</span></figcaption></figure><figure class="tod-reel"><a class="yt-reel" href="https://www.youtube.com/shorts/upb4RGb8CpU" target="_blank" rel="noopener"><img src="media/ethanol-part1.jpg" alt="Watch on YouTube" loading="lazy"><span class="yt-play" aria-hidden="true"></span></a><figcaption><span class="chip">Ethanol 1/3</span><span class="t">It's not your car.</span></figcaption></figure><figure class="tod-reel"><a class="yt-reel" href="https://www.youtube.com/shorts/I3BePI7KtzQ" target="_blank" rel="noopener"><img src="media/ethanol-part2.jpg" alt="Watch on YouTube" loading="lazy"><span class="yt-play" aria-hidden="true"></span></a><figcaption><span class="chip">Ethanol 2/3</span><span class="t">What a litre of ethanol leaves behind at the factory.</span></figcaption></figure><figure class="tod-reel"><a class="yt-reel" href="https://www.youtube.com/shorts/vtyXtOicwK0" target="_blank" rel="noopener"><img src="media/ethanol-part3.jpg" alt="Watch on YouTube" loading="lazy"><span class="yt-play" aria-hidden="true"></span></a><figcaption><span class="chip">Ethanol 3/3</span><span class="t">Ethanol was meant to cut our oil bill.</span></figcaption></figure></div>
<style>.tod-reels{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:20px;margin-top:28px}
.tod-reel{margin:0;display:grid;gap:12px}.yt-reel{position:relative;display:block}.yt-reel img{display:block}.yt-play{position:absolute;left:50%;top:50%;width:58px;height:40px;margin:-20px 0 0 -29px;border-radius:12px;background:#FF0000}.yt-play::after{content:"";position:absolute;left:23px;top:12px;border-style:solid;border-width:8px 0 8px 14px;border-color:transparent transparent transparent #fff}.tod-reel img{width:100%;aspect-ratio:9/16;border-radius:18px;background:#000;border:1px solid hsla(0,0%,100%,.12);object-fit:cover}
.tod-reel figcaption{display:grid;gap:8px}.tod-reel .t{font-weight:600;line-height:1.35}
@media (max-width:640px){.tod-reels{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}}</style>
</section>"""

ARCHIVE = """<section id="archive" class="mt-20"><div class="grid gap-3.5"><span class="chip">Research archive</span><h2 class="h-sec">Everything we have studied. <i>In one list.</i></h2><p class="max-w-[56ch] text-muted">Each topic starts with the original report: a ministry, a regulator, a census or a peer-reviewed paper. We note the date of every figure, check it against a second source where one exists, and drop a number when sources disagree.</p></div>
<ol class="ar"><li><span class="ar-n">01</span><span class="ar-t"><b>Data centres</b><span>Where does the internet live, and what does it drink?</span></span><a class="ar-l" href="data-centres.html">Study page &#8599;</a></li><li><span class="ar-n">02</span><span class="ar-t"><b>Gold</b><span>Why do Indian families keep their gold?</span></span><a class="ar-l" href="gold.html">Study page &#8599;</a></li><li><span class="ar-n">03</span><span class="ar-t"><b>Roads</b><span>Who dies on India's roads, at what hour, and why?</span></span><a class="ar-l" href="roads.html">Study page &#8599;</a></li><li><span class="ar-n">04</span><span class="ar-t"><b>Medicine</b><span>What is in the price of a medicine strip?</span></span><a class="ar-l" href="medicine.html">Study page &#8599;</a></li><li><span class="ar-n">05</span><span class="ar-t"><b>Ethanol</b><span>What does ethanol in petrol cost, beyond the pump?</span></span><a class="ar-l" href="ethanol.html">Study page &#8599;</a></li><li><span class="ar-n">06</span><span class="ar-t"><b>Petrol</b><span>Who gets what from a litre of petrol?</span></span><a class="ar-l" href="https://www.youtube.com/watch?v=WVlbh-SOoIU" target="_blank" rel="noopener">Video &#8599;</a></li><li><span class="ar-n">07</span><span class="ar-t"><b>Inflation</b><span>Why did the home-cooked thali get dearer?</span></span><span class="ar-l ar-next">Video soon</span></li><li><span class="ar-n">08</span><span class="ar-t"><b>Startups</b><span>How do fake IPO offers trap small investors?</span></span><a class="ar-l" href="../funding-guide.html#traps">Guide &#8599;</a></li><li><span class="ar-n">09</span><span class="ar-t"><b>Groundwater</b><span>How much groundwater does India pump?</span></span><a class="ar-l" href="https://www.youtube.com/watch?v=TgbQAVERFgw" target="_blank" rel="noopener">Video &#8599;</a></li><li><span class="ar-n">10</span><span class="ar-t"><b>Census 2027</b><span>Why your exact age matters to the count</span></span><a class="ar-l" href="papers.html#census">Research notes &#8599;</a></li><li><span class="ar-n">11</span><span class="ar-t"><b>Loans and EMI</b><span>How much of an RBI rate change reaches your loan</span></span><a class="ar-l" href="papers.html#emi">Research notes &#8599;</a></li><li><span class="ar-n">12</span><span class="ar-t"><b>Online discounts</b><span>Why a crossed-out price works, and what the new rules ban</span></span><a class="ar-l" href="papers.html#discounts">Research notes &#8599;</a></li><li><span class="ar-n">13</span><span class="ar-t"><b>Union Budget</b><span>Where each ₹100 comes from and goes</span></span><a class="ar-l" href="papers.html#budget">Research notes &#8599;</a></li><li><span class="ar-n">14</span><span class="ar-t"><b>Income tax returns</b><span>What a late return costs, and the last easy date</span></span><a class="ar-l" href="papers.html#itr">Research notes &#8599;</a></li><li><span class="ar-n">15</span><span class="ar-t"><b>Gold prices</b><span>Why Indian gold buying shrugs off price</span></span><a class="ar-l" href="papers.html#gold">Research notes &#8599;</a></li><li><span class="ar-n">16</span><span class="ar-t"><b>Credit cards</b><span>What paying only the minimum due really costs</span></span><a class="ar-l" href="papers.html#card">Research notes &#8599;</a></li><li><span class="ar-n">17</span><span class="ar-t"><b>Digital arrest</b><span>Why the fake video call works, and what to do</span></span><a class="ar-l" href="papers.html#arrest">Research notes &#8599;</a></li><li><span class="ar-n">18</span><span class="ar-t"><b>Health insurance</b><span>Why an approved claim can still leave you paying</span></span><a class="ar-l" href="papers.html#health">Research notes &#8599;</a></li><li><span class="ar-n">19</span><span class="ar-t"><b>Provident fund</b><span>Why most PF accounts close with so little</span></span><a class="ar-l" href="papers.html#pf">Research notes &#8599;</a></li><li><span class="ar-n">20</span><span class="ar-t"><b>Gig work</b><span>What a delivery rider keeps, and what the new law changes</span></span><a class="ar-l" href="papers.html#gig">Research notes &#8599;</a></li><li><span class="ar-n">21</span><span class="ar-t"><b>Antibiotics</b><span>Why common drugs are failing, and how to use them well</span></span><a class="ar-l" href="papers.html#antibiotics">Research notes &#8599;</a></li><li><span class="ar-n">22</span><span class="ar-t"><b>Diabetes</b><span>How many have it, how few control it, and what helps</span></span><a class="ar-l" href="papers.html#diabetes">Research notes &#8599;</a></li><li><span class="ar-n">23</span><span class="ar-t"><b>Groundwater depth</b><span>Why a Punjab farm needs a longer straw every generation</span></span><a class="ar-l" href="straw.html">Study page &#8599;</a></li><li><span class="ar-n">24</span><span class="ar-t"><b>Startup India</b><span>Where real startup money comes from, the common traps, and where to check</span></span><a class="ar-l" href="../funding-guide.html">Guide &#8599;</a></li></ol>
<style>.ar{{list-style:none;margin:28px 0 0;padding:0;display:grid}}.ar li{{display:grid;grid-template-columns:48px 1fr auto;gap:16px;align-items:center;padding:16px 0;border-top:1px solid hsla(0,0%,100%,.12)}}.ar-n{{font-family:ui-monospace,monospace;opacity:.55}}.ar-t{{display:grid;gap:2px}}.ar-t span{{opacity:.7;font-size:.95rem}}.ar-l{{font-weight:600;color:#ff5a5f;text-decoration:none;white-space:nowrap}}.ar-next{{color:inherit;opacity:.55}}@media(max-width:560px){{.ar li{{grid-template-columns:36px 1fr}}.ar-l{{grid-column:2}}}}</style>
</section>"""


MORE = MORE.replace("{{", "{").replace("}}", "}")
ARCHIVE = ARCHIVE.replace("{{", "{").replace("}}", "}")

BRIEFS = [
    {"slug": "roads", "chip": "Study 03 · Roads", "img": "tod-road", "h1": "Every three minutes. <i>Who dies on India's roads.</i>",
     "lede": "India's own road crash report, read line by line: who is killed, at what hour, and why.",
     "facts": [("485", "people die on India's roads every day. That is about one every three minutes."),
               ("46%", "of the people killed were riding two-wheelers."),
               ("2 in 3", "of those killed were aged 18 to 45, the years people earn and raise families."),
               ("6 to 9 pm", "are the deadliest hours of the day."),
               ("~70%", "of road deaths were linked to over-speeding.")],
     "why": "Most road deaths are not random. They cluster by vehicle, by age, by hour and by speed, which means they can be planned against.",
     "sources": ["Ministry of Road Transport and Highways, Road Accidents in India 2024", "As reported by ThePrint and PolicyEdge"],
     "reels": "Watch the reel on YouTube"},
    {"slug": "medicine", "chip": "Study 04 · Medicine", "img": "tod-medicine", "h1": "What is in the price. <i>Medicine in India.</i>",
     "lede": "The same medicine can cost many times more with a brand name on it. We followed the printed price from the strip to the hospital bill.",
     "facts": [("₹229 vs ₹18.70", "for a strip of rosuvastatin 10 mg, a common cholesterol medicine: branded against Jan Aushadhi."),
               ("82%", "of the medicine market by value has no price ceiling. Companies may raise the printed price by up to 10% a year."),
               ("20,149", "Jan Aushadhi Kendras now sell low-cost generic medicines across India."),
               ("43%", "of health spending in India is still paid by families from their own pocket, down from 64% in 2013-14."),
               ("₹24,000 vs ₹1,100", "is the typical out-of-pocket cost of a hospital stay: private against government.")],
     "why": "The price on the strip is not a fixed cost of the medicine. Knowing which part of it is real helps a family choose, ask and save.",
     "sources": ["Pradhan Mantri Bhartiya Janaushadhi Pariyojana (PMBI), product price list 2024", "Drug (Prices Control) Order 2013", "Parliamentary Standing Committee report, August 2026, via PRS Legislative Research", "PIB, Jan Aushadhi Kendra count, 30 June 2026", "National Health Accounts 2022-23, NHSRC", "NSS 80th round, 2025", 'Research: Behera et al. (2025), Frontiers in Public Health, 13, 1629835. <a class="text-teal" href="papers.html#medicine">Our notes on the paper</a>'],
     "reels": "Watch the three reels on YouTube", "yt": "https://www.youtube.com/shorts/uNIGWGdrI1A"},
    {"slug": "ethanol", "chip": "Study 05 · Ethanol", "img": "tod-farm", "h1": "Cleaner fuel, at a cost. <i>Ethanol in your petrol.</i>",
     "lede": "One in five litres of petrol in India is now made from crops. We traced what that changes for your car, for water and for the places that make it.",
     "facts": [("20 in 100", "litres of petrol sold in India is now ethanol."),
               ("1 to 6%", "mileage is lost on E20: about 1 to 2% in newer cars, up to 6% in older ones."),
               ("2,860 L", "of water can go into one litre of ethanol made from sugar."),
               ("8 to 16 L", "of spent wash, a liquid waste, is left behind for every litre of ethanol made."),
               ("0 of 29", "water samples tested in Zira, Punjab were fit to drink. Officials did not prove the cause.")],
     "why": "Ethanol cuts the oil India imports, but it moves part of the cost to water, farmland and the towns around distilleries. Both sides belong in the same picture.",
     "sources": ["Petroleum Planning and Analysis Cell (PPAC), supply year 2025-26", "Ministry of Petroleum and Natural Gas, August 2025, and PIB, July 2026", "NITI Aayog, Roadmap for Ethanol Blending in India", "Central Pollution Control Board (CPCB)", "CPCB and CGWB report to the National Green Tribunal, May 2023, via The Tribune"],
     "reels": "Watch the three reels on YouTube", "yt": "https://www.youtube.com/shorts/upb4RGb8CpU"},
]


def brief_page(b):
    facts = "".join(f'<div class="glass grid gap-2 p-6"><span class="fd-n">{n}</span><p class="text-muted">{t}</p></div>' for n, t in b["facts"])
    srcs = "".join(f"<li>{x}</li>" for x in b["sources"])
    bg = f'<div class="absolute inset-0" aria-hidden="true"><img src="media/{b["img"]}.jpg" alt="" style="width:100%;height:100%;object-fit:cover;filter:brightness(.8)"></div>'
    cta = f'<div class="mt-7 flex flex-wrap gap-3"><a class="btn" href="{b.get('yt', YT)}" target="_blank" rel="noopener">{b["reels"]} &#8599;</a><a class="btn btn-ghost" href="method.html">How we check data</a></div>'
    main = hero(bg, b["chip"], "teal", b["h1"], b["lede"], cta) + f"""
<div class="wrap pb-24">
  <div class="mt-20 grid gap-3.5"><span class="chip">What we found</span><h2 class="h-sec">Five numbers. <i>Each one sourced.</i></h2></div>
  <div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{facts}</div>
  <div class="glass grid gap-3 p-8" style="margin-top:56px"><span class="chip chip-teal">Why it matters</span><p class="lede" style="margin-top:4px">{b["why"]}</p></div>
  <div class="grid gap-3" style="margin-top:56px"><span class="chip">Sources</span><ul class="fd-srcs">{srcs}</ul>
  <p class="text-muted text-sm">Data belongs to its original sources and owners. The Other Details only presents it.</p></div>
</div>
<style>.fd-n{{font-family:var(--font-head,inherit);font-weight:900;font-size:2rem;line-height:1.1;color:#ff5a5f}}.fd-srcs{{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:8px;color:hsla(0,0%,100%,.78)}}.fd-srcs li{{border-top:1px solid hsla(0,0%,100%,.1);padding-top:8px}}</style>"""
    return shell(b["chip"].split(" · ")[1] + " · The Other Details", re.sub("<[^>]+>", "", b["h1"]) + " " + b["lede"], b["slug"], main)


def home_page(studies):
    mosaic = ('<div class="absolute inset-0 grid grid-cols-2 gap-1 md:grid-cols-[1.2fr_.8fr_1.2fr]" aria-hidden="true">'
              + '<img class="loop" src="media/tod-road.jpg" alt="">' + '<img class="loop" src="media/tod-medicine.jpg" alt="">' + '<img class="loop max-md:hidden" src="media/tod-farm.jpg" alt="">' + "</div>")
    ctas = '<div class="mt-7 flex flex-wrap gap-3"><a class="btn" href="data-centres.html">Start with Study 01</a><a class="btn btn-ghost" href="../magazine/">Read the magazine</a><a class="btn btn-ghost" href="method.html">How we check data</a></div>'
    cards = ""
    for s in studies:
        cards += f"""<a class="glass group flex flex-col overflow-hidden no-underline transition hover:-translate-y-1 hover:border-teal/40" href="{s['slug']}.html">
      <div class="relative aspect-video overflow-hidden border-b border-edge">{loop(s['hero'], 'loop brightness-[.85]')}<span class="sticker bottom-4 left-4">{s['sticker']}</span></div>
      <div class="grid gap-3.5 p-6"><span class="chip chip-{s['accent']}">{s['chip']}</span><span class="font-head text-[26px] font-black leading-tight tracking-tight [&>i]:font-ital [&>i]:font-medium [&>i]:italic [&>i]:text-red">{s['question']}</span></div>
      <div class="border-t border-edge">{rows(s['card'])}</div>
      <span class="mt-auto border-t border-edge px-6 py-4 text-sm font-semibold text-teal">Read the study · {s['read']} →</span></a>"""
    main = hero(mosaic, "The research lab of Zeroing", "teal",
                '<img src="tod-logo.png" alt="The other details." width="1661" height="256" style="display:block;width:min(100%,820px);height:auto;margin:0 0 .3em"><i>Drawn so anyone can read them.</i>',
                "We open the reports behind the headlines, check where each number came from and how old it is, then draw it so it reads on your phone.", ctas, tall=True) + f"""
<div class="wrap pb-24">
  <div class="mt-20 grid gap-3.5"><span class="chip">Studies</span><h2 class="h-sec">Two long reads, <i>answered with data.</i></h2></div>
  <div class="mt-10 grid gap-6 md:grid-cols-2">{cards}</div>
  <div class="mt-20 grid gap-3.5"><span class="chip chip-teal">Watch</span><h2 class="h-sec">Study 01 is also <i>a film for your phone.</i></h2></div>
  {reel_box("reel-cloud", "Reel · 2:13 · 9:16", "The cloud has <i>an address.</i>", "Real footage. Dot charts drawn to scale. Every source on screen, with captions and narration.")}
  """ + FINDINGS + MORE + ARCHIVE + REELS + ABOUT + LEAD + """
</div>"""
    return shell("The Other Details · The research lab of Zeroing", "The research lab of Zeroing: the numbers behind the news, traced to their sources and drawn so anyone can read them.", "home", main)


def papers_page(papers):
    def card(p):
        also = "".join(f'<li><a href="{u}" target="_blank" rel="noopener">{t}</a></li>' for t, u in p["alongside"])
        return f"""<article id="{p['id']}" class="glass pp-card">
  <div class="pp-top"><span class="chip">{p['topic']}</span><span class="st st-{p['verdict']}">{VERDICT[p['verdict']]}</span></div>
  <h2 class="pp-q">{p['q']}</h2>
  <div class="pp-stat"><span class="pp-n">{p['stat']}</span><span class="pp-l">{p['statl']}</span></div>
  <dl class="pp-dl"><div><dt>What they studied</dt><dd>{p['studied']}</dd></div><div><dt>What they found</dt><dd>{p['found']}</dd></div>
  <div><dt>What it does not show</dt><dd>{p['limits']}</dd></div><div><dt>Read alongside</dt><dd><ul class="pp-also">{also}</ul></dd></div></dl>
  <div class="pp-cite"><span class="pp-k">{p['kind']} · {p['period']}</span><p>{p['cite']} <a href="{p['link']}" target="_blank" rel="noopener">{p['linkl']} &#8599;</a></p></div>
  <p class="pp-used">Used in: {p['used']}</p>
</article>"""
    toc = "".join(f'<a href="#{p["id"]}">{p["topic"]}</a>' for p in papers)
    main = f"""<section class="wrap pb-24 pt-14"><span class="chip chip-teal">From the research</span><h1 class="h-hero">{len(papers)} papers behind our videos. <i>Read for you.</i></h1>
<p class="lede">Government data tells us what happened. Journal research often explains why. For each topic we search peer-reviewed papers, pick one small detail for the video, and note here what the paper studied, what it found and what it does not show.</p>
<nav class="pp-toc" aria-label="Papers">{toc}</nav>
<div class="pp-list">{"".join(card(p) for p in papers)}</div>
<div class="glass pp-how"><span class="chip">How we cite</span><p>Citations follow APA style: every author up to twenty, \u201cet al.\u201d only on screen and only for three or more authors, the year of the printed issue, and a DOI or a stable record link. A verdict sits on each paper: <b>Current</b> when its data is recent, <b>Outdated</b> when its data is older than about two years, which we still use when it is the best available evidence and say so. Working papers are marked as not peer-reviewed.</p>
<p class="text-muted text-sm">Papers were found through Consensus and checked against the publisher's or the index's record. Papers belong to their authors and publishers. The Other Details only summarises them, to help more people understand them.</p></div>
</section>
<style>.pp-toc{{display:flex;flex-wrap:wrap;gap:8px;margin-top:28px}}.pp-toc a{{padding:6px 12px;border:1px solid hsla(0,0%,100%,.14);border-radius:999px;font-size:.85rem;font-weight:600;text-decoration:none;color:inherit}}.pp-toc a:hover{{border-color:#7fe3d6}}
.pp-list{{display:grid;gap:24px;margin-top:32px}}.pp-card{{padding:28px;display:grid;gap:18px;min-width:0}}.pp-top{{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}}
.pp-q{{font-family:Satoshi,General Sans,system-ui,sans-serif;font-weight:900;font-size:clamp(1.4rem,3.4vw,2rem);line-height:1.15;margin:0}}
.pp-stat{{display:grid;gap:4px;border-left:4px solid #7fe3d6;padding-left:16px}}.pp-n{{font-family:Satoshi,General Sans,system-ui,sans-serif;font-weight:900;font-size:clamp(2rem,6vw,3rem);line-height:1;color:#ff5a5f;overflow-wrap:anywhere}}.pp-l{{color:hsla(0,0%,100%,.8)}}
.pp-dl{{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px 28px;margin:0}}.pp-dl dt{{font-size:.72rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#7fe3d6;margin-bottom:6px}}.pp-dl dd{{margin:0;color:hsla(0,0%,100%,.82);line-height:1.55}}
.pp-also{{list-style:none;margin:0;padding:0;display:grid;gap:8px}}.pp-also a{{color:inherit;text-decoration:underline;text-decoration-color:hsla(0,0%,100%,.3);text-underline-offset:3px}}
.pp-cite{{background:hsla(0,0%,100%,.05);border-radius:14px;padding:16px 18px;display:grid;gap:6px}}.pp-cite p{{margin:0;font-family:Gambetta,Georgia,serif;line-height:1.55;overflow-wrap:anywhere}}.pp-cite a{{color:#7fe3d6;font-family:inherit;white-space:nowrap}}.pp-k{{font-size:.72rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:hsla(0,0%,100%,.55)}}
.pp-used{{margin:0;font-size:.85rem;color:hsla(0,0%,100%,.6)}}.pp-how{{margin-top:32px;padding:28px;display:grid;gap:12px}}.pp-how p{{margin:0;line-height:1.6}}
@media(max-width:560px){{.pp-card{{padding:20px}}.pp-cite a{{white-space:normal}}}}</style>"""
    return shell("From the research · The Other Details", "The peer-reviewed papers behind The Other Details videos: what each studied, found and does not show, with full citations.", "papers", main)


def method_page():
    rules = [("Trace to the origin", "Every figure goes back to the report that first published it, not the article that repeated it."),
             ("Check the date", "Older than about two years, or arithmetic that does not reconcile: labelled or replaced."),
             ("Ranges stay ranges", "Forecasts are dashed, estimates show their spread, \"more than\" keeps its open end."),
             ("One chart per job", "Squares for \"times\", unit grids for shares, lines for time, fans for forecasts, maps for place."),
             ("Fair and timeless", "No sides taken, no seasons named, nobody mocked. The data leads."),
             ("Credit the owners", "Data belongs to its original sources and owners. The Other Details only presents it."),
             ("Read the papers", "Every topic also gets a search of peer-reviewed journals. One finding goes on screen with its full citation, and we say when a paper is old, from another country or not peer-reviewed.")]
    cards = "".join(f'<div class="glass p-6"><span class="font-head text-sm font-black tracking-widest text-teal">{i + 1:02d}</span><h3 class="mt-2.5 font-head text-2xl font-black tracking-tight">{h}</h3><p class="mt-2.5 text-muted">{p}</p></div>'
                    for i, (h, p) in enumerate(rules))
    main = f"""<section class="wrap pb-24 pt-14"><span class="chip chip-teal">How the lab works</span><h1 class="h-hero">Data can be wrong. <i>So we check it.</i></h1>
<p class="lede">The same six rules run every study, from the first search to the last frame of the reel.</p>
<div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cards}</div></section>"""
    return shell("Method · The Other Details", "How The Other Details checks every number before it reaches a page or a reel.", "method", main)


def build_research():
    studies = json.load(open(os.path.join(SRC, "studies.json"), encoding="utf-8"))
    os.makedirs(OUT, exist_ok=True)
    pages = {"index.html": home_page(studies), "method.html": method_page()}
    pages.update({f"{s['slug']}.html": study_page(s) for s in studies})
    pages.update({f"{b['slug']}.html": brief_page(b) for b in BRIEFS})
    pages["papers.html"] = papers_page(json.load(open(os.path.join(SRC, "papers.json"), encoding="utf-8")))
    for name, text in pages.items():
        open(os.path.join(OUT, name), "w", encoding="utf-8").write(text)
    shutil.copytree(os.path.join(SRC, "media"), os.path.join(OUT, "media"), dirs_exist_ok=True)
    shutil.copy(os.path.join(SRC, "charts.js"), os.path.join(OUT, "charts.js"))
    # Tailwind scans the generated pages too, so classes written in this file are kept.
    cfg = os.path.join(SRC, "tailwind.config.js")
    try:
        subprocess.run([TAILWIND, "-c", cfg, "-i", os.path.join(SRC, "input.css"), "-o", os.path.join(OUT, "lab.css"),
                        "--content", os.path.join(OUT, "*.html") + "," + os.path.join(SRC, "*.js"), "--minify"],
                       check=True, cwd=ROOT, capture_output=True)
    except (FileNotFoundError, subprocess.CalledProcessError) as e:
        print("research: Tailwind CLI not run, keeping the existing lab.css:", e)
    print("built", len(pages), "research pages")
