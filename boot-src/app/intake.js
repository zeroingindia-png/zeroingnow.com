// First visit: four quick taps so Boot learns what people need. No name, no contact, skippable, asked once.
(function () {
  "use strict";
  const KEY = "boot:intake";
  let done = false; try { done = !!localStorage.getItem(KEY); } catch { done = true; }
  if (done || /[?&]nointake/.test(location.search) || navigator.webdriver) return;
  const Q = [
    ["who", "Who are you here as?", [["shopper", "Shopping"], ["brand", "I run a brand"], ["creator", "I make content"], ["curious", "Just curious"]]],
    ["wants", "What would help most?", [["check", "Check a product before buying"], ["find", "Find good Indian brands"], ["compare", "Compare prices and options"], ["complain", "Report a bad purchase"], ["learn", "Understand labels and rules"], ["grow", "Grow my brand"]]],
    ["budget", "What do you usually spend on one thing?", [["under500", "Under ₹500"], ["500-2000", "₹500 to ₹2,000"], ["2000-5000", "₹2,000 to ₹5,000"], ["5000plus", "Above ₹5,000"]]],
    ["lang", "Which language should Boot speak next?", [["en", "English"], ["hi", "हिन्दी"], ["ta", "தமிழ்"], ["bn", "বাংলা"], ["mr", "मराठी"], ["other", "Another"]]],
  ];
  const ans = {}; let i = 0;
  const box = document.createElement("div");
  box.className = "intake"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Help Boot learn what you need");
  const css = document.createElement("style");
  css.textContent = ".intake{position:fixed;left:12px;right:12px;bottom:84px;z-index:60;max-width:460px;margin:0 auto;background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:16px}.intake h3{margin:0 0 4px;font-size:1.05rem}.intake p{margin:0 0 10px;color:var(--sub);font-size:.85rem}.intake .opts{display:flex;flex-wrap:wrap;gap:8px}.intake .opts button{color:inherit;font:inherit;font-size:.9rem;padding:9px 12px;border-radius:20px;border:1px solid var(--line);background:var(--card);cursor:pointer}.intake .opts button:hover{border-color:var(--ink)}.intake .foot{display:flex;justify-content:space-between;margin-top:12px;font-size:.8rem;color:var(--sub)}.intake .foot button{font:inherit;background:none;border:0;color:var(--ink);text-decoration:underline;cursor:pointer}";
  const finish = (sent) => { try { localStorage.setItem(KEY, sent ? "answered" : "skipped"); } catch { /* ignore */ } box.remove(); };
  async function send() {
    try { await fetch((window.BOOT_ENGINE || "").replace(/\/$/, "") + "/api/intake", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(ans) }); } catch { /* best effort */ }
    if (window.posthog?.capture) window.posthog.capture("intake_done", ans);
    box.innerHTML = "<h3>Thank you.</h3><p>Boot is built around what people ask for. You'll see it change month by month.</p>";
    setTimeout(() => finish(true), 2200);
  }
  function step() {
    const [k, q, opts] = Q[i];
    box.innerHTML = `<h3>${q}</h3><p>Question ${i + 1} of ${Q.length}. Nothing that identifies you.</p><div class="opts">${opts.map(([v, l]) => `<button type="button" data-v="${v}">${l}</button>`).join("")}</div><div class="foot"><span>Helps us decide what to build next</span><button type="button" data-skip>Not now</button></div>`;
    box.querySelector(".opts").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; ans[k] = b.dataset.v; i++; i < Q.length ? step() : send(); });
    box.querySelector("[data-skip]").addEventListener("click", () => finish(false));
    box.querySelector("button").focus({ preventScroll: true });
  }
  // Ask once Boot has been useful: after the first check, or on a later visit. Never on arrival.
  const start = () => { if (box.isConnected) return; document.head.appendChild(css); document.body.appendChild(box); step(); };
  let seen = 0; try { seen = Number(localStorage.getItem("boot:visits")) || 0; if (!sessionStorage.getItem("boot:v")) { sessionStorage.setItem("boot:v", "1"); localStorage.setItem("boot:visits", ++seen); } } catch { /* storage off */ }
  if (seen > 1) setTimeout(start, 40000);
  window.addEventListener("boot:checked", () => setTimeout(start, 30000), { once: true });
})();
