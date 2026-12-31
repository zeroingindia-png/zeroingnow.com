"""Pictures made of numbers, and the six things, for The Other Details. Each picture is drawn at true proportion from the figure in its caption."""
import json, os, random, re
from html import escape as E

HERE = os.path.dirname(os.path.abspath(__file__))
cap = lambda t: f'<p class="mg-key">{t}</p>'
svg = lambda w, h, body, label: f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{E(label)}">{body}</svg>'


def roads():
    n, two, cols, s = 485, round(485 * .46), 27, 22                      # one dot is one person, one day
    order = list(range(n)); random.Random(4).shuffle(order); red = set(order[:two])
    b = "".join(f'<circle cx="{i % cols * s + 9}" cy="{i // cols * s + 9}" r="7" class="{"r" if i in red else "q"}"/>' for i in range(n))
    return svg(cols * s, 18 * s, b, "485 dots, 223 of them red") + cap("One dot is one person. Red: riding a two-wheeler, 46 in 100.")


def medicine():
    H = 340; a = H; c = H * 18.70 / 229
    return svg(520, 410, f'<rect x="60" y="20" width="150" height="{a}" rx="8" class="r"/><rect x="290" y="{20 + H - c:.1f}" width="150" height="{c:.1f}" rx="6" class="t"/><text x="135" y="66" text-anchor="middle" class="big" style="fill:#fff">₹229</text><text x="365" y="{H - c + 6:.1f}" text-anchor="middle" class="big">₹18.70</text><text x="135" y="392" text-anchor="middle" class="sm">A brand</text><text x="365" y="392" text-anchor="middle" class="sm">Jan Aushadhi</text>', "Two bars, 229 rupees and 18.70 rupees, drawn to true size")


def petrol():
    b = "".join(f'<rect x="{i % 10 * 40}" y="{i // 10 * 34}" width="35" height="29" rx="5" class="{"t" if i >= 80 else "q"}"/>' for i in range(100))
    return svg(400, 340, b, "One hundred blocks, twenty of them green") + cap("Each block is one litre in a hundred. Green came from a field.")


def gold():
    L = lambda y2, c, t, ty: f'<path d="M70 200L400 {y2}" fill="none" stroke="{c}" stroke-width="7" stroke-linecap="round"/><circle cx="400" cy="{y2}" r="9" fill="{c}"/><text x="418" y="{ty}" class="big">{t}</text>'
    return svg(548, 330, '<line x1="70" y1="200" x2="400" y2="200" stroke="rgba(36,33,29,.25)" stroke-dasharray="2 7"/>' + L(200 - 30 * 5, "#a92c22", "+30%", 50 + 4) + L(200 + 11 * 5, "#c08a2b", "−11%", 255 + 14) + '<text x="418" y="78" class="sm">rupees paid</text><text x="418" y="293" class="sm">grams bought</text><circle cx="70" cy="200" r="9" fill="#24211d"/><text x="70" y="232" text-anchor="middle" class="sm">2024</text><text x="400" y="322" text-anchor="middle" class="sm">2025</text>', "From 2024 to 2025 rupees paid rose 30 percent and grams bought fell 11 percent")


def water():
    k = 1.72; f = lambda x, v, c, n: f'<rect x="{x}" y="{310 - v * k:.0f}" width="120" height="{v * k:.0f}" rx="6" class="{c}"/><text x="{x + 60}" y="{310 - v * k - 12:.0f}" text-anchor="middle" class="big">{v}</text><text x="{x + 60}" y="336" text-anchor="middle" class="sm">{n}</text>'
    return svg(500, 350, f(70, 61, "t", "India") + f(270, 152, "r", "Punjab") + f'<line x1="20" x2="480" y1="{310 - 100 * k:.0f}" y2="{310 - 100 * k:.0f}" stroke="#24211d" stroke-width="2" stroke-dasharray="7 6"/><text x="20" y="{310 - 100 * k - 8:.0f}" class="sm">100 is the safe limit</text>', "India pumps 61 and Punjab 152 for every 100 litres that can safely be pumped")


def cloud():
    b = "".join(f'<circle cx="{190 + i % 15 * 21}" cy="{34 + i // 15 * 27}" r="7" class="t"/>' for i in range(150))
    return svg(510, 300, '<rect x="10" y="24" width="120" height="260" rx="6" fill="#24211d"/>' + "".join(f'<rect x="26" y="{44 + j * 29}" width="88" height="14" rx="3" fill="#f3c9a8" opacity="{.35 + (j % 3) * .25}"/>' for j in range(8)) + b + '<text x="152" y="160" class="big">=</text>', "One data centre uses the water of 15,000 people a day") + cap("One large data centre, one day. One dot is 100 people, one day.")


