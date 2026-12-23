"""Makes /android and /ios: one short link for each kind of phone. Run: python3 tools/get/make.py"""
import hashlib
import io
import pathlib

import segno

ROOT = pathlib.Path(__file__).resolve().parents[2] / "public"
LOGO = (ROOT / "zeroing-logo.svg").read_text()
LOGO = LOGO[LOGO.index("<svg"):].replace("<svg", '<svg aria-hidden="true"', 1)


def qr(path):
    b = io.BytesIO()
    segno.make(f"https://zeroingnow.com/{path}", error="m").save(b, kind="svg", omitsize=True, border=2, dark="#24211d", light="#fffdf9", xmldecl=False, svgns=True)
    return b.getvalue().decode().replace("<svg", f'<svg role="img" aria-label="Code that opens zeroingnow.com/{path} on a phone"', 1)


def t(tag, en, hi, attr=""):
    return f'<{tag} {attr} data-hi="{hi}">{en}</{tag}>'


def steps(rows):
    return "<ol>" + "".join(f'<li><span data-hi="{h}">{e}</span></li>' for e, h in rows) + "</ol>"


def size(n):
    return f"{(ROOT / 'boot/downloads' / n).stat().st_size / 1e6:.0f} MB"


def sha(n):
    return hashlib.sha256((ROOT / "boot/downloads" / n).read_bytes()).hexdigest()


CSS = """@font-face{font-family:Anek;src:url(../boot/fonts/anek-latin-wght.woff2) format("woff2");font-weight:100 800;font-display:swap}@font-face{font-family:Bric;src:url(../boot/fonts/bricolage-wght.woff2) format("woff2");font-weight:200 800;font-display:swap}
:root{color-scheme:light;--bg:#f6f2ea;--card:#fffdf9;--ink:#24211d;--sub:#625c53;--line:#e2dacb;--blue:#2b4170;--on:#fbf9f5;--wash:#e6ebf5}@media(prefers-color-scheme:dark){:root{color-scheme:dark;--bg:#171614;--card:#211f1c;--ink:#ece7dd;--sub:#b9b2a5;--line:#3a362f;--blue:#a9bdec;--on:#14171f;--wash:#232a3a}}
*{box-sizing:border-box}a{color:inherit;text-underline-offset:3px}main>p>a{display:inline-block;padding:10px 0}body{margin:0;background:var(--bg);color:var(--ink);font:400 1.0625rem/1.5 Anek,system-ui,sans-serif}main{max-width:560px;margin:0 auto;padding:22px 20px 56px}.top{display:flex;justify-content:space-between;align-items:center;min-height:48px}.top a{display:flex;align-items:center;gap:9px;color:inherit;text-decoration:none;font:660 1.3rem/1 Bric,sans-serif}.top svg{width:34px;height:auto}
h1,h2{font-family:Bric,Anek,sans-serif;font-weight:640;line-height:1.12;letter-spacing:-.015em;margin:0;text-wrap:balance}h1{font-size:clamp(1.9rem,1.5rem + 2vw,2.6rem);margin-top:30px}h2{font-size:1.3rem}:lang(hi) h1,:lang(hi) h2{line-height:1.35;letter-spacing:0}p{margin:10px 0 0}.sub{color:var(--sub)}.sm{font-size:.9375rem}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:20px;margin-top:20px}.btn{display:flex;justify-content:center;align-items:center;min-height:50px;padding:10px 20px;border-radius:99px;border:1px solid var(--line);background:var(--card);color:inherit;text-decoration:none;font:560 1.0625rem/1.2 Anek,sans-serif;margin-top:14px;text-align:center;cursor:pointer}.btn.m{background:var(--blue);color:var(--on);border-color:var(--blue)}.lnk{background:none;border:0;font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px;min-height:44px;padding:8px 0;cursor:pointer}
ol{margin:14px 0 0;padding:0;list-style:none;counter-reset:n}li{counter-increment:n;position:relative;padding:9px 0 9px 44px;min-height:46px}li:before{content:counter(n);position:absolute;left:0;top:7px;width:30px;height:30px;border-radius:50%;background:var(--wash);display:grid;place-items:center;font-weight:600}.note{background:var(--wash);border-radius:14px;padding:12px 16px;margin-top:18px}.pc{display:none}.pc svg{width:170px;height:170px;border-radius:12px;display:block}@media(min-width:760px) and (pointer:fine){.pc{display:flex;gap:18px;align-items:center}}details{margin-top:12px}summary{cursor:pointer;min-height:44px;display:flex;align-items:center;text-decoration:underline;text-underline-offset:3px}code{overflow-wrap:anywhere;font-size:.85rem}[hidden]{display:none!important}:focus-visible{outline:3px solid var(--blue);outline-offset:2px}"""

