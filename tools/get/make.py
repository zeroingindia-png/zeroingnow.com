"""Makes /android and /ios: one short link for each kind of phone. Run: python3 tools/get/make.py"""
import hashlib
import io
import pathlib

import segno

ROOT = pathlib.Path(__file__).resolve().parents[2] / "public"
LOGO = (ROOT / "zeroing-logo.svg").read_text()
LOGO = LOGO[LOGO.index("<svg"):].replace("<svg", '<svg aria-hidden="true"', 1).replace("#1A1A1A", "currentColor")


def qr(path):
    b = io.BytesIO()
    segno.make(f"https://zeroingnow.com/{path}", error="m").save(b, kind="svg", omitsize=True, border=2, dark="#24211d", light="#fffdf9", xmldecl=False, svgns=True)
    return b.getvalue().decode().replace("<svg", f'<svg role="img" aria-label="Code that opens zeroingnow.com/{path} on a phone"', 1)


def t(tag, en, hi, attr=""):
    return f'<{tag} {attr} data-hi="{hi}">{en}</{tag}>'


def size(n):
    return f"{(ROOT / 'boot/downloads' / n).stat().st_size / 1e6:.0f} MB"


def sha(n):
    return hashlib.sha256((ROOT / "boot/downloads" / n).read_bytes()).hexdigest()