def was():
    p = [(0, 1999), (6, 1999), (6, 1399), (13, 1399), (13, 1799), (24, 1799), (24, 1999), (30, 1999), (30, 1199), (36, 1199)]
    X = lambda d: 4 + d * 14; Y = lambda v: 330 - (v - 1000) * .27
    d = "M" + "L".join(f"{X(a)} {Y(v):.0f}" for a, v in p)
    return svg(520, 400, f'<rect x="{X(0)}" y="44" width="{X(30) - X(0)}" height="296" fill="rgba(47,127,120,.09)"/><path d="{d}" fill="none" stroke="#24211d" stroke-width="5" stroke-linejoin="round"/><line x1="{X(0)}" x2="{X(36)}" y1="{Y(1399):.0f}" y2="{Y(1399):.0f}" stroke="#2f7f78" stroke-width="2.5" stroke-dasharray="7 6"/><text x="{X(6) + 6}" y="{Y(1399) + 26:.0f}" class="lb" style="font-weight:600;fill:#2f7f78">₹1,399, the real "was"</text><text x="{X(30)}" y="{Y(1999) - 14:.0f}" text-anchor="end" class="lb">₹1,999, just before</text><text x="{X(30) + 8}" y="{Y(1199) + 28:.0f}" class="lb" style="font-weight:600;fill:#a92c22">₹1,199</text><text x="{X(0)}" y="372" class="lb">30 days before the sale</text><text x="{X(30)}" y="372" class="lb">The sale</text>', "A price moves between 1,999 and 1,399 for 30 days, then a sale at 1,199. The honest saving is 200 rupees, not 800") + '<p style="font-size:1.12rem;margin-top:16px;line-height:1.55">The old tag would say <b>₹800 off</b>. The honest one says <b>₹200 off</b>.</p>'


