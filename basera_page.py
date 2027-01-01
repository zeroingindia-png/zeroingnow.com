"""The Other Details: the rain basera study. A question, the evidence, and a building drawn to answer it.
The building's measurements live in docs/rain-basera (geo.py); the pictures are made from them. Words here, one place."""
import html
E = html.escape
LISTED = False   # True puts it in the list of studies, the sitemap and search
PX = 64.0; CX, CY = 880, 620                      # plan pictures: 64 px to a metre, centre at x 12, y 7.2
X = lambda x: round(CX + (x - 12) * PX); Yp = lambda y: round(CY - (y - 7.2) * PX)


def dots():
    """One dot is 100 people: 27,627 found, 16,089 said no."""
    o = []; n = 276; no = 161; c = 23
    for i in range(n):
        x, y = i % c, i // c; o.append(f'<circle cx="{x*26+13}" cy="{y*26+13}" r="9.4" class="{"no" if i < no else "ya"}"/>')
    return f'<svg viewBox="0 0 {c*26} {12*26}" role="img" aria-label="276 dots, one for every 100 people found sleeping outside. 161 are red: they said no to a shelter.">{"".join(o)}</svg>'


def section():
    """A slice through the building, drawn from the same model as the film: 78.125 px to a metre. Everything cut is solid black."""
    k = 78.125; X = lambda y: 1000 + (6.2 - y) * k; Z = lambda z: 500 - (z - 3.25) * k; o = []
    def air(ps, c):
        q = [(X(y), Z(z)) for y, z in ps]; d = f"M{q[0][0]:.0f} {q[0][1]:.0f}"
        for i in range(1, len(q) - 1): d += f"Q{q[i][0]:.0f} {q[i][1]:.0f} {(q[i][0]+q[i+1][0])/2:.0f} {(q[i][1]+q[i+1][1])/2:.0f}"
        o.append(f'<path d="{d}L{q[-1][0]:.0f} {q[-1][1]:.0f}" class="{c}" marker-end="url(#a{c})"/>')
    air([(-3.4, 2.0), (2.4, 1.75), (6.4, 1.9), (7.6, 2.4)], "ai"); air([(-2.6, 5.1), (2.4, 4.95), (6.2, 4.95), (7.7, 5.5)], "ai"); air([(9.2, 5.4), (9.5, 7.0), (9.6, 9.2)], "ho"); air([(7.9, 6.6), (8.2, 7.6), (8.3, 9.2)], "ho")
    t = lambda y, z, s: o.append(f'<text x="{X(y):.0f}" y="{Z(z):.0f}" text-anchor="middle">{s}</text>')
    t(14.9, -2.5, "Kitchen"); t(9.9, -2.5, "Court"); t(4.3, -2.5, "Hall"); t(1.2, -2.5, "Verandah"); t(-3.6, -2.5, "Street"); t(4.3, 8.0, "Day sleepers"); t(11.6, 8.5, "Warm air leaves")
    m = lambda c, f: f'<marker id="a{c}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0L10 5L0 10z" fill="{f}"/></marker>'
    return f'<div class="sx"><img src="media/rb-section.webp" alt="A slice through the building. On the right the street and a verandah on two floors, then a hall with lockers and a room for day sleepers above it, then an open court with a tree, then a kitchen. Walls, floors and footings that are cut are solid black." width="2000" height="1000" loading="lazy"><svg viewBox="0 0 2000 1000" aria-hidden="true"><defs>{m("ai", "#2f7f78")}{m("ho", "#c8741f")}</defs>{"".join(o)}</svg></div>'
