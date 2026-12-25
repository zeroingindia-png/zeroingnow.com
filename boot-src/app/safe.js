// Two small guards for every page. 1: a picture that fails to load is taken away, so nobody sees a broken box.
// 2: another website can't put Boot inside its own page and trick people into pressing our buttons.
(() => {
  const gone = (i) => i.remove(), mine = (i) => i && i.tagName === "IMG" && i.hasAttribute("data-ph");
  document.addEventListener("error", (e) => { if (mine(e.target)) gone(e.target); }, true);
  const sweep = () => document.querySelectorAll("img[data-ph]").forEach((i) => { if (i.complete && !i.naturalWidth && i.getAttribute("src")) { const t = new Image(); t.referrerPolicy = "no-referrer"; t.onerror = () => gone(i); t.src = i.src; } });
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", sweep) : sweep();
  if (window.top !== window.self) {
    let same = false; try { same = window.top.location.origin === location.origin; } catch { /* another site */ }
    if (!same) { const a = document.createElement("a"); a.href = location.href; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Open Boot in its own window"; a.style.cssText = "display:block;padding:40px 24px;font:600 18px/1.5 system-ui;color:#24211d;background:#f7f4ee"; const swap = () => { document.body.replaceChildren(a); document.documentElement.style.visibility = ""; }; if (document.readyState === "complete") swap(); else { document.documentElement.style.visibility = "hidden"; addEventListener("DOMContentLoaded", swap); } /* hidden at once, swapped when the page's own scripts have run */ }
  }
})();
