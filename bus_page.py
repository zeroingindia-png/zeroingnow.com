"""The Other Details: How long can you stand at a bus stop? A design study, with the film Bas Das Minute. Sources read 1 January 2027."""
from html import escape as E
import math, json
from basera_page import CSS as CSS0
LISTED = False   # True puts it in the list of studies, the sitemap and search. Waits for ZI


def sun(h):   # Delhi, 21 May, clock time: how high the sun is, in degrees
    B = 2*math.pi*60/364; e = 9.87*math.sin(2*B)-7.53*math.cos(B)-1.5*math.sin(B); D = math.radians(23.45*math.sin(2*math.pi*425/365)); L = math.radians(28.61); H = math.radians(15*(h+(4*(77.21-82.5)+e)/60-12))
    return math.degrees(math.asin(math.sin(L)*math.sin(D)+math.cos(L)*math.cos(D)*math.cos(H)))


def dots():   # 231 stops, 39 without a proper shelter (17 in 100)
    import random; r = random.Random(4); no = set(r.sample(range(231), 39)); o = ""
    for i in range(231):
        x, y = i % 21 * 30 + 4, i // 21 * 32 + 6; n = i in no
        o += f'<g class="{"no" if n else "ya"}" transform="translate({x} {y})">' + ("" if n else '<rect x="0" y="0" width="22" height="4"/>') + '<rect x="2" y="4" width="2" height="16"/><rect x="18" y="4" width="2" height="16"/><rect x="6" y="13" width="10" height="2.4"/></g>'
    return f'<svg viewBox="0 0 636 362" role="img" aria-label="231 small bus stops. 39 are red and have no roof">{o}</svg>'


NEED = [("Shade when the sun is low", "The roof is lower at the road side and 3.4 metres deep. On the west, clay slats lie flat, 12 centimetres deep and 5.5 centimetres apart. Until about five the sun can’t get between them. Look straight ahead and you can.", "Our drawing. Turn the slats to the west, whichever side the road is on"),
        ("A seat", "Wood, 450 mm high, with a back. And a rail at 700 mm for people who would rather lean.", "Seat height: IRC:SP:117, 2018"),
        ("A place for a wheelchair", "Beside the seat, in the same shade. Not at the end, and not in the way.", "900 by 1,200 mm, from a draft national guideline, 2021"),
        ("A way up from the road", "A slope of 1 in 12, and yellow warning tiles 300 mm before the edge, for people who can’t see it.", "IRC:SP:117, 2018"),
        ("Water", "A tap with a tank. In a survey, 89 of 100 people said there was none near their stop.", "Greenpeace India, 2024"),
        ("When the next bus comes", "A lit board at eye height, on both sides. A wait is easier when you know how long it is.", "Board between 900 and 1,800 mm: IRC:SP:117, 2018"),
        ("Light", "35 lux or more on the faces and the floor, from above. The slats let the street see in.", "IRC:SP:117, 2018")]
LED = [("Stops in Delhi where the average wait is over 15 minutes", "51 of 100", "Centre for Science and Environment, 2025, table 6. The year the waits were measured isn’t given", "Current"),
       ("Stops checked, and how many had no proper shelter", "231, and 17 in 100", "Public Transport Forum, Delhi, 2024. Volunteers, ten districts. Not every stop in the city", "Current"),
       ("Women who found the light at stops not enough", "2 of 3 asked", "Greenpeace India, Riding the Justice Route, 2024. 510 answers in all, from chosen areas", "Current"),
       ("People who said there was no drinking water near their stop", "89 of 100 asked", "Same survey", "Current"),
       ("What a stop should have", "Shelter, seats, 35 to 40 lux, 1.2 m to pass", "Indian Roads Congress, IRC:SP:117-2018, section 4.3.1", "Current"),
       ("Footpaths are part of the right to life", "14 May 2025", "Supreme Court, S. Rajaseekaran v. Union of India. The order is about footpaths. It doesn’t mention bus stops", "Current"),
       ("A cooled bus stop", "Ahmedabad, March 2025", "Mahila Housing Trust with the city. Mist and straw mats at Lal Darwaja", "Current"),
       ("New shelters planned for Delhi", "about 3,575", "The Pioneer, July 2026, from an official it didn’t name. We haven’t checked whether work has begun", "Second-hand"),
       ("Where the sun is, and how far the shade moves", "see the slider", "Our own calculation for Delhi on 21 May, flat ground, a stop that faces west", "Ours")]