def shawl():
    rows = [(45, "2024-25, a day", "t"), (170, "2026-27, a day", "t"), (500, "What it wants to reach", "")]; b = ""; y = 26
    for n, t, c in rows:
        b += f'<text x="0" y="{y}" class="lb"><tspan font-weight="600">{n}</tspan>  {t}</text>'; y += 16
        for i in range(n): b += f'<circle cx="{i % 36 * 14 + 7}" cy="{y + i // 36 * 14 + 7}" r="5" ' + (f'class="{c}"/>' if c else 'fill="none" stroke="#2f7f78" stroke-width="1.3" opacity=".6"/>')
        y += ((n - 1) // 36 + 1) * 14 + 42
    return svg(504, y - 20, b, "45 tests a day two years ago, 170 now, 500 wanted") + '<p class="mg-note" style="margin-top:14px">One dot is one piece tested in a day at the Srinagar centre.</p>'


def salt():
    X = lambda i: 34 + i * 58 + (24 if i > 4 else 0)
    b = "".join(f'<circle cx="{X(i)}" cy="36" r="24" fill="{"#2f7f78" if i < 5 else "#a92c22"}"/>' for i in range(8))
    return svg(500, 118, b + f'<text x="10" y="98" class="lb" style="font-weight:600;fill:#2f7f78">Stay under 5</text><text x="{X(5) - 24}" y="98" class="lb" style="font-weight:600;fill:#a92c22">3 on top</text>', "Eight dots, five green and three red. One dot is one gram of salt") + cap("One dot is one gram of salt. One adult in India, one day, on average.")


def heat():
    rows = [("Copper", 401, "#b4622d"), ("Aluminium", 236, "#8d9298"), ("Brass", 111, "#c08a2b"), ("Iron", 83.5, "#4a4744"), ("Cast iron", 52, "#24211d"), ("Stainless steel", 14.4, "#9aa3a8")]; b = ""; y = 8
    for n, v, c in rows:
        b += f'<text x="0" y="{y + 16}" class="lb"><tspan font-weight="600">{n}</tspan></text><rect x="0" y="{y + 26}" width="{v * 1.12:.1f}" height="26" rx="5" fill="{c}"/><text x="{v * 1.12 + 10:.0f}" y="{y + 46}" class="lb">{v:g}</text>'; y += 72
    return svg(520, y - 6, b, "Six bars drawn to true length. Copper 401, aluminium 236, brass 111, iron 83.5, cast iron 52, stainless steel 14.4") + cap("How quickly each metal passes heat along. Longer is quicker. In watts per metre per degree, for the plain metal.")


def day():
    b = ""; y = 0
    for n, t, c in ((59, "Women and girls: 236 minutes", "#a92c22"), (6, "Men and boys: 24 minutes", "#2f7f78")):
        b += f'<text x="0" y="{y + 20}" class="lb" style="font-weight:600;fill:{c}">{t}</text>'
        for i in range(n): b += f'<circle cx="{i % 15 * 34 + 15}" cy="{y + 52 + i // 15 * 34}" r="13" fill="{c}"/>'
        y += 40 + ((n - 1) // 15 + 1) * 34 + 34
    return svg(520, y - 22, b, "59 red dots for women, 6 green dots for men") + cap("One dot is four minutes of housework, on an average day.")


def a4():
    W, H = 316, 297 * 316 / 210; w, h = W / 4, H / 4                                    # A0 is one square metre: 16 sheets of A4, drawn to true proportion
    b = "".join(f'<rect x="{2 + i % 4 * w:.1f}" y="{2 + i // 4 * h:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{"#a92c22" if i == 5 else "#fffdf8"}" stroke="#24211d" stroke-opacity=".45" stroke-width="1.4"/>' for i in range(16))
    return svg(520, H + 4, b + f'<text x="{2 + w * 1.5:.1f}" y="{2 + h * 1.5 + 12:.1f}" text-anchor="middle" class="big" style="fill:#fff;font-size:26px">5 g</text><text x="334" y="40" class="lb" style="font-weight:600">One square metre</text><text x="334" y="68" class="lb">80 grams</text><text x="334" y="{h * 1.5 - 4:.0f}" class="lb" style="font-weight:600;fill:#a92c22">One A4 sheet</text><text x="334" y="{h * 1.5 + 24:.0f}" class="lb">a sixteenth of it</text>', "One square metre of paper cut into sixteen A4 sheets. One sheet is red and weighs 5 grams") + cap("80 GSM means 80 grams in a square metre. So one sheet of A4 weighs 5 grams.")


def paper():
    b = ""; y = 0
    for n, t, c in ((16, "India: about 16 kilos each", "#a92c22"), (57, "The world: about 57 kilos each", "#2f7f78")):
        b += f'<text x="0" y="{y + 20}" class="lb" style="font-weight:600;fill:{c}">{t}</text>'
        for i in range(n): b += f'<rect x="{i % 19 * 27 + 2}" y="{y + 40 + i // 19 * 34}" width="20" height="28" rx="1.5" fill="{c}"/>'
        y += 40 + ((n - 1) // 19 + 1) * 34 + 34
    return svg(520, y - 22, b, "16 red sheets for India, 57 green sheets for the world") + cap("One sheet is one kilo of paper, for one person, for one year. All paper: boxes, newspapers, tissue and exercise books.")


def cake():
    b = "".join(f'<circle cx="{i % 40 * 13 + 6.5}" cy="{i // 40 * 13 + 6.5}" r="{5.4 if i < 13 else 4}" fill="{"#24409a" if i < 13 else "#8fae7c"}" opacity="{1 if i < 13 else .55}"/>' for i in range(1000))
    return svg(520, 325, b, "A thousand dots, 13 of them blue") + cap("One dot is one kilo of green plant. The blue ones are the dye it became: 1,500 kilos gave about 20 kilos, so 13 in every 1,000.")


def cans():
    can = lambda x, y, on: f'<g transform="translate({x} {y})"><path d="M2 7v27q0 4 13 4t13-4V7z" fill="{"#a92c22" if on else "#2f7f78"}"/><ellipse cx="15" cy="7" rx="13" ry="4.4" fill="{"#d98a80" if on else "#8fc0b6"}"/><path d="M3 9q12 20 24 0" fill="none" stroke="#24211d" stroke-opacity=".55" stroke-width="1.3"/></g>'
    return svg(520, 184, "".join(can(i % 13 * 40, i // 13 * 46, i < 46) for i in range(51)), "51 cans of paint. 46 are red, 5 are green") + cap("Each can is a real one that was tested. Red ones had more lead than India allows.")


V = {f.__name__: f for f in (a4, paper, cake, cans, heat, day, salt, roads, medicine, petrol, gold, water, cloud, was, shawl)}
PICK = {
    "issue-2": [("Smartivity", "Build a telescope, 8x"), ("Upside Down Labs", "Muscle BioAmp BisCute"), ("Millet Amma", "Five millet flours"), ("Torchit", "Telescopic white cane"), ("Daily Dump", "Metal hand rake"), ("Royal Chess Mall", "Travel chess")],
    "issue-3": [("Rare Planet", "Qutub Minar postcard"), ("Yali Dream Creations", "Rakshak: Crackdown"), ("Phool", "KVT Sandalwood"), ("Magic Needles", "Beginner's knitting kit"), ("Farm Didi", "Avakaya"), ("Magic Needles", "Metallic yarn, light gold")],
    "issue-4": [("Himalayan Haat", "Himalayan rosemary"), ("Two Brothers Organic Farms", "Sugarcane Jaggery"), ("Anveshan", "Desi cow ghee"), ("Anveshan", "Cold-pressed black sesame"), ("Pure & Sure", "Organic toor dal"), ("Conscious Food", "Sprouted ragi flour")],
    "issue-7": [("Bluecat Paper", "Elephant Print Banana Paper Notebook"), ("Kumbhi Kagaz", "Water Hyacinth Field Journal"), ("Purkal Stree Shakti", "Aam Jam Handmade Journal"), ("Dastkari Haat Samiti", "Patachitra Papier-Mache Birds"), ("Oorjaa", "Dusk Table Lamp"), ("Anand Prakash", "Kantha Journals")],
    "issue-8": [("21 Fools", "HOLD Naturally Dyed Indigo Card Keeper"), ("Khamir", "Indigo Batik Kaftan"), ("Malkha", "Indigo cotton fabric"), ("Okhai", "Sindhu Cotton Ajrakh"), ("Livbio", "Naturally dyed T-shirt, yellow"), ("Moralfibre", "Handblock Printed Indigo Top")],
    "issue-6": [("Ellementry", "Marble Chakla Belan"), ("MittiCool", "Clay Cooker, 3"), ("Cumin Co", "Enamel cast iron roti tawa"), ("Ellementry", "Erebus Marble Mortar"), ("Studio Coppre", "Beaten Steel Salad Servers"), ("Himalayan Haat", "Himalayan Tejpatta")],
    "issue-5": [("Trawoc", "Stealth 40 L"), ("Tripole", "Soft flask, 500"), ("Runway Nagaland", "Naga Traditional Men's Stole"), ("The Burlap People", "Shaak Shobji"), ("The Postbox", "Auray phone sling"), ("Tripole", "Packing organisers")]}
rupee = lambda n: "₹" + re.sub(r"(?<=\d)(?=(\d\d)*\d{3}$)", ",", str(int(n))) if n >= 1000 else f"₹{int(n)}"


def find(slug, P, thing_id):
    cat = json.load(open(os.path.join(HERE, "public/boot/catalog.json"), encoding="utf-8"))["items"]; brands = {b["name"]: b for b in json.load(open(os.path.join(HERE, "public/boot/brands/brands.json"), encoding="utf-8"))["brands"]}; out = []
    for brand, name in PICK.get(slug, []):
        i = next((x for x in cat if x["brand"] == brand and x["name"].startswith(name) and not x.get("gone")), None)
        if not i: print("magazine: not on the shelf now:", brand, name); continue
        pl = (brands.get(brand, {}).get("place") or "").split(", ")[-1]; img = i["image"] + (("&" if "?" in i["image"] else "?") + "width=600" if "/cdn/shop/" in i["image"] and "width=" not in i["image"] else "")
        out.append(f'<li><a href="{P}app/#/t/{thing_id(i["url"])}"><img src="{E(img)}" alt="{E(i["name"])}" loading="lazy" decoding="async" width="600" height="600"><b>{E(i["name"])}</b><span>{E(brand)}{", " + E(pl) if pl else ""}</span><em>{"from " if i.get("from") else ""}{rupee(i["price"])}</em></a></li>')
    return '<ul class="mg-find">' + "".join(out) + "</ul>"


def fill(h, slug, P, thing_id):
    h = re.sub(r"\{V:(\w+)\}", lambda m: "<div>" + V[m[1]]() + "</div>", h)
    return re.sub(r"\{FIND[^}]*\}", lambda m: find(slug, P, thing_id), h)