WHO = [("rick", "I pull a rickshaw", "The cart is your living. It goes in first, behind a gate, off the road. Your bag goes in the locked box under your bed, in a bay for four with its own window.",
        [[(21.4, -1.3), (21.4, 1.6)], [(20.0, -.6), (17.2, 1.2), (12.6, 1.2), (13.0, 3.0), (15.9, 3.0)]], [[(18.2, 3.1), (19.5, 3.1), (19.5, 8.0), (21.9, 8.0)]]),
       ("woman", "I am a woman on my own", "You have your own door from the verandah, your own stair and your own wing. The person at the desk can see your stairs. The door to your wing locks, and nobody walks through it to reach theirs.",
        [[(4.6, -1.3), (7.1, 1.2), (7.1, 3.4)]], [[(5.9, 3.1), (4.5, 3.1), (4.5, 8.0), (6.9, 8.0)]]),
       ("kids", "I have two children", "A room with a door that locks. A big bed, a small bed, a window. Downstairs there is a day room that opens on the court and its tree.",
        [[(4.6, -1.3), (7.1, 1.2), (7.1, 3.4)]], [[(5.9, 3.1), (4.5, 3.1), (4.5, 4.25), (2.4, 4.25)]]),
       ("night", "I work at night", "You come in at six in the morning, when everyone else leaves. There is tea in the kitchen, then a room with shutters, away from the wings, where it stays dark and quiet all day.",
        [[(10.4, -1.3), (10.4, 6.6), (10.4, 14.1), (13.6, 14.1), (13.6, 3.0), (15.9, 3.0)]], [[(18.2, 3.1), (19.5, 3.1), (19.5, 1.2), (14.2, 1.2), (14.2, 4.8), (13.2, 4.95)]]),
       ("old", "I am seventy and use a stick", "Your bed is on the ground floor. A gentle slope, no steps, and the big toilet with rails is next door, not across the building.",
        [[(2.2, -.8), (6.6, -.8), (7.1, 1.2), (7.1, 3.1), (9.6, 3.1), (11.2, 5.4), (10.2, 7.55), (8.2, 7.55), (7.1, 11.7), (4.5, 11.7), (2.3, 11.6)]], []),
       ("only", "I only need a wash and a locker", "Then don't stay. The verandah, the taps, the wash rooms and the 30 lockers in the hall are for people who sleep somewhere else. You don't give up your place on the street to use them.",
        [[(10.4, -1.3), (10.4, 3.2), (9.9, 4.7), (11.2, 6.3), (13.2, 7.4), (16.6, 6.75), (17.9, 10), (16.2, 13.0), (16.1, 14.4)]], [])]


def route(ps):
    return "".join('<path pathLength="1" d="M' + "L".join(f"{X(a)} {Yp(b)}" for a, b in p) + '"/>' + f'<circle cx="{X(p[-1][0])}" cy="{Yp(p[-1][1])}" r="13"/>' for p in ps)


L0 = [("Verandah", 9.4, 1.25), ("Papers and doctor", 2.6, 5.5), ("Desk and lockers", 12, 4.75), ("Carts", 21.4, 5.45), ("Women’s day room", 7.1, 9.6), ("Mothers", 2.6, 8.0), ("Two beds", 2.6, 13.1), ("Court", 12, 6.9), ("Eating hall", 17.98, 12.9), ("Blankets, washing", 21.4, 8.1), ("Two beds", 20.7, 10.4), ("Kitchen", 12, 14.35)]
L1 = [("Upper verandah", 12, 1.25), ("Family", 2.75, 5.3), ("Family", 2.75, 9.0), ("Family", 2.75, 12.8), ("Four women", 7.1, 8.05), ("Four women", 7.1, 11.8), ("Six who sleep by day", 11.9, 4.75), ("Four men", 16.9, 8.05), ("Four men", 16.9, 11.8), ("Four men", 22.1, 4.3), ("Four men", 22.1, 8.05), ("Four men", 22.1, 11.8)]


def plan(l, labels, alt):
    t = "".join(f'<text x="{X(x)}" y="{Yp(y)+6}" text-anchor="middle">{E(s)}</text>' for s, x, y in labels)
    r = "".join(f'<g class="rt" data-w="{k}"{"" if k == "rick" else " hidden"}>{route((g, f)[l])}</g>' for k, _, _, g, f in WHO)
    return f'<figure class="pl"><figcaption>{("Ground floor", "First floor")[l]}</figcaption><div><img src="media/rb-plan{l}.webp" alt="{E(alt)}" width="1760" height="1240"><svg viewBox="0 0 1760 1240" aria-hidden="true">{t}{r}</svg></div></figure>'


ANS = [("There’s no shelter near my work.", "It fits a plot 24 metres by 16, beside a market or a station. The name is on the front in letters you can read from the road, with a light on it.", "Reasons 1 and 3 in the 2011 survey"),
       ("There’s no place for a family.", "Three rooms with a door that locks from inside.", "Reason 2"),
       ("My things get stolen.", "A locked box under every bed, and 30 lockers in the hall. In 2024, auditors found none in 23 of the 49 shelters they visited.", "Reason 5; audit, 2026"),
       ("What about my cart?", "A gated bay for eight, under the building. People asked for parking and lockers in the same breath.", "Request 6"),
       ("I don’t feel safe.", "One desk that sees the street, the hall and the court. A separate door, stair and wing for women and families.", "Reason 4"),
       ("The toilets are bad.", "14 toilets and 10 baths for 50 people. The national standard for hostels asks for one toilet to every 8 men and every 6 women: about 8 here. The rest are for people who only come to wash.", "Reason 8; IS 1172"),
       ("The bedding is dirty.", "A washing room, and a roof in full sun to dry and air it.", "Reason 7"),
       ("The staff don’t respect me.", "No drawing can fix this one.", "Reason 9")]
