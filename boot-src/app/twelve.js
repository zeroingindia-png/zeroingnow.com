// Twelve things money can't hurry: the share button, and a count of which piece people open from the list.
(() => {
  const track = (e, p) => { try { window.posthog && window.posthog.capture(e, p); } catch { /* fine */ } }, u = "https://zeroingnow.com/boot/twelve.html", hi = () => document.documentElement.classList.contains("hi");
  document.getElementById("share")?.addEventListener("click", () => { track("twelve_share"); const text = hi() ? "बारह चीज़ें, जिन्हें पैसा जल्दी नहीं करा सकता।" : "Twelve things money can't hurry.";
    if (navigator.share) navigator.share({ text, url: u }).catch(() => {}); else window.open("https://wa.me/?text=" + encodeURIComponent(text + " " + u), "_blank", "noopener"); });
  document.querySelector(".ix")?.addEventListener("click", (e) => { const a = e.target.closest("a"); if (a) track("twelve_open", { piece: a.hash.slice(1) }); });
})();
