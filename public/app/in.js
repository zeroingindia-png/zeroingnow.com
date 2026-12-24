// Where Google sends people back. This page counts nobody and loads nothing from anywhere else, because the address holds the person's note from Google for a moment.
// It takes the note out of the address, checks that this browser asked for it, and goes back to the app or Boot.
(() => {
  const p = new URLSearchParams(location.hash.slice(1)); history.replaceState(null, "", location.pathname); let w = null;
  try { w = JSON.parse(sessionStorage.getItem("zeroing:g") || "null"); sessionStorage.removeItem("zeroing:g"); } catch { /* storage off */ }
  const back = w && /^\/(app|boot)\/(\?[\w=&-]*)?(#[\w/?=&-]*)?$/.test(w.back) ? w.back : "/app/#/join", good = w && w.state && p.get("state") === w.state && p.get("id_token");
  try { sessionStorage.setItem("zeroing:gnote", JSON.stringify(good ? { note: p.get("id_token"), nonce: w.nonce } : { failed: true })); } catch { /* storage off */ }
  location.replace(back);
})();
