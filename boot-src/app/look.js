// Look closer: eight close-ups, a guess, then the maker. The pictures are materials we drew; every fact is on the maker's page with its source.
(() => {
  const box = document.getElementById("lk"); if (!box) return;
  const Q = [
    { p: "stitch", o: "50% 50%", z: 6, a: "A tiny mirror, sewn in", w: ["A coin on a carpet", "A button on a coat"], s: "Grandmothers kept this stitch.", n: "Porgai Artisans", id: "porgai-artisans", at: "Sittilingi, Tamil Nadu", f: "Senior women in the valley were encouraged to teach Lambadi embroidery to younger ones." },
    { p: "seed", o: "20% 82%", z: 3.6, a: "Seeds", w: ["Polished stones", "Coffee beans"], s: "This seed belongs to nobody.", n: "Sahaja Seeds", id: "sahaja-seeds", at: "Mysuru, Karnataka", f: "Farmers are encouraged to grow and sell it. It carries no patent." },
    { p: "bowl", o: "42% 46%", z: 4.4, a: "The inside of a coconut shell", w: ["A tree trunk", "A clay pot"], s: "This bowl was thrown away once.", n: "Thenga", id: "thenga", at: "Palakkad, Kerala", f: "Maria Kuriakose began with one shell bowl, then asked coconut units for the shells they leave over." },
    { p: "paper", o: "22% 26%", z: 4, a: "Paper made from a lake weed", w: ["Dried grass on sand", "A roti"], s: "This paper began with a python.", n: "Kumbhi Kagaz", id: "kumbhi-kagaz", at: "Guwahati, Assam", f: "Rupankar Bhattacharjee noticed water hyacinth while releasing a rescued python into the wild." },
    { p: "pocket", o: "38% 24%", z: 5, a: "Stitches on jeans", w: ["A railway map", "Rope on a sail"], s: "Someone signed these jeans.", n: "11.11 / eleven eleven", id: "11-11-eleven-eleven", at: "New Delhi", f: "On its khadi denim, the person who stitches the garment signs and dates it." },
    { p: "pot", o: "62% 40%", z: 5, a: "Brass, beaten by hand", w: ["Honeycomb", "A gold sari border"], s: "A teacher changed her mind.", n: "P-TAL", id: "p-tal", at: "Amritsar, Punjab", f: "Kirti Goel had planned on engineering until a teacher suggested design. She went on to work with Thathera metalsmiths." },
    { p: "attar", o: "44% 40%", z: 3.6, a: "Rose petals, on their way to attar", w: ["Slices of beetroot", "Silk scraps"], s: "This perfume needs firewood.", n: "Boond Fragrances", id: "boond-fragrances", at: "Kannauj, Uttar Pradesh", f: "Siblings Krati and Varun Tandon work with distillers who still use wood-fired vessels." },
    { p: "board", o: "13% 27%", z: 4.4, a: "A wooden board for a counting game", w: ["A spice box", "An egg tray"], s: "Your grandparents may have played this.", n: "Kreeda", id: "kreeda", at: "Chennai, Tamil Nadu", f: "Vinita Sidhartha has spent over twenty years bringing old games back." }];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), track = (e, p) => { try { window.posthog && window.posthog.capture(e, p); } catch { /* fine */ } };
  let i = 0, got = [];
  const dots = () => `<div class="dots" aria-hidden="true">${Q.map((_, k) => `<i class="${k < got.length ? (got[k] ? "ok" : "on") : k === i ? "on" : ""}"></i>`).join("")}</div>`;
  const focus = (sel) => { const e = box.querySelector(sel); if (e) { e.tabIndex = -1; e.focus({ preventScroll: true }); } scrollTo({ top: 0 }); };
  function ask() {
    const q = Q[i], at = (i * 2 + 1) % 3, o = [...q.w]; o.splice(at, 0, q.a);
    box.innerHTML = `${dots()}<div class="lk" style="--z:${q.z};--o:${q.o}"><img src="art/${q.p}.webp" alt="A close-up of a material" width="1000" height="1000" fetchpriority="high"></div><p class="ask">What is this?</p><div class="opt">${o.map((t) => `<button type="button" data-a="${t === q.a ? 1 : 0}">${esc(t)}</button>`).join("")}</div>`;
    if (Q[i + 1]) new Image().src = `art/${Q[i + 1].p}.webp`; if (i) focus(".ask");
  }
  function tell(ok) {
    const q = Q[i]; got[i] = ok; box.querySelector(".lk").classList.add("out"); box.querySelector(".lk img").alt = q.a; box.querySelector(".dots").outerHTML = dots(); box.querySelector(".ask").remove();
    box.querySelector(".opt").outerHTML = `<div class="ans8"><p class="res">${ok ? "Yes." : "Not quite. It's this:"} <span>${esc(q.a)}</span></p><p class="say">${esc(q.s)}</p><p class="st">${esc(q.f)}</p><p class="who"><span data-noi18n>${esc(q.n)}</span></p><p class="st">${esc(q.at)}</p><div class="two"><a class="cta line2" href="brands/${q.id}.html">Meet them</a><button type="button" class="cta" data-next>${i < Q.length - 1 ? "Next" : "See my score"}</button></div></div>`;
    track("look_answer", { q: q.p, ok }); focus(".say");
  }
  function end() {
    const n = got.filter(Boolean).length, t = `I spotted ${n} of 8 Indian materials from a close-up. Can you do better?`, u = "https://zeroingnow.com/boot/look.html"; track("look_end", { n });
    box.innerHTML = `${dots()}<p class="ask">${n === 8 ? "All eight. You notice things." : n > 4 ? "You have a good eye." : "Now you'll look closer."}</p><p class="res">${n} of 8</p><div class="grid8">${Q.map((q) => `<a href="brands/${q.id}.html" aria-label="${esc(q.n)}"><img src="art/${q.p}.webp" alt="" loading="lazy"></a>`).join("")}</div><p class="st">Each one leads to the maker. Ask who made it, every time.</p><div class="two"><button type="button" class="cta line2" data-share>Challenge a friend</button><a class="cta" href="brands/100.html">Meet all 100</a></div><p style="text-align:center;margin-top:18px"><button type="button" data-again style="background:none;border:0;font:inherit;text-decoration:underline;color:inherit;min-height:44px;cursor:pointer">Play again</button></p>`; focus(".ask");
    box.querySelector("[data-share]").onclick = () => { track("look_share", { n }); if (navigator.share) navigator.share({ text: t, url: u }).catch(() => {}); else window.open("https://wa.me/?text=" + encodeURIComponent(t + " " + u), "_blank", "noopener"); };
  }
  box.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.a) tell(b.dataset.a === "1"); else if ("next" in b.dataset) { i++; i < Q.length ? ask() : end(); } else if ("again" in b.dataset) { i = 0; got = []; ask(); } });
  ask();
})();