NOW = [("A lock and a cupboard.", "Lockers were missing in 46 of every 100 shelters checked."), ("A name you can read from the road,", "a light on it, and a pin on the map. The audit found no drive to tell people where shelters are."), ("A ring in the wall to chain a cart to,", "with a lamp above it."), ("A white roof and a sheet of shade over every tin cabin.", "115 of Delhi’s 197 shelters are cabins."), ("A half wall or a curtain between beds.", ""), ("A door that locks, for one family room.", ""), ("One dark room for people who work at night.", "")]
LED = [("People found sleeping outside in three winters, and how many said no", "27,627 and 16,089", "Comptroller and Auditor General of India, Report 4 of 2026 (Delhi), para 2.5.5.1. Winters 2021-22 to 2023-24", "Current"),
       ("Share of beds used, lowest and highest", "10% to 48%", "Same report, table 2.5.1. Highest: winter 2022-23, tents included", "Current"),
       ("Shelters without lockers", "23 of 49 visited", "Same report, joint inspection, August and September 2024", "Current"),
       ("Beds counted in March 2024", "19,884 in 198 shelters", "Same report", "Older figure"),
       ("Beds counted now", "7,092 in 197 shelters", "Delhi’s winter plan for 2026-27, reported by Deccan Chronicle, November 2026; The Patriot, 10 December 2026", "Second-hand"),
       ("Space given to each person", "18 sq ft on average", "Centre for Policy Research, July 2020. 223 shelters, 18,478 places", "Older figure"),
       ("Least space each person should have", "50 sq ft", "Shelter for Urban Homeless guidelines, para 7.1, Ministry of Housing and Urban Affairs", "Current"),
       ("What people asked for, and why they stayed away", "10 and 10", "Delhi Homeless Shelter Plan, June 2011. 190 places visited at night", "Older figure"),
       ("People counted on the street in five nights", "154,369", "Shahri Adhikar Manch: Begharon Ke Saath, 10 September 2024", "Older figure"),
       ("Toilets for a hostel", "1 to 8 men, 1 to 6 women", "IS 1172:1993, table 11", "Current"),
       ("Hollow brick wall: cheaper and better at keeping heat out", "up to 30% cheaper", "Review in the Mehran University Research Journal, April 2022", "Older figure")]