CSS = """@font-face{font-family:Anek;src:url(../boot/fonts/anek-latin-wght.woff2) format("woff2");font-weight:100 800;font-display:swap}@font-face{font-family:Bric;src:url(../boot/fonts/bricolage-wght.woff2) format("woff2");font-weight:200 800;font-display:swap}@font-face{font-family:Serif;src:url(../boot/fonts/instrument-serif-italic.woff2) format("woff2");font-style:italic;font-display:swap}
:root{color-scheme:light;--bg:#f6f2ea;--deep:#ece5d8;--card:#fffdf9;--ink:#24211d;--sub:#625c53;--line:#e2dacb;--edge:#b9ae9b;--blue:#2b4170;--on:#fbf9f5;--wash:#e6ebf5}@media(prefers-color-scheme:dark){:root{color-scheme:dark;--bg:#171614;--deep:#201e1b;--card:#211f1c;--ink:#ece7dd;--sub:#b9b2a5;--line:#3a362f;--edge:#6b6458;--blue:#a9bdec;--on:#14171f;--wash:#232a3a}}
*{box-sizing:border-box;min-width:0}a{color:inherit;text-underline-offset:3px}img,svg{display:block;max-width:100%}body{margin:0;background:var(--bg);color:var(--ink);font:400 1.0625rem/1.5 Anek,system-ui,sans-serif;overflow-x:clip}.w{max-width:1080px;margin:0 auto;padding:0 20px}
.top{display:flex;justify-content:space-between;align-items:center;min-height:66px}.top a{display:flex;align-items:center;gap:9px;text-decoration:none;font:660 1.3rem/1 Bric,sans-serif;padding:10px 0}.top svg{width:34px;height:auto}
h1,h2,h3{font-family:Bric,Anek,sans-serif;font-weight:640;line-height:1.1;letter-spacing:-.018em;margin:0;text-wrap:balance}h1{font-size:clamp(2.35rem,1.7rem + 3.2vw,4rem)}h2{font-size:clamp(1.55rem,1.3rem + 1vw,2.1rem)}h3{font-size:1.15rem;letter-spacing:0;line-height:1.25}:lang(hi) h1,:lang(hi) h2,:lang(hi) h3{line-height:1.35;letter-spacing:0}p{margin:0}.sub{color:var(--sub)}.sm{font-size:.9375rem}
.hero{display:grid;gap:30px;padding-top:14px}.hero .say{display:grid;gap:16px;justify-items:start;align-content:center}.hero .say>p{max-width:36ch;font-size:1.125rem}.acts{display:grid;gap:10px;width:100%;max-width:400px}
.btn{display:flex;justify-content:center;align-items:center;min-height:54px;padding:12px 24px;border-radius:99px;border:1px solid var(--line);background:var(--card);color:inherit;text-decoration:none;font:560 1.0625rem/1.2 Anek,sans-serif;text-align:center;cursor:pointer}.btn.m{background:var(--blue);color:var(--on);border-color:var(--blue)}.lnk{background:none;border:0;font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px;min-height:44px;padding:8px 0;cursor:pointer}
.stage{position:relative;background:var(--deep);border-radius:28px;overflow:hidden;height:470px}.ph{position:absolute;width:250px;border:7px solid #24211d;border-radius:38px;overflow:hidden;background:#f6f2ea;box-shadow:0 22px 44px -20px rgba(36,33,29,.45)}.ph img{width:100%;height:auto;aspect-ratio:620/1272;object-fit:cover}.stage .ph{width:min(236px,64%)}.stage .a{left:3%;top:78px;transform:rotate(-4deg)}.stage .b{right:4%;top:34px;transform:rotate(3deg)}
section{margin-top:64px}.steps{display:grid;gap:14px;margin:22px 0 0;padding:0;list-style:none}.steps li{background:var(--card);border:1px solid var(--line);border-radius:22px;overflow:hidden;display:grid;align-content:start}.steps .d{background:var(--deep);display:grid;place-items:center;height:190px}.steps .d svg{height:156px;width:auto}.steps .x{padding:18px 20px 22px;display:grid;gap:5px}.steps b.n{font:italic 400 1.5rem/1 Serif,serif;color:var(--sub)}
.rail{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x proximity;padding:4px 20px 14px;margin:20px -20px 0;list-style:none;scrollbar-width:none}.rail::-webkit-scrollbar{display:none}.rail li{flex:0 0 min(232px,62vw);scroll-snap-align:center;display:grid;gap:12px;align-content:start}.rail .ph{position:static;width:100%;border-width:6px;border-radius:32px;box-shadow:none}
.two{display:grid;gap:14px;margin-top:22px}.card{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:22px 20px;display:grid;gap:12px;align-content:start}.boot{grid-template-columns:104px 1fr;gap:18px;align-items:center}.boot .ph{position:static;width:104px;height:160px;border-width:4px;border-radius:18px;box-shadow:none}.boot .r{display:grid;gap:10px}.note{background:var(--wash);border-radius:16px;padding:14px 18px;margin-bottom:14px}
.q{display:none}.q svg{width:132px;height:132px;border-radius:12px}details summary{cursor:pointer;min-height:44px;display:flex;align-items:center;text-decoration:underline;text-underline-offset:3px}code{overflow-wrap:anywhere;font-size:.85rem}.foot{margin:56px 0 44px;padding-top:20px;border-top:1px solid var(--line);display:flex;gap:6px 24px;flex-wrap:wrap}.foot a{padding:10px 0}ol.pl{margin:0;padding-left:1.3em;display:grid;gap:7px}
.sh{stroke:var(--edge);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.sf{fill:var(--card);stroke:var(--edge);stroke-width:2}.hi{fill:var(--blue)}.hs{stroke:var(--on);fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.ln{fill:var(--line)}.tx{fill:var(--on);font:600 13px Anek,sans-serif}
[hidden]{display:none!important}:focus-visible{outline:3px solid var(--blue);outline-offset:3px;border-radius:8px}
@media(min-width:760px){.steps{grid-template-columns:repeat(3,1fr)}.two{grid-template-columns:1fr 1fr}.rail{justify-content:space-between;overflow:visible;margin-inline:0;padding-inline:0}.rail li{flex:0 1 232px}}
@media(min-width:900px){.hero{grid-template-columns:1fr 1.05fr;gap:52px;padding-top:26px}.stage{height:600px}.stage .ph{width:300px}.stage .a{left:calc(50% - 226px);top:104px}.stage .b{left:calc(50% - 74px);right:auto;top:44px}.q{display:flex;gap:16px;align-items:center;margin-top:8px}}
@media(prefers-reduced-motion:no-preference){.stage .ph{animation:up .8s cubic-bezier(.2,.7,.2,1) both}.stage .b{animation-delay:.12s}@keyframes up{from{opacity:0;translate:0 40px}}}"""

JS = """(()=>{const u=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(u)||(/Mac/.test(u)&&navigator.maxTouchPoints>1),and=/Android/.test(u),q=(s)=>document.querySelectorAll(s);if(/Instagram|FBAN|FBAV|Line\\/|LinkedInApp|; wv\\)/.test(u))q("[data-inapp]").forEach(e=>e.hidden=false);if((ios&&PAGE==="android")||(and&&PAGE==="ios"))q("[data-other]").forEach(e=>e.hidden=false);
const b=document.getElementById("hi");let hi=false;try{hi=localStorage.getItem("z:lang")==="hi"}catch{}const set=()=>{document.documentElement.lang=hi?"hi":"en-IN";q("[data-hi]").forEach(e=>{e.dataset.en??=e.innerHTML;e.innerHTML=hi?e.dataset.hi:e.dataset.en});b.textContent=hi?"English":"हिन्दी"};b.onclick=()=>{hi=!hi;try{localStorage.setItem("z:lang",hi?"hi":"en")}catch{}set()};if(hi)set();
const c=document.getElementById("copy");if(c)c.onclick=async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname);c.textContent=hi?"कॉपी हो गया":"Copied"}catch{c.textContent=location.host+location.pathname}}})();"""


