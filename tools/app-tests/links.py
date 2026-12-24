"""Opens every page the app can show (each thing, maker, craft, state, shelf) and follows every link written on them and on the website's pages.
Run with the site's public folder served on port 8830:  python3 tools/app-tests/links.py"""
import pathlib, re, sys
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]; BASE = "http://127.0.0.1:8830/"
JS = """async () => { const Z = window.ZApp, L = Z.list, wait = () => new Promise((r) => setTimeout(r, 0)), seen = new Set(), files = new Set(), bad = [], errs = [];
 addEventListener('error', (e) => { if (e.message) errs.push(e.message); });
 const st = [...new Set(L.makers.map((m) => (m.place || '').split(',').pop().trim()).filter(Boolean))];
 const todo = ['#/', '#/store', '#/store?c=Ampor&s=low', '#/store?c=home', '#/store?p=500', '#/store?a=1', '#/bag', '#/orders', '#/shop', '#/find', '#/makers', '#/saved', '#/how', '#/craft', '#/crafts', '#/time', '#/slow', '#/promise', '#/you', '#/lists', '#/checked', '#/bulk', '#/compare', '#/me', '#/choose', '#/choose?who=women&u=1000', '#/compare/ampor-enso-mystic-merlot,ampor-levo-dusky-olive', '#/find?g=1',
  ...L.items.map((i) => '#/t/' + i.gid), ...L.makers.map((m) => '#/m/' + m.id), ...L.crafts.map((c) => '#/craft/' + c.id), ...L.slow.map((c) => '#/slow/' + c.id)];
 let n = 0, wide = [], noalt = 0, empty = [];
 while (todo.length) { const u = todo.shift(), k = decodeURI(u); if (seen.has(k)) continue; seen.add(k); if (/^#\\/list\\/|^#\\/find\\?.*(&.*){2}|^#\\/compare\\/.*,|^#\\/choose\\?.*(&.*){2}|^#\\/choose\\?.*s=/.test(u)) continue; // these lead to more of themselves for ever: compare.py and choose.py sample them
  history.replaceState(null, '', u); Z.draw(); n++; if (n % 40 === 0) await wait();
  const v = document.getElementById('view'), h1 = v.querySelector('h1'); if (/isn't here any more/.test(h1?.textContent || '')) bad.push(u); if (!h1) empty.push(u);
  if (document.documentElement.scrollWidth > innerWidth + 1) wide.push(u); noalt += v.querySelectorAll('img:not([alt])').length;
  for (const a of v.querySelectorAll('a[href]')) { const h = a.getAttribute('href'); if (h.startsWith('#')) { if (!seen.has(decodeURI(h))) todo.push(h); } else if (!/^(https?|mailto|tel):/.test(h)) files.add(new URL(h, location.href).pathname); else if (!/^https:/.test(h) && !/^mailto/.test(h)) bad.push('not https: ' + h); } }
 return { n, bad, empty, wide: wide.slice(0, 9), noalt, errs: errs.slice(0, 5), files: [...files] }; }"""
with sync_playwright() as p:
    b = p.chromium.launch(); fail = 0
    for hi in (False, True):
        c = b.new_context(viewport={"width": 360, "height": 740}, service_workers="block"); g = c.new_page(); g.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
        g.goto(BASE + "app/"); g.wait_for_timeout(1500)
        if hi: g.evaluate("localStorage.setItem('z:lang','hi')"); g.reload(); g.wait_for_timeout(1800)
        r = g.evaluate(JS); gone = [f for f in r["files"] if g.request.get(BASE.rstrip("/") + f).status != 200]
        print("Hindi" if hi else "English", f"{r['n']} pages, {len(r['files'])} files; not here: {r['bad'][:9]}; no heading: {r['empty'][:9]}; too wide: {r['wide']}; no alt: {r['noalt']}; errors: {r['errs']}; missing files: {gone[:9]}")
        fail += len(r["bad"]) + len(r["empty"]) + len(r["wide"]) + len(r["errs"]) + len(gone) + r["noalt"]
    # links into the app written on the website and in Boot
    g = b.new_page(); g.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort()); links = {}
    for f in [*(ROOT / "src").rglob("*.html"), *(ROOT / "public" / "boot").glob("*.html"), *(ROOT / "public" / "boot").glob("*.js")]:
        for h in re.findall(r"app/(#/[A-Za-z0-9/_\-?=&%.]+)", f.read_text(encoding="utf-8", errors="ignore")): links.setdefault(h, f.name)
    g.goto(BASE + "app/"); g.wait_for_timeout(1500)
    for h, f in links.items():
        lost = g.evaluate("(h) => { history.replaceState(null,'',h); ZApp.draw(); return /isn't here any more/.test(document.querySelector('#view h1')?.textContent||''); }", h)
        if lost: print("dead link", h, "in", f); fail += 1
    print(len(links), "links into the app checked"); print("links: ok" if not fail else f"links: {fail} to fix"); sys.exit(1 if fail else 0)