CSS = CSS0 + """<style>.bs .sl{display:grid;gap:14px}@media(min-width:900px){.bs .sl{grid-template-columns:1fr 1fr;gap:28px}}.bs .sl figure{margin:0}.bs .sl figcaption{font-weight:600;margin-bottom:8px}.bs .sl div{position:relative;aspect-ratio:1000/640;background:#f5f0e6;overflow:hidden}.bs .sl img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0}.bs .sl img.on{opacity:1}.bs .hr{display:grid;grid-template-columns:auto 1fr auto;gap:18px;align-items:center;margin-top:20px;font-weight:500;max-width:760px}.bs .hr input{width:100%;height:44px;margin:0;padding:0;border:0;background:none;accent-color:var(--sindoor)}.bs .hs{font:400 clamp(1.5rem,1.2rem + 1.3vw,2.3rem)/1.25 var(--s);min-height:2.6em;margin:14px 0 0;max-width:30em}.bs .ya rect{fill:#8c857a}.bs .no rect{fill:var(--sindoor)}.bs .st svg{width:100%;height:auto}</style>"""


def say(h):
    d = 2.5/math.tan(math.radians(sun(h))); m = int(h % 1 * 60); t = "Noon" if h == 12 else f"{int(h)-12 or 12}{':' + str(m).zfill(2) if m else ''} pm"
    a = f"{t}. The shade of the roof’s edge falls {d:.1f} metres back."
    return a + (" Both seats are in shade." if h < 14 else " At the usual stop, the sun is on her legs." if h <= 15 else " At the usual stop, the sun has climbed to her shoulders." if h < 16 else " At the usual stop, she is sitting in the sun." if h <= 17 else " Now thin lines of sun get through our slats too." )


