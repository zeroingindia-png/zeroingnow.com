"""The next five issues, for /next and the front page. Only what we have opened and read ourselves. Checked 30 December 2026.
Paper: Kumar, Saakshy, Chauhan and Mishra, Kumarappa National Handmade Paper Institute, IJFMR 8(5), 2026. PARI, 21 April 2024. Colour: Open magazine, December 2017 (KJM, Kongarappattu); a study of indigo growing on ResearchGate, 2025.
Wool: Down To Earth, 18 August 2021; Mongabay India, August 2023 (80 in 100 thrown away is the Centre for Pastoralism's estimate, not a count: never lead with it). RBI currency FAQ, April 2025. Water: Press Information Bureau, 18 December 2025, assessment for 2025."""
from html import escape as E
S = lambda w, h, b, l: f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{E(l)}">{b}</svg>'
A = lambda u, t: f'<a href="{u}" rel="noopener">{t}</a>'
def sheets():      # 200 sheets, one of them handmade
    return S(520, 268, "".join(f'<rect x="{i % 20 * 26 + 2}" y="{i // 20 * 26 + 4}" width="17" height="22" rx="1.5" ' + ('fill="#a92c22"/>' if i == 113 else 'fill="none" stroke="#1b1511" stroke-opacity=".42" stroke-width="1.3"/>') for i in range(200)), "200 small sheets of paper. One is red")
def indigo():      # one dot is one kilo
    b = ""; y = 0
    for n, t in ((13, "13 kg, at one unit near Tindivanam"),):
        b += f'<text x="0" y="{y + 22}" style="font-weight:600">{t}</text>' + "".join(f'<circle cx="{i % 50 * 10.2 + 6:.1f}" cy="{y + 44 + i // 50 * 10.2:.1f}" r="{4.6 if i < n else 3.4}" fill="{"#7fa6ff" if i < n else "#8fae7c"}" opacity="{1 if i < n else .5}"/>' for i in range(1000)); y += 280
    return S(520, y - 24, b, "A field of 1,000 dots. 13 are blue")