CSS = """<style>
.rb .two{align-items:center}.rb .dt circle.no{fill:var(--sindoor)}.rb .dt circle.ya{fill:rgba(36,33,29,.2)}.rb .dt svg,.rb .sc svg{width:100%;height:auto}
.rb h2{text-wrap:balance}.rb p+p{margin-top:1em}.rb .big2{font:400 clamp(2.4rem,1.6rem + 3vw,4.4rem)/1 var(--s)}
.sp{display:grid;gap:26px}.sp svg{width:100%;height:auto;max-height:74vh}.sp output{display:block;font:400 clamp(1.5rem,1.2rem + 1.2vw,2.2rem)/1.25 var(--s)}.sp input{width:100%;accent-color:var(--sindoor);height:44px;margin:0;padding:0;border:0;background:none}.sp label{font-weight:500}
.wh{display:flex;flex-wrap:wrap;gap:10px;margin:30px 0 0}.wh button{font:500 1rem/1.2 var(--font);min-height:46px;padding:11px 18px;border-radius:99px;border:1px solid rgba(36,33,29,.4);background:none;color:inherit;cursor:pointer}.wh button[aria-pressed=true]{background:var(--ink);color:var(--paper);border-color:var(--ink)}
.say{font:400 clamp(1.4rem,1.15rem + 1.1vw,2rem)/1.32 var(--s);max-width:34em;min-height:4.2em;margin:26px 0 0}
.pls{display:grid;gap:30px;margin-top:18px}@media(min-width:1000px){.pls{grid-template-columns:1fr 1fr;gap:26px}}.pl{margin:0}.pl figcaption{font-weight:600;margin-bottom:10px}.pl div{position:relative}.pl img{width:100%;height:auto;display:block}.pl svg{position:absolute;inset:0;width:100%;height:100%}
.pl text{font:600 27px var(--font);fill:#2a1d14;paint-order:stroke;stroke:#efe4d2;stroke-width:7px;stroke-linejoin:round}.rt path{fill:none;stroke:#a92c22;stroke-width:12;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;animation:go 2.6s ease-in-out both}.rt[hidden]{display:none}.rt circle{fill:#a92c22;animation:pop .3s 2.4s both}@keyframes go{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes pop{from{opacity:0}}@media(prefers-reduced-motion:reduce){.rt path,.rt circle{animation:none}}
@media(max-width:700px){.pl text{font-size:36px;stroke-width:9px}.rt path{stroke-width:13}.rt circle{r:18px}}
.an{margin:36px 0 0;padding:0;list-style:none}.an li{border-top:1px solid var(--line);padding:22px 0;display:grid;gap:6px 48px}@media(min-width:860px){.an li{grid-template-columns:1fr 1.35fr}}.an b{font:italic 400 1.6rem/1.2 var(--s)}.an small{display:block;color:var(--ink-2);font-size:.95rem;margin-top:6px}
.full{margin:0}.full img{width:100%;height:auto;display:block}.full figcaption{padding:12px var(--e) 0;color:var(--ink-2);font-size:.95rem}
.sc{overflow-x:auto}.sx{position:relative;min-width:760px}.sx img{width:100%;height:auto;display:block}.rb .sc .sx svg{position:absolute;inset:0;width:100%;height:100%}.sx .ai,.sx .ho{fill:none;stroke:#2f7f78;stroke-width:9}.sx .ho{stroke:#c8741f}.sx text{font:600 34px var(--font);fill:var(--ink)}.scf{margin:0 0 34px}.rbv{display:block;width:min(100%,400px);height:auto;margin:0 auto;border-radius:6px}
.nw{margin:30px 0 0;padding:0;list-style:none;counter-reset:n}.nw li{counter-increment:n;display:grid;grid-template-columns:2.2em 1fr;padding:16px 0;border-top:1px solid var(--line);font-size:1.15rem}.nw li:before{content:counter(n);font:400 1.6rem/1.1 var(--s);color:var(--sindoor)}.nw span{color:var(--ink-2)}
.top.rbt>img{object-position:50% 62%}
</style>"""
JS = """<script>(function(){var b=document.querySelectorAll('.wh button'),s=document.querySelector('.say'),W=%s;b.forEach(function(x){x.onclick=function(){b.forEach(function(y){y.setAttribute('aria-pressed',y===x)});s.textContent=W[x.dataset.w];document.querySelectorAll('.rt').forEach(function(g){var on=g.dataset.w===x.dataset.w;if(on){g.hidden=false;g.removeAttribute('hidden');var c=g.cloneNode(true);g.parentNode.replaceChild(c,g)}else g.setAttribute('hidden','')})}});
var r=document.getElementById('sq'),o=document.getElementById('so'),A=332604;function d(){var f=+r.value,n=Math.round(A/f/10)*10,k=62,w=Math.max(3,Math.sqrt(f*1.16)),h=f/w;if(f<=18){w=3;h=6}
var R=document.getElementById('sr');R.setAttribute('width',w*k);R.setAttribute('height',h*k);R.setAttribute('x',330-w*k/2);R.setAttribute('y',470-h*k);var a=(w-3),t=document.getElementById('st');t.setAttribute('transform','translate('+(330-w*k/2)+' '+(470-h*k)+')');document.getElementById('sb').setAttribute('transform','translate('+(3.25*k)+' '+(.3*k)+')');document.getElementById('sb').style.opacity=a>1.6?1:0;document.getElementById('sh').setAttribute('transform','translate('+(3.3*k)+' '+((h-1.3)*k)+')');document.getElementById('sh').style.opacity=a>2.2?1:0;
o.textContent=f+' sq ft each: the same floors hold about '+n.toLocaleString('en-IN')+' people.'}r.oninput=d;d()})();</script>"""


