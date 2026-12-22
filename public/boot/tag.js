// Boot price tag: the lowest listed price of the last 30 days, from Boot's daily record. Shows nothing unless 30 full days are covered.
// Sends nothing about the visitor; it reads one small public file for this shop.
(function (root) {
  var DAY = 864e5;
  // r = [lowest rupees, first day of the window recorded, last day read, recorded sizes differ]; now = ms. Returns rupees, or 0 when Boot can't vouch for it.
  function decide(r, now) { if (!r || r[3] || !(r[0] > 0)) return 0; var first = Date.parse(r[1]), last = Date.parse(r[2]); if (!(first && last)) return 0; return now - first >= 30 * DAY && now - last <= 3 * DAY ? r[0] : 0; }
  function key(path) { return path.replace(/^.*\/products\//, "/products/").replace(/\/$/, ""); }
  function run() {
    var el = document.querySelectorAll("[data-boot-price]"); if (!el.length) return; var host = location.hostname.replace(/^www\./, ""), base = "https://cdn.jsdelivr.net/gh/zeroingindia-png/zeroing-boot@data/tag/";
    fetch(base + encodeURIComponent(host) + ".json").then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) {
      [].forEach.call(el, function (e) { var low = decide(d[key(e.getAttribute("data-boot-price") || location.pathname)], Date.now()); if (!low) return;
        e.textContent = (e.getAttribute("data-text") || "Lowest price in the last 30 days:") + " \u20B9" + low.toLocaleString("en-IN"); e.hidden = false; });
    }).catch(function () { /* stay silent: a wrong price is worse than none */ });
  }
  if (typeof module !== "undefined" && module.exports) module.exports = { decide: decide, key: key };
  else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})(this);