def balls():       # twenty balls of wool, one is five in 100
    def ball(x, y, on): c = "#a92c22" if on else "#8a5a30"; return f'<g transform="translate({x} {y})"><circle r="40" fill="{c}"/><path d="M-34 -14Q0 10 34 -18M-39 4Q0 30 38 -2M-30 24Q4 40 34 16M-14 -37Q-22 0 6 39M10 -38Q-2 0 26 29" fill="none" stroke="#fff6ea" stroke-opacity=".5" stroke-width="2"/></g>'
    return S(520, 408, "".join(ball(48 + i % 5 * 106, 48 + i // 5 * 104, i > 16) for i in range(20)), "Twenty balls of wool. Seventeen are brown, three are red")
def blocks():      # the 2025 count, 100 squares
    c = ["#ff7d63"] * 11 + ["#f0b35b"] * 3 + ["#f3dfa6"] * 11 + ["#9fd8cf"] * 73 + ["#8b9aa0"] * 2
    k = [("#ff7d63", "11 take out more than comes back"), ("#f0b35b", "3 take 90 to 100 of every 100 litres"), ("#f3dfa6", "11 take 70 to 90"), ("#9fd8cf", "73 take less than 70"), ("#8b9aa0", "2 have salty water")]
    return S(520, 380, "".join(f'<rect x="{i % 20 * 26}" y="{i // 20 * 26}" width="22" height="22" rx="3" fill="{v}"/>' for i, v in enumerate(c)) + "".join(f'<rect x="0" y="{156 + j * 44 - 4}" width="26" height="26" rx="4" fill="{v}"/><text x="42" y="{156 + j * 44 + 16}">{t}</text>' for j, (v, t) in enumerate(k)), "100 squares: 11 red, 3 orange, 11 yellow, 73 green, 2 grey")
def roofs():       # two rooms, one degree is one bar
    b = ""
    for k, (x, t, c, n) in enumerate(((0, "Grey roof", "#8d8478", 0), (272, "White roof", "#fffaf0", 2.1))):
        b += f'<path d="M{x + 10} 70h228v150H{x + 10}z" fill="none" stroke="#2a1609" stroke-width="3"/><rect x="{x}" y="50" width="248" height="22" fill="{c}" stroke="#2a1609" stroke-width="2.4"/><text x="{x + 24}" y="118" style="font-weight:600">{t}</text><text x="{x + 24}" y="190" class="big">{"2.1° cooler" if n else "Warm"}</text>'
    return S(520, 236, b, "Two rooms. The one with a white roof is 2.1 degrees cooler")
PLAN = [
    dict(slug="issue-6", id="kitchen", date="2027-01-15", name="What is it cooked in?", title="What is it cooked in?", photo="img/stove-cover.webp", cover="img/stove-cover.webp", wide="img/stove-cover-wide.webp", at="50% 40%", c="#2a221b", alt="A man in a blue checked lungi stands frying at a stove built of loose bricks, against a bright blue wall in Varanasi",
         line="His stove is a few loose bricks. If the fire sits too low, he adds one. Most of us can’t do that to a kitchen we paid for.",
         pages=[("The Thing", "One flame, six metals"), ("The Hands", "The biryani kitchens still call him"), ("The Room", "Who was your counter built for?"), ("The Number", "236 minutes, and 24"), ("To Keep", "What goes in which pot"), ("From You", "The oldest thing in your kitchen")]),
    dict(slug="issue-7", id="paper", date="2027-01-29", name="What is it written on?", title="What is it written on?", photo="img/sign-cover.webp", cover="img/sign-cover.webp", wide="img/sign-cover-wide.webp", at="50% 40%", c="#1f3566", b="#f1e8d8", i="#1b1511", fig=sheets, alt="A red cart piled with cucumbers and cut watermelon in front of a white wall by the Ganga, with big blue and black letters painted on it by hand",
         line="A wall, a note, a newspaper, a school desk. Why one of them turns yellow, and who still writes on a wall with a brush.",
         src="One sheet is one in 200. The scientists at the handmade paper institute in Sanganer say its share is under half a percent. " + A("https://www.ijfmr.com/papers/2026/5/88664.pdf", "Kumar and others, 2026, using a 2013 count"),
         pages=[("The Thing", "Why the newspaper turns yellow"), ("The Hands", "Five minutes for one letter"), ("The Room", "Who was this bench made for?"), ("The Number", "16 kilos, and 57"), ("To Keep", "The papers your family can’t lose"), ("From You", "The best painted sign near you")]),
    dict(slug="issue-8", id="colour", date="2027-02-12", name="Where does the colour go?", title="Where does the colour go?", photo="img/colour-cover.webp", cover="img/colour-cover.webp", wide="img/colour-cover-wide.webp", at="50% 40%", c="#8f1f22", b="#16204a", i="#eef0ff", fig=indigo, alt="A woman in a yellow printed sari stands at the bright red wall of a small shrine in a lane in Varanasi",
         line="On to your hand, down the drain, into the room. And, on 23 March, into somebody’s eye.",
         src="One dot is one kilo of cut plant. Blue is the indigo cake it became. " + A("https://openthemagazine.com/new-year-2018-double-issue/the-dyeing-art-of-india", "Open, 2017: 1,500 kg gave about 20") + ". A laboratory in Vienna got 1 to 5 kilos from 1,000 with its main method. " + A("https://pmc.ncbi.nlm.nih.gov/articles/PMC11013892/", "Hartl and others, 2024") + ".",
         pages=[("The Thing", "Why blue comes off on your hand"), ("The Hands", "The village that moved for its water"), ("The Room", "How much light does your wall give back?"), ("The Number", "46 cans out of 51"), ("To Keep", "Holi, old paint, a new kurta"), ("From You", "The oldest colour in your cupboard")]),
    dict(slug="issue-9", id="wool", date="2027-02-26", name="Wool", title="Wool", photo="img/next-wool.webp", c="#7a4a24", b="#e6c49a", i="#2a1b10", alt="The middle of an old woollen shawl, orange and red, with a green star", fig=balls,
         line="Out of every 100 kilos of wool from our own sheep, 85 are the thick kind that goes into carpets. So whose wool is in your sweater?",
         src="One ball is five in 100. Brown is carpet wool, red is everything else. " + A("https://www.downtoearth.org.in/economy/shear-desperation-how-can-india-s-wool-sector-be-revived-78546", "Down To Earth, 2021") + ". Thick isn’t bad: a carpet needs it.",
         who="Herders in Gujarat told " + A("https://india.mongabay.com/2023/08/gujarats-indigenous-patanwadi-wool-and-sheep-on-a-steady-fall/", "Mongabay") + " in 2023 that they pay ₹13 to ₹15 to shear each sheep, and often nobody buys the wool. We’d like to follow one fleece, from the sheep to a scarf.",
         home="Read the label inside your sweater. How much of it is wool? Does it say from where?",
         open="How much wool is thrown away. One organisation that works with herders says 80 in every 100 kilos. Nobody has shown us a count yet."),
    dict(slug="issue-10", id="water", date="2027-03-12", name="Water", title="Water", photo="img/next-water.webp", c="#0f4f52", b="#0d3f43", i="#ecf7f3", alt="A man with a bucket and rope beside an open cover in the stone, by the Ganga in Varanasi", fig=blocks,
         line="In 11 of every 100 blocks, more water is pumped out than the rain puts back. What was a well, before it was a hole with a motor?",
         src="One square is one in 100 of the 6,762 blocks counted for 2025 by the Central Ground Water Board and the states. " + A("https://pib.gov.in/PressReleasePage.aspx?PRID=2206073", "Press Information Bureau, December 2025"),
         who="Whoever looks after a well that a lane still drinks from. Or a stepwell that somebody has cleaned.",
         home="Ask the oldest person near you where the well was. Is it still open, is it dry, or is there a shop on it now?",
         open="Why a block that the report calls safe can still have dry taps in May. The count is for the whole year, and it covers a whole block."),
    dict(slug="issue-11", id="cool", date="2027-03-26", name="Keeping cool", title="Keeping cool", photo="img/next-cool.webp", c="#8a4a22", b="#f3dcc4", i="#2a1609", alt="Clay pots and planters stacked at a stall in Vadodara", fig=roofs,
         line="A clay pot, a wet curtain of khus, a white roof. What did we do before the machine on the wall, and how much of it works?",
         src="Two classrooms in a Hyderabad school, March to May 2014. The one under a white roof was 2.1 degrees cooler on average, and 4.3 at the hottest. " + A("https://doi.org/10.1016/j.enbuild.2015.06.043", "Garg and others, Energy and Buildings"),
         who="A potter who makes matkas for the summer, and somebody who has painted their own roof white. We’d like to stand on it.",
         home="Fill a clay pot and a steel one with the same water. Put both in the shade. Taste them after four hours.",
         open="Whether a white roof stays white. Dust and rain dull it, and somebody has to climb up and paint again."),
]