def page(name, title, desc, body):
    return f"""<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{title}</title><meta name="description" content="{desc}"><meta name="robots" content="noindex"><meta name="theme-color" content="#f6f2ea"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:image" content="https://zeroingnow.com/app/og.jpg"><link rel="icon" href="../favicon.svg"><link rel="apple-touch-icon" href="../apple-touch-icon.png"><style>{CSS}</style></head><body><div class="w"><div class="top"><a href="../">{LOGO}Zeroing</a><button class="lnk" id="hi" type="button">हिन्दी</button></div><main>
{body}</main></div><script>const PAGE="{name}";{JS}</script></body></html>
"""


PH = '<div class="ph {c}"><img src="../media/get/{n}.webp" width="620" height="1272" alt="{a}"{l}></div>'


def ph(n, a, c="", lazy=True):
    return PH.format(n=n, a=a, c=c, l=' loading="lazy"' if lazy else "")


# drawings for the steps: our own, plain shapes
def draw(inner):
    return f'<svg viewBox="0 0 220 160" aria-hidden="true">{inner}</svg>'


SHARE = draw('<rect class="sf" x="20" y="14" width="180" height="132" rx="18"/><rect class="ln" x="38" y="34" width="112" height="9" rx="4.5"/><rect class="ln" x="38" y="54" width="144" height="9" rx="4.5"/><rect class="ln" x="38" y="74" width="86" height="9" rx="4.5"/><path class="sh" d="M20 100H200"/><path class="sh" d="M50 116l-7 7 7 7M66 116l7 7-7 7M164 114h16v18h-16z"/><circle class="hi" cx="110" cy="122" r="21"/><path class="hs" d="M104 118h-3v14h18v-14h-3M110 126v-15M105.500 115l4.500-4.500 4.500 4.500"/>')
MENU = draw('<rect class="sf" x="20" y="10" width="180" height="140" rx="18"/><rect class="ln" x="38" y="28" width="92" height="9" rx="4.5"/><path class="sh" d="M166 26h14v14h-14z"/><path class="sh" d="M34 52H186"/><rect class="hi" x="28" y="60" width="164" height="40" rx="11"/><text class="tx" x="41" y="85">Add to Home Screen</text><path class="hs" d="M168 73h14v14h-14zM175 76.500v7M171.500 80h7"/><path class="sh" d="M34 108H186"/><rect class="ln" x="38" y="122" width="74" height="9" rx="4.5"/><path class="sh" d="M166 119h14v14h-14z"/>')
HOME = draw('<rect class="sf" x="48" y="6" width="124" height="148" rx="20"/>' + "".join(f'<rect class="ln" x="{62 + 34 * c}" y="{22 + 36 * r}" width="26" height="26" rx="7"/>' for r in range(3) for c in range(3) if (r, c) != (1, 1)) + '<rect class="hi" x="90" y="52" width="40" height="40" rx="11"/><g transform="translate(97 64) scale(.0.0)"></g>')
DOWN = draw('<rect class="sf" x="20" y="22" width="180" height="116" rx="18"/><circle class="hi" cx="58" cy="80" r="21"/><path class="hs" d="M58 70v17M51 81l7 7 7-7M49 93h18"/><rect class="ln" x="92" y="62" width="86" height="9" rx="4.5"/><rect class="ln" x="92" y="82" width="58" height="9" rx="4.5"/>')
ALLOW = draw('<rect class="sf" x="20" y="22" width="180" height="116" rx="18"/><rect class="ln" x="40" y="46" width="118" height="9" rx="4.5"/><rect class="ln" x="40" y="64" width="84" height="9" rx="4.5"/><rect class="hi" x="124" y="90" width="54" height="30" rx="15"/><circle cx="163" cy="105" r="11" fill="var(--on)"/><rect class="ln" x="40" y="100" width="62" height="9" rx="4.5"/>')
mark = LOGO[LOGO.index("viewBox=") + 9:]
VB = [float(x) for x in mark[:mark.index('"')].split()]
INNER = LOGO[LOGO.index(">") + 1:LOGO.rindex("</svg>")]
Z = 26 / VB[2]
HOME = HOME.replace('<g transform="translate(97 64) scale(.0.0)"></g>', f'<g transform="translate(97 {72 - VB[3] * Z / 2:.2f}) scale({Z:.5f})" style="color:var(--on)">' + INNER + "</g>")