JS = """(()=>{const u=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(u)||(/Mac/.test(u)&&navigator.maxTouchPoints>1),and=/Android/.test(u),q=(s)=>document.querySelectorAll(s);if(/Instagram|FBAN|FBAV|Line\\/|LinkedInApp|; wv\\)/.test(u))q("[data-inapp]").forEach(e=>e.hidden=false);if((ios&&PAGE==="android")||(and&&PAGE==="ios"))q("[data-other]").forEach(e=>e.hidden=false);
const b=document.getElementById("hi");let hi=false;try{hi=localStorage.getItem("zeroing:lang")==="hi"}catch{}const set=()=>{document.documentElement.lang=hi?"hi":"en-IN";q("[data-hi]").forEach(e=>{e.dataset.en??=e.innerHTML;e.innerHTML=hi?e.dataset.hi:e.dataset.en});b.textContent=hi?"English":"हिन्दी"};b.onclick=()=>{hi=!hi;set()};if(hi)set();
const c=document.getElementById("copy");if(c)c.onclick=async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname);c.textContent=hi?"कॉपी हो गया":"Copied"}catch{c.textContent=location.host+location.pathname}}})();"""


def page(name, title, desc, body):
    return f"""<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{title}</title><meta name="description" content="{desc}"><meta name="robots" content="noindex"><meta name="theme-color" content="#f6f2ea"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:image" content="https://zeroingnow.com/app/og.jpg"><link rel="icon" href="../favicon.svg"><link rel="apple-touch-icon" href="../apple-touch-icon.png"><style>{CSS}</style></head><body><main><div class="top"><a href="../">{LOGO}Zeroing</a><button class="lnk" id="hi" type="button">हिन्दी</button></div>
{body}</main><script>const PAGE="{name}";{JS}</script></body></html>
"""


android = f"""{t("h1", "Zeroing on Android", "Android पर Zeroing")}{t("p", "Things made in India, and who made them. Free, no account.", "भारत में बनी चीज़ें, और उन्हें किसने बनाया। मुफ़्त, बिना खाते के।", 'class="sub"')}
<p class="note" data-other hidden><span data-hi="यह iPhone लगता है।">This looks like an iPhone.</span> <a href="../ios/" data-hi="iPhone वाला पेज खोलें">Open the iPhone page</a></p>
<p class="note" data-inapp hidden data-hi="आप इसे किसी दूसरे ऐप के अंदर देख रहे हैं। ऊपर तीन बिंदुओं पर टैप करें और इसे Chrome में खोलें।">You're seeing this inside another app. Tap the three dots at the top and open it in Chrome.</p>
<section class="card">{t("h2", "The quick way", "जल्दी वाला तरीक़ा")}{t("p", "Nothing to download. It sits on your phone like any app and always stays up to date.", "कुछ डाउनलोड नहीं करना। यह किसी भी ऐप की तरह फ़ोन पर रहता है और अपने आप नया होता रहता है।", 'class="sub"')}<a class="btn m" href="../app/?keep=1" data-hi="Zeroing जोड़ें">Add Zeroing</a></section>
<section class="card">{t("h2", "Or install the file", "या फ़ाइल से इंस्टॉल करें")}{steps([("Download the file and open it.", "फ़ाइल डाउनलोड करें और खोलें।"), ("Your phone asks if it may install apps from here. Allow it this once.", "फ़ोन पूछेगा कि क्या यहाँ से ऐप इंस्टॉल कर सकते हैं। इस बार अनुमति दें।"), ("Tap Install. Then switch that permission off again.", "Install दबाएँ। फिर वह अनुमति वापस बंद कर दें।")])}<a class="btn" href="../boot/downloads/zeroing-android.apk" download data-hi="Zeroing डाउनलोड करें, {size('zeroing-android.apk')}">Download Zeroing, {size('zeroing-android.apk')}</a>{t("p", "Android may warn you, because this doesn't come from the Play Store. Only install it from this page.", "Android चेतावनी दे सकता है, क्योंकि यह Play Store से नहीं है। इसे सिर्फ़ इसी पेज से इंस्टॉल करें।", 'class="sub sm"')}<details><summary data-hi="फ़ाइल जाँचें">Check the file</summary><p class="sm">SHA-256 <code>{sha('zeroing-android.apk')}</code></p></details></section>
<section class="card">{t("h2", "Boot, for checking any product page", "Boot, किसी भी प्रोडक्ट पेज को जाँचने के लिए")}<a class="btn" href="../boot/" data-hi="Boot खोलें">Open Boot</a><a class="btn" href="../boot/downloads/boot-android.apk" download data-hi="Boot डाउनलोड करें, {size('boot-android.apk')}">Download Boot, {size('boot-android.apk')}</a><details><summary data-hi="फ़ाइल जाँचें">Check the file</summary><p class="sm">SHA-256 <code>{sha('boot-android.apk')}</code></p></details></section>
<section class="card pc">{qr('android')}{t("p", "On a computer? Point your phone's camera here.", "कंप्यूटर पर हैं? फ़ोन का कैमरा यहाँ दिखाएँ।")}</section>
<p><a href="../ios/" data-hi="iPhone है? यहाँ जाएँ">Have an iPhone? Go here</a></p>"""

