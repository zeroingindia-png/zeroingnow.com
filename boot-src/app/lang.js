// The language button for pages that are plain reading (the guides). The Hindi words are a large file, so it is asked for only by someone who wants Hindi.
(() => {
  const at = document.currentScript.src, wants = () => { try { return localStorage.getItem("boot:lang") || localStorage.getItem("z:lang") || ((navigator.language || "").startsWith("hi") ? "hi" : "en"); } catch { return "en"; } };
  const hindi = () => { const s = document.createElement("script"); s.src = at.replace(/lang\.js/, "i18n.js"); document.head.append(s); return s; }; // i18n.js draws its own button, and turns the page
  if (wants() === "hi") { hindi(); return; }
  const z = document.querySelector("header .zmark"); if (!z) return; const b = document.createElement("button"); b.id = "langask"; b.type = "button"; b.className = "langbtn"; b.textContent = "हिंदी"; b.setAttribute("aria-label", "हिंदी में देखें"); z.before(b);
  b.onclick = () => { b.disabled = true; try { localStorage.setItem("boot:lang", "hi"); localStorage.setItem("z:lang", "hi"); } catch { /* storage off: this page only */ } const s = hindi(); s.onload = () => { b.remove(); window.BootI18n.set("hi"); }; s.onerror = () => { b.disabled = false; }; };
})();