def body():
    hs = [12 + i*.5 for i in range(13)]
    def fig(k, cap): return f'<figure><figcaption>{cap}</figcaption><div data-k="{k}"><img class="on" src="media/bs-{k}00.webp" alt="{cap} cut in half, with a woman on the seat. The shade moves as the slider moves" width="1000" height="640" loading="lazy"></div></figure>'
    need = "".join(f"<li><b>{a}</b><div>{b}<small>{c}</small></div></li>" for a, b, c in NEED); led = "".join(f"<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>" for a, b, c, d in LED)
    return CSS + f"""<div class="rb bs"><header class="top rbt"><img src="media/bs-night.webp" alt="A small bus stop after dark, lit from under a low roof, with clay slats in front and a tree at one end. A computer model" width="1800" height="1125" fetchpriority="high"><div><p class="k">5 min read. A design study</p><h1>How long can you stand at a bus stop?</h1><p>“Bas, das minute.” Just ten minutes. That’s what we all tell ourselves. At half of Delhi’s stops, the average wait is more than fifteen.</p></div></header>
<section class="pad" id="sun"><div class="w1"><h2>There is a roof. Now move the sun.</h2><p class="dek">Delhi, 21 May, at a stop that faces west. Both are cut in half, and the angles are real.</p><div class="sl" style="margin-top:28px">{fig("a", "The usual stop")}{fig("b", "Ours")}</div><label class="hr"><span>Noon</span><input type="range" min="0" max="12" value="0" aria-label="Time of day, from noon to six in the evening"><span>6 pm</span></label><p class="hs" aria-live="polite">{say(12)}</p></div></section>
<section class="sand"><div class="w1 two"><div class="st">{dots()}<p class="key">Each one is a stop that volunteers checked. Red ones had no proper shelter.</p></div><div><h2>One in six had no proper shelter</h2><p style="margin-top:20px">In 2024 volunteers went to 231 bus stops in ten districts of Delhi. That isn’t every stop in the city, so we say only what they saw.</p><p>In another survey that year, two out of three women said the light at their stop wasn’t enough. Nearly nine in ten people said there was no drinking water nearby.</p><p>None of this is a new idea. India’s own road manual already asks for a shelter, a seat and light.</p></div></div></section>
<section class="pad" id="film"><div class="w1 two"><div><h2>Watch it in ninety seconds</h2><p style="margin-top:20px">It opens with a mother in a Delhi heatwave, making shade for her child with her own sari. The voice is Hindi, made by a computer. The words on screen are English.</p></div><div><video class="rbv" src="media/bs-film.mp4" poster="media/bs-film.webp" width="720" height="1280" controls playsinline preload="none" aria-label="Film: Bas Das Minute, a bus stop drawn again. 1 minute 33 seconds"></video></div></div></section>
<figure class="full"><img src="media/bs-inside.webp" alt="Our bus stop with its roof off: a long seat, a wheelchair beside it, a water tap, a rail to lean on and a board with the next bus" width="1800" height="1125" loading="lazy"><figcaption>Our design with the roof off. A computer model.</figcaption></figure>
<section class="pad"><div class="w1"><h2>We began with the person who waits</h2><p class="dek">What someone has a right to expect, and what we drew.</p><ul class="an">{need}</ul></div></section>
<section class="sand"><div class="w1 two"><div><h2>We aren’t the first</h2></div><div><p>In March 2025 Ahmedabad cooled a bus stop at Lal Darwaja, with mist and straw mats. The people who made it say it is six or seven degrees cooler. We haven’t seen how they measured it.</p><p>Delhi has said it will build about 3,575 new shelters. We hope someone checks where five o’clock sun falls before the roofs are ordered.</p></div></div></section>
<section class="pad"><div class="w1 two"><div><h2>What we don’t know yet</h2></div><div><p><b>How much cooler ours would be.</b> We have drawn the shade, not measured the heat. We couldn’t find a study of heat at Indian bus stops that other scientists have checked.</p><p><b>What it costs.</b> We haven’t priced it, and an engineer hasn’t checked it.</p><p><b>Your stop.</b> If it faces another way, the sun comes from somewhere else. Stand there at five and look.</p></div></div></section>
<section class="sand"><div class="w1"><h2>Where each number came from</h2><p class="dek">{len(LED)} facts. “Second-hand” means we read it in the news and not in the first document.</p><table class="led"><thead><tr><th>Claim</th><th>Number</th><th>Source</th><th>Our note</th></tr></thead><tbody>{led}</tbody></table></div></section></div>
<script>(function(){{var S={json.dumps([say(h) for h in hs], ensure_ascii=False)},r=document.querySelector('.hr input'),o=document.querySelector('.hs'),D=[].slice.call(document.querySelectorAll('.sl [data-k]')),on=0;function load(){{if(on)return;on=1;D.forEach(function(d){{for(var i=1;i<13;i++){{var m=new Image();m.src='media/bs-'+d.dataset.k+(i<10?'0':'')+i+'.webp';m.alt='';d.appendChild(m)}}}})}}new IntersectionObserver(function(e,b){{if(e[0].isIntersecting){{load();b.disconnect()}}}},{{rootMargin:'300px'}}).observe(document.querySelector('.sl'));r.oninput=function(){{load();o.textContent=S[r.value];D.forEach(function(d){{[].forEach.call(d.children,function(m,i){{m.className=i==r.value?'on':''}})}})}}}})();</script>"""


def page():
    import lab_pages
    t = lab_pages.shell("How long can you stand at a bus stop? · The Other Details", "At half of Delhi’s bus stops the average wait is over 15 minutes. By five the roof’s shade has moved five metres away. A bus stop, drawn again for the person who waits.", "bus-stop", body())
    return t if LISTED else t.replace("</title>", '</title><meta name="robots" content="noindex">', 1)