ios = f"""{t("h1", "Zeroing on iPhone", "iPhone पर Zeroing")}{t("p", "Things made in India, and who made them. Free, no account. It isn't in the App Store: you add it from Safari, in three taps.", "भारत में बनी चीज़ें, और उन्हें किसने बनाया। मुफ़्त, बिना खाते के। यह App Store में नहीं है: Safari से तीन टैप में जोड़ें।", 'class="sub"')}
<p class="note" data-other hidden><span data-hi="यह Android फ़ोन लगता है।">This looks like an Android phone.</span> <a href="../android/" data-hi="Android वाला पेज खोलें">Open the Android page</a></p>
<p class="note" data-inapp hidden><span data-hi="आप इसे किसी दूसरे ऐप के अंदर देख रहे हैं। लिंक कॉपी करें और Safari में खोलें।">You're seeing this inside another app. Copy the link and open it in Safari.</span> <button class="lnk" id="copy" type="button" data-hi="लिंक कॉपी करें">Copy the link</button></p>
<section class="card">{t("h2", "Add Zeroing", "Zeroing जोड़ें")}{steps([("Open Zeroing in Safari with the button below.", "नीचे के बटन से Safari में Zeroing खोलें।"), ("Tap Share, the square with an arrow going up. If you don't see it, tap the three dots first.", "Share दबाएँ, ऊपर जाते तीर वाला चौकोर। न दिखे तो पहले तीन बिंदु दबाएँ।"), ("Scroll down, tap Add to Home Screen, then Add.", "नीचे जाएँ, Add to Home Screen दबाएँ, फिर Add।")])}<a class="btn m" href="../app/" data-hi="Zeroing खोलें">Open Zeroing</a></section>
<section class="card">{t("h2", "Boot, for checking any product page", "Boot, किसी भी प्रोडक्ट पेज को जाँचने के लिए")}{t("p", "Add it the same way.", "इसे भी इसी तरह जोड़ें।", 'class="sub"')}<a class="btn" href="../boot/" data-hi="Boot खोलें">Open Boot</a></section>
<section class="card pc">{qr('ios')}{t("p", "On a computer? Point your iPhone's camera here.", "कंप्यूटर पर हैं? iPhone का कैमरा यहाँ दिखाएँ।")}</section>
<p><a href="../android/" data-hi="Android फ़ोन है? यहाँ जाएँ">Have an Android phone? Go here</a></p>"""

for n, ti, d, b in (("android", "Get Zeroing on Android", "Add Zeroing to an Android phone. Free, no account.", android), ("ios", "Get Zeroing on iPhone", "Add Zeroing to an iPhone in three taps. Free, no account.", ios)):
    (ROOT / n).mkdir(exist_ok=True)
    (ROOT / n / "index.html").write_text(page(n, ti, d, b))
    print(n, "ok")