def step(n, d, en, hi, en2, hi2):
    return f'<li><div class="d">{d}</div><div class="x"><b class="n">{n}</b>{t("h3", en, hi)}{t("p", en2, hi2, 'class="sub"')}</div></li>'


HERO = '<div class="stage">' + ph("front", "A pair of sunglasses in the Zeroing app, on a tag", "a", False) + ph("back", "The same tag turned round, showing who made it, what it is made of and its size", "b", False) + "</div>"
INSIDE = f"""<section>{t("h2", "What's inside", "अंदर क्या है")}<ul class="rail"><li>{ph("today", "The page of a maker, Vedi Kade")}<div>{t("h3", "Every maker has a page", "हर बनाने वाले का अपना पेज")}{t("p", "Who they are, where they work and what they make.", "वे कौन हैं, कहाँ काम करते हैं और क्या बनाते हैं।", 'class="sub sm"')}</div></li><li>{ph("shelves", "Search results in the Zeroing app")}<div>{t("h3", "Over 1,000 things", "1,000 से ज़्यादा चीज़ें")}{t("p", "From makers across India.", "भारत भर के बनाने वालों से।", 'class="sub sm"')}</div></li><li>{ph("compare", "Two things side by side")}<div>{t("h3", "Side by side", "आमने-सामने")}{t("p", "The same questions, asked of each.", "हर एक से वही सवाल।", 'class="sub sm"')}</div></li></ul></section>"""


def bootcard(extra=""):
    return f"""<div class="card boot">{ph("boot", "Boot, the app that checks product pages")}<div class="r">{t("h3", "Boot, our other app", "Boot, हमारा दूसरा ऐप")}{t("p", "Paste any product link. Boot tells you what the page leaves out.", "किसी भी प्रोडक्ट का लिंक डालें। Boot बताता है कि पेज पर क्या नहीं लिखा।", 'class="sub sm"')}<a class="btn" href="../boot/" data-hi="Boot खोलें">Open Boot</a>{extra}</div></div>"""


android = f"""<p class="note" data-other hidden><span data-hi="यह iPhone लगता है।">This looks like an iPhone.</span> <a href="../ios/" data-hi="iPhone वाला पेज खोलें">Open the iPhone page</a></p>
<p class="note" data-inapp hidden data-hi="आप इसे किसी दूसरे ऐप के अंदर देख रहे हैं। ऊपर तीन बिंदुओं पर टैप करें और इसे Chrome में खोलें।">You're seeing this inside another app. Tap the three dots at the top and open it in Chrome.</p>
<div class="hero"><div class="say">{t("h1", "Know who made it.", "जानिए, किसने बनाया।")}{t("p", "Zeroing for Android. Find things made in India, turn the tag round, and buy from the maker.", "Android के लिए Zeroing। भारत में बनी चीज़ें खोजें, टैग पलटें, और बनाने वाले से ख़रीदें।", 'class="sub"')}<div class="acts"><a class="btn m" href="../app/?keep=1" data-hi="Zeroing जोड़ें">Add Zeroing</a><a class="btn" href="#file" data-hi="या ऐप की फ़ाइल डाउनलोड करें">Or download the app file</a></div>{t("p", "Free. Nothing to update.", "मुफ़्त। अपडेट की ज़रूरत नहीं।", 'class="sub sm"')}<div class="q">{qr('android')}{t("p", "On a computer? Point your phone's camera here.", "कंप्यूटर पर हैं? फ़ोन का कैमरा यहाँ दिखाएँ।", 'class="sub sm"')}</div></div>{HERO}</div>
{INSIDE}
<section id="file">{t("h2", "Install the app file", "ऐप की फ़ाइल इंस्टॉल करें")}<ol class="steps">{step(1, DOWN, "Download and open it", "डाउनलोड करें और खोलें", f"It's {size('zeroing-android.apk')}.", f"यह {size('zeroing-android.apk')} की है।")}{step(2, ALLOW, "Allow it this once", "इस बार अनुमति दें", "Your phone asks, because this isn't from the Play Store.", "फ़ोन पूछेगा, क्योंकि यह Play Store से नहीं है।")}{step(3, HOME, "Tap Install", "Install दबाएँ", "Then switch that permission off again.", "फिर वह अनुमति वापस बंद कर दें।")}</ol><div class="two"><div class="card"><a class="btn m" href="../boot/downloads/zeroing-android.apk" download data-hi="Zeroing डाउनलोड करें, {size('zeroing-android.apk')}">Download Zeroing, {size('zeroing-android.apk')}</a>{t("p", "Only install it from this page.", "इसे सिर्फ़ इसी पेज से इंस्टॉल करें।", 'class="sub sm"')}<details><summary data-hi="फ़ाइल जाँचें">Check the files</summary><p class="sm">Zeroing, SHA-256 <code>{sha('zeroing-android.apk')}</code></p><p class="sm" style="margin-top:8px">Boot, SHA-256 <code>{sha('boot-android.apk')}</code></p></details></div>{bootcard(f'<a class="lnk" href="../boot/downloads/boot-android.apk" download data-hi="Boot की फ़ाइल डाउनलोड करें">Download the Boot file</a>')}</div></section>
<p class="foot"><a href="../ios/" data-hi="iPhone है?">Have an iPhone?</a><a href="../" data-hi="Zeroing के बारे में">About Zeroing</a><a href="../legal.html" data-hi="गोपनीयता और शर्तें">Privacy and terms</a><a href="../contact.html" data-hi="हमें लिखें">Write to us</a></p>"""

