"""Typing a maker's name must find that maker, for every maker, with a slip of the finger too; ordinary words must still show things first.
    (cd public && python3 -m http.server 8830) & python3 tools/app-tests/search.py"""
import json, sys
from urllib.parse import quote
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block").new_page(); errs = []; g.on("pageerror", lambda e: errs.append(str(e)))
    g.route("**/*", lambda r: r.continue_() if "localhost" in r.request.url else r.abort())
    g.goto("http://localhost:8830/app/#/makers"); g.wait_for_selector(".mk")
    names = g.evaluate("""async () => { while (document.querySelector('[data-act=more]')) { document.querySelector('[data-act=more]').click(); await new Promise(r => setTimeout(r, 60)); } return [...document.querySelectorAll('.mk')].map(a => [a.querySelector('b').textContent, a.getAttribute('href')]); }""")
    look = lambda q: g.evaluate("""async (q) => { location.hash = '#/find?q=' + encodeURIComponent(q); await new Promise(r => setTimeout(r, 45)); for (let i = 0; i < 40 && !document.querySelector('h1')?.textContent.includes(q); i++) await new Promise(r => setTimeout(r, 25)); return { mk: [...document.querySelectorAll('.found .mk')].map(a => a.getAttribute('href')), n: document.querySelectorAll('.grid > li').length, none: !!document.querySelector('.empty') }; }""", q)
    lost = [n for n, u in names if u not in look(n)["mk"]]
    print(len(names), "makers; not found by name:", lost)
    slip = {q: look(q) for q in ["syzygy", "sysygy", "Syzigy", "syzygy living", "vedikade", "ampoor", "indso", "candlestick", "bookends"]}
    for q, r in slip.items(): print(q, r)
    plain = {q: look(q) for q in ["sari", "lamp", "tea", "soap", "gift for mother", "brass"]}
    for q, r in plain.items(): print(q, len(r["mk"]), "makers", r["n"], "things")
    nope = look("qwertyzz"); print("nonsense:", nope)
    bad = lost + [q for q, r in slip.items() if not r["mk"] or (q in ("vedikade", "ampoor", "indso") and not r["n"])] + [q for q, r in plain.items() if not r["n"]] + ([] if nope["none"] else ["nonsense"]) + errs
    print("search: ok" if not bad else f"TO FIX {bad}"); b.close(); sys.exit(bool(bad))
