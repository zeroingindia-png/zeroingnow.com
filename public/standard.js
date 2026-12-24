/* The Zeroing standard: copy the questions, or open them in WhatsApp, in whichever language the page is showing. */
(() => {
  const box = document.getElementById("ask-msg"), copy = document.getElementById("ask-copy"), wa = document.getElementById("ask-wa"), ok = document.getElementById("ask-ok");
  if (!box) return;
  const text = () => [...box.querySelectorAll("p")].map((p) => p.textContent.trim()).join("\n"), hi = () => document.documentElement.lang.startsWith("hi");
  wa.addEventListener("click", () => { wa.href = "https://wa.me/?text=" + encodeURIComponent(text()); });
  if (navigator.clipboard) { copy.hidden = false; copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(text()); ok.textContent = hi() ? "कॉपी हो गया। अब दुकान की चैट में पेस्ट करें।" : "Copied. Now paste it into the shop's chat."; }
    catch { ok.textContent = hi() ? "कॉपी नहीं हुआ। संदेश को दबाकर चुनें।" : "That didn't copy. Press and hold the message to select it."; }
  }); }
  // a link straight to a folded part opens it
  const open = () => { const d = document.getElementById(location.hash.slice(1)); if (d && d.tagName === "DETAILS") d.open = true; };
  open(); addEventListener("hashchange", open);
})();
