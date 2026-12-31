// "Space for good": the last thing on every Boot page. One group doing good work, a new one each day, and the helplines worth keeping.
// Nobody pays to be here and nobody can. Boot only: it is not used on zeroingnow.com or in the Zeroing app.
// Every line below was read on the group's own page or a government page (docs/SPACE-FOR-GOOD.md). We don't count who taps a helpline.
(() => {
  const up = (document.currentScript?.getAttribute("src") || "").replace(/good\.js.*$/, "");
  if (/\/(help|desk)(\.html)?$/.test(location.pathname)) return; // that page is all of this, in full
  const GOOD = [
    ["Goonj", "Your old curtains aren't done yet.", "Goonj puts used things to work in India's villages. It takes sarees, bedsheets, woollens, school things and more.", "See how to give", "https://goonj.org/"],
    ["Dastkar", "Buy it from the person who made it.", "A society for crafts and craftspeople since 1981. It trains craft groups and runs the Nature Bazaar in Delhi.", "Visit Dastkar", "https://dastkar.org/"],
    ["Sadhna", "700 women stitch it, and own it.", "Their work is on Boot. The best help is often a first order.", "Meet Sadhna", "brands/sadhna.html"],
    ["HelpAge India", "Growing old shouldn't mean going without.", "HelpAge India cares for older people in need, with healthcare, eye care and walking aids.", "Visit HelpAge India", "https://www.helpageindia.org/"],
    ["Khamir", "Desi wool that keeps the herders in work.", "Their work is on Boot. The best help is often a first order.", "Meet Khamir", "brands/khamir.html"],
    ["AIACA", "How do you know a thing is handmade?", "AIACA runs Craftmark, which certifies handmade Indian craft.", "Visit AIACA", "https://aiacaonline.org/"],
    ["Shrujan", "Thirty saris, given to thirty women.", "Their work is on Boot. The best help is often a first order.", "Meet Shrujan", "brands/shrujan.html"],
    ["Anahad Foundation", "Village musicians record here, and keep their copyright.", "Their work is on Boot. The best help is often a first order.", "Meet Anahad Foundation", "brands/anahad-foundation.html"],
    ["Porgai Artisans", "Stitches the grandmothers taught.", "Their work is on Boot. The best help is often a first order.", "Meet Porgai Artisans", "brands/porgai-artisans.html"],
    ["Rehwa Society", "A stranger with a cloth asked them for help.", "Their work is on Boot. The best help is often a first order.", "Meet Rehwa Society", "brands/rehwa-society.html"],
  ];
  const LINES = [["112", "Any emergency"], ["1930", "Money lost online"], ["1915", "A shop won't put it right"], ["14416", "Someone to talk to"], ["181", "Women's helpline"], ["1098", "A child who needs help"], ["14567", "Help for older people"]];
  const css = `.sfg{margin:32px 0 0;padding:22px 0 0;border-top:1px solid var(--line);display:grid;gap:18px;text-align:left}
.sfg .gk{margin:0 0 10px;font-size:.9rem;color:var(--sub);font-weight:400}
.sfg h2{margin:0 0 8px;font:400 clamp(1.7rem,6.2vw,2.3rem)/1.12 "Instrument Serif",Georgia,serif;letter-spacing:-.01em;text-wrap:balance;color:var(--ink)}
.sfg p{margin:0;color:var(--sub);line-height:1.5;max-width:44ch}
.sfg .ga{display:flex;align-items:center;gap:20px;margin-top:4px;flex-wrap:wrap}
.sfg .ga a,.sfg .ga button{min-height:44px;display:inline-flex;align-items:center;font:inherit;font-weight:600;color:var(--ink);background:none;border:0;padding:0;cursor:pointer;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px}
.sfg .ga button{font-weight:400;color:var(--sub);text-decoration:none}
.sfg ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;column-gap:22px}
.sfg li{margin:0;padding:0;border-top:1px solid var(--line)}
.sfg li a{display:flex;flex-direction:column;justify-content:center;gap:3px;min-height:52px;padding:5px 0;color:var(--sub);font-size:.88rem;line-height:1.2;text-decoration:none;font-weight:400}
.sfg li b{order:-1;color:var(--ink);font:600 1.12rem/1.1 "Bricolage Grotesque",Hind,system-ui,sans-serif;font-variant-numeric:tabular-nums}
.sfg .gf{font-size:.9rem;max-width:none;margin-top:12px}.sfg .gf a{color:inherit;text-decoration:underline;text-underline-offset:3px}
@media(min-width:760px){.sfg{grid-template-columns:1.15fr 1fr;gap:48px}}@media print{.sfg{display:none}}`;
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; };
  const start = () => {
    const main = document.querySelector("main"); if (!main || document.querySelector(".sfg")) return;
    const st = el("style"); st.textContent = css; document.head.append(st);
    const box = el("section", "sfg"); box.id = "good"; box.setAttribute("aria-label", "Space for good");
    const left = el("div"), right = el("div"); let i = Math.floor(Date.now() / 864e5) % GOOD.length;
    const draw = () => { const [name, head, what, act, to] = GOOD[i], out = to.startsWith("https:");
      const k = el("p", "gk"), n = el("span", "", name); n.dataset.noi18n = ""; k.append(el("span", "", "Doing good work:"), " ", n);
      const a = el("a", "", act); a.href = out ? to : up + to; if (out) { a.target = "_blank"; a.rel = "noopener"; }
      const next = el("button", "", "Show another"); next.type = "button"; next.onclick = () => { i = (i + 1) % GOOD.length; draw(); left.querySelector("button").focus(); };
      const row = el("div", "ga"); row.append(a, next); left.replaceChildren(k, el("h2", "", head), el("p", "", what), row); };
    draw();
    const ul = el("ul"); for (const [no, what] of LINES) { const li = el("li"), a = el("a"); a.href = "tel:" + no; a.append(el("span", "", what), el("b", "", no)); li.append(a); ul.append(li); }
    const li = el("li"), all = el("a", "", ""), f = el("p", "gf"), free = el("a", "", "Run a non-profit? This space is free"); all.href = up + "help.html"; all.append(el("span", "", "Hours and more helplines"), el("b", "", "More ›")); li.append(all); ul.append(li);
    free.href = up + "help.html#space"; f.append(free);
    right.append(el("p", "gk", "Numbers worth keeping. All run by the government."), ul, f);
    box.append(left, right); main.append(box);
  };
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", start) : start();
})();