ios = f"""<p class="note" data-other hidden><span data-hi="यह Android फ़ोन लगता है।">This looks like an Android phone.</span> <a href="../android/" data-hi="Android वाला पेज खोलें">Open the Android page</a></p>
<p class="note" data-inapp hidden><span data-hi="आप इसे किसी दूसरे ऐप के अंदर देख रहे हैं। लिंक कॉपी करें और Safari में खोलें।">You're seeing this inside another app. Copy the link and open it in Safari.</span> <button class="lnk" id="copy" type="button" data-hi="लिंक कॉपी करें">Copy the link</button></p>
<div class="hero"><div class="say">{t("h1", "Know who made it.", "जानिए, किसने बनाया।")}{t("p", "Zeroing for iPhone. Find things made in India, turn the tag round, and buy from the maker.", "iPhone के लिए Zeroing। भारत में बनी चीज़ें खोजें, टैग पलटें, और बनाने वाले से ख़रीदें।", 'class="sub"')}<div class="acts"><a class="btn m" href="../app/?keep=1" data-hi="Zeroing खोलें">Open Zeroing</a><a class="btn" href="#add" data-hi="होम स्क्रीन पर कैसे जोड़ें">How to add it to your phone</a></div>{t("p", "Free. No App Store needed.", "मुफ़्त। App Store की ज़रूरत नहीं।", 'class="sub sm"')}<div class="q">{qr('ios')}{t("p", "On a computer? Point your iPhone's camera here.", "कंप्यूटर पर हैं? iPhone का कैमरा यहाँ दिखाएँ।", 'class="sub sm"')}</div></div>{HERO}</div>
<section id="add">{t("h2", "Three taps in Safari", "Safari में तीन टैप")}<ol class="steps">{step(1, SHARE, "Open Zeroing, tap Share", "Zeroing खोलें, Share दबाएँ", "If you don't see it, tap the three dots first.", "न दिखे तो पहले तीन बिंदु दबाएँ।")}{step(2, MENU, "Tap Add to Home Screen", "Add to Home Screen दबाएँ", "Scroll down a little to find it.", "थोड़ा नीचे जाने पर मिलेगा।")}{step(3, HOME, "Tap Add", "Add दबाएँ", "Zeroing now opens like any app.", "अब Zeroing किसी भी ऐप की तरह खुलता है।")}</ol></section>
{INSIDE}
<section><div class="two">{bootcard()}<div class="card">{t("h3", "Testing it for us?", "हमारे लिए जाँच रहे हैं?")}{t("p", "Tap “Tell us something” at the bottom of the app. A person reads every message.", "ऐप में सबसे नीचे “हमें कुछ बताएँ” दबाएँ। हर संदेश एक इंसान पढ़ता है।", 'class="sub"')}<a class="btn" href="../app/" data-hi="Zeroing खोलें">Open Zeroing</a></div></div></section>
<p class="foot"><a href="../android/" data-hi="Android फ़ोन है?">Have an Android phone?</a><a href="../" data-hi="Zeroing के बारे में">About Zeroing</a><a href="../legal.html" data-hi="गोपनीयता और शर्तें">Privacy and terms</a><a href="../contact.html" data-hi="हमें लिखें">Write to us</a></p>"""

for n, ti, d, b in (("android", "Get Zeroing on Android", "Add Zeroing to an Android phone. Free to use.", android), ("ios", "Get Zeroing on iPhone", "Add Zeroing to an iPhone in three taps. Free to use.", ios)):
    (ROOT / n).mkdir(exist_ok=True)
    (ROOT / n / "index.html").write_text(page(n, ti, d, b))
    print(n, "ok")