def body():
    import json
    who = "".join(f'<button type="button" data-w="{k}" aria-pressed="{"true" if i == 0 else "false"}">{E(n)}</button>' for i, (k, n, *_) in enumerate(WHO))
    ans = "".join(f"<li><b>{a}</b><div>{b}<small>{c}</small></div></li>" for a, b, c in ANS)
    now = "".join(f"<li><div>{a} <span>{b}</span></div></li>" for a, b in NOW)
    led = "".join(f"<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>" for a, b, c, d in LED)
    return CSS + f"""<div class="rb"><header class="top rbt"><img src="media/rb-street.webp" alt="A two-storey brick building on a street at dusk, lit from inside, with a long verandah where people sit" width="1800" height="1125" fetchpriority="high"><div><p class="k">8 min read. A design study</p><h1>Why would anyone choose the pavement?</h1><p>Delhi has beds for people with nowhere to sleep. In three years, even the busiest night filled only 48 of every 100. So we stopped asking how many beds, asked what is wrong with the bed, and drew a different building.</p></div></header>
<section class="pad"><div class="w1 two"><div class="dt">{dots()}<p class="key">One dot is 100 people found sleeping outside. Red means they said no.</p></div><div><h2>58 of every 100 said no</h2><p style="margin-top:20px">In three winters, teams went out at night and found 27,627 people asleep in the open. They offered each one a place indoors. 16,089 refused.</p><p>India’s national auditor looked into why. Its team visited 49 shelters. 13 had dirty toilets and two had none. 23 had no lockers. Nobody had mapped where people sleep before deciding where shelters go.</p><p>It isn’t that people like the cold. They weighed it up, and the pavement won.</p><p class="src">Comptroller and Auditor General of India, Report 4 of 2026, tabled in December 2026.</p></div></div></section>
<section class="sand"><div class="w1 two"><div class="sp"><svg viewBox="0 0 660 480" role="img" aria-label="A person lying on a mattress three feet by six, inside a square that grows with the slider"><rect id="sr" fill="#fffdf8" stroke="#24211d" stroke-width="2.5"/><g id="st"><rect x="6" y="6" width="174" height="360" rx="8" fill="#d8cbb4"/><rect x="42" y="16" width="102" height="54" rx="12" fill="#fffdf8"/><g fill="#3a3028"><circle cx="93" cy="52" r="24"/><path d="M58 92q35-24 70 0l10 92q-4 12-12 4l-8-62 2 226q-8 12-20 0l-7-128-7 128q-12 12-20 0l2-226-8 62q-8 8-12-4z"/></g><path d="M12 196h162v164q-81 14-162 0z" fill="#a92c22"/><g id="sb" fill="#6d5640"><path d="M0 24q0-16 16-16h52q16 0 16 16v64H0z"/><path d="M24 8q18-26 36 0" fill="none" stroke="#6d5640" stroke-width="6"/></g><g id="sh" fill="#24211d"><path d="M0 40q2-34 16-34t14 34q0 16-15 16T0 40zM38 40q2-34 16-34t14 34q0 16-15 16t-15-16z"/></g></g></svg><div><label for="sq">Give each person more room</label><input id="sq" type="range" min="18" max="60" step="1" value="18"></div><output id="so" for="sq" aria-live="polite"></output></div>
<div><h2>A bed, or the size of a bed?</h2><p style="margin-top:20px">When Delhi said it had about 18,500 places, it was giving each person 18 square feet. That is six feet by three. It’s a mattress, with no room for the bag you own or the shoes you took off.</p><p>The rule is 50 square feet each. Delhi now counts its shelters by that rule. In March 2024 it listed 19,884 places in 198 shelters. This winter it lists 7,092 in 197.</p><p>The buildings hardly changed. The space promised to a person did.</p><p class="src">Drawn to scale. Floor area from the Centre for Policy Research, 2020: 18,478 places at 18 sq ft. The counts are from the 2026 audit and Delhi’s winter plan for 2026-27.</p></div></div></section>
<section class="pad"><div class="w1 two"><div><h2>Start with the person, not the bed</h2></div><div><p>This began as a college seminar on homelessness in Delhi, called <i>Sadda Haq</i>, “our right”. Anshul, Vedant, Soumya and Rachita interviewed people who sleep outside, then studied the shelters built for them. Three things from it set our rules.</p><ul class="takes" style="margin-top:22px"><li>Ask what a person can do there, not only what they are given.</li><li>Look for the gap between what the plan counts and what people say they need.</li><li>Don’t call what exists wrong. Many people sleep safely in Delhi’s shelters tonight. It isn’t enough yet.</li></ul></div></div></section>
<section class="sand"><div class="w1 two"><div><h2>Watch it in a minute and a half</h2><p style="margin-top:20px">The problem, what we learned, and a walk through the building. The voice is Hindi, made by a computer. The words on screen are English.</p></div><div><video class="rbv" src="media/rb-film.mp4" poster="media/rb-film.webp" width="720" height="1280" controls playsinline preload="none" aria-label="Film: Rain Basera, a night shelter drawn again. 1 minute 34 seconds"></video></div></div></section>
<figure class="full"><img src="media/rb-inside.webp" alt="The same building with its roof lifted off: rooms of four beds with half walls, family rooms, and a court with a tree in the middle" width="1800" height="1200" loading="lazy"><figcaption>Our design with the roof off. A computer model. 50 people, two floors, one court.</figcaption></figure>
<section class="pad"><div class="w1"><h2>Who are you tonight?</h2><p class="dek">Choose one. The line shows your way from the street to your place.</p><div class="wh" role="group" aria-label="Choose a person">{who}</div><p class="say" aria-live="polite">{E(WHO[0][2])}</p><div class="pls">{plan(0, L0, "Ground floor seen from above: a street verandah, a hall with lockers, a court with a tree, an eating hall, a kitchen, wash rooms at the back and a bay for carts")}{plan(1, L1, "First floor seen from above: two wings of small rooms on either side of the court, joined by an upper verandah")}</div></div></section>
<section class="sand"><div class="w1"><h2>What people said, and what we drew</h2><p class="dek">In 2011 a survey went to 190 places in Delhi, between eight at night and four in the morning, and asked why people stayed away. These are their reasons and requests, put in plain words by us.</p><ul class="an">{ans}</ul></div></section>
<section class="pad"><div class="w1"><figure class="scf"><div class="sc">{section()}</div><figcaption class="key">A slice through the building, to scale. Everything cut is solid black.</figcaption></figure><div style="max-width:44em"><h2>A shelter must work in May too</h2><p style="margin-top:20px">Cold makes the news. But 115 of Delhi’s 197 shelters are cabins, many made of tin. A man living in a shelter told researchers that the fans blow warm air.</p><p>So this one is brick, laid with a gap inside the wall. The gap slows the heat and saves bricks. The verandah keeps sun off the rooms. The court lets hot air out. On the worst nights, there is the roof.</p><p class="src">Heat study: Housing and Land Rights Network, May and June 2023, 102 people.</p></div></div></section>
<section class="sand"><div class="w1 two"><div><h2>Seven things that don’t need a new building</h2><p class="dek">Any shelter could start on these this month.</p></div><div><ol class="nw" style="margin-top:0">{now}</ol></div></div></section>
<section class="pad"><div class="w1 two"><div><h2>What we don’t know yet</h2></div><div><p><b>What it costs.</b> We haven’t priced it. It has about 7,200 square feet of floor for 50 people. That is nearly three times the least the rule allows, because we counted the verandahs, stairs, kitchen and carts too.</p><p><b>Whether it stands and is safe in a fire.</b> There are two stairs, joined by the upper verandah, so there are always two ways out. An engineer and a fire officer still have to check it.</p><p><b>Whether people would choose it.</b> We drew this from what others wrote down. Before a brick is laid, someone should walk the plan with ten people who sleep outside.</p><p><b>How it’s run.</b> A good building with a rude person at the desk is an empty building.</p><p class="bs"><a class="b" href="index.html#lead">Tell us what we missed</a><a class="b o" href="media/rain-basera-plans.dxf" download>Take the CAD drawing</a></p></div></div></section>
<section class="sand"><div class="w1"><h2>Where each number came from</h2><p class="dek">{len(LED)} facts. “Older figure” means it is more than about two years old, or there is a newer one.</p><table class="led"><thead><tr><th>Claim</th><th>Number</th><th>Source and date</th><th>How it stands</th></tr></thead><tbody>{led}</tbody></table><p style="margin-top:28px">Begun as the seminar <i>Sadda Haq: Homelessness and the Right to Shelter</i>, by Anshul, Vedant, Soumya and Rachita. The building is ours, drawn in January 2027. The street, the people and the light in the pictures are a computer model.</p></div></section></div>
{JS % json.dumps({k: t for k, _, t, *_ in WHO}, ensure_ascii=False)}"""


def page():
    import lab_pages
    t = lab_pages.shell("Why would anyone choose the pavement? A night shelter, redesigned · The Other Details", "Delhi’s night shelters never filled more than 48 of every 100 beds in three years. We asked why, and drew a rain basera that starts with the person: a room for a family, a locker, a place for the cart.", "rain-basera", body())
    return t if LISTED else t.replace("</title>", '</title><meta name="robots" content="noindex">', 1)   # open to anyone with the address, listed nowhere, until ZI says yes
