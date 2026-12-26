"""Hostile words everywhere: every answer from the engine, every catalogue entry and everything kept in the browser carries code. None of it may become a tag or a script link."""
import json, pathlib, re, subprocess, sys, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; APP = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
P = "\"'><img src=x onerror=\"window.__x=1\">"; J = "javascript:window.__x=2"; bad = []; seen = set()
URLISH = re.compile(r"(^|_)(url|link|image|img|website|check_at|check_demand|src|href|standard|photo)$")
def poison(v, k=""):
    if isinstance(v, dict): return {a: poison(b, a) for a, b in v.items()}
    if isinstance(v, list): return [poison(x, k) for x in v]
    if isinstance(v, str): return J if URLISH.search(k) else v + P if k not in KEEP else v
    return v
KEEP = {"key", "status", "kind", "category", "gid", "id", "created", "until", "seen", "added", "code", "topic", "platform", "takes", "pay", "last", "checked", "on", "by_date", "need_code", "image_kind", "confidence", "brand"}
prod = json.loads((ROOT / "tests/fixtures/product.json").read_text()); now = "2026-12-24"
card = {"handle": "a", "platform": "instagram", "cats": ["Skincare"], "city": "Pune", "langs": ["Hindi"], "band": "Under 1,000", "takes": "paid", "rate": 500, "about": "hello", "note": "note", "code": "BOOT-ABC", "status": "live"}
shop = {"name": "W", "link": "w.in", "kind": "site", "crafts": ["Handloom"], "city": "Pune", "moq": "20", "lead": 5, "sample": 100, "licence": "L1", "about": "hi", "code": "BOOT-X", "status": "live", "price": 10, "note": "n"}
job = {"id": 1, "brand": "B", "site": "b.in", "title": "A title here", "need": "need", "craft": "Handloom", "qty": "20", "budget": 10, "by": "2027-02-01", "named": True, "until": "2027-02-01", "status": "open", "answers": [shop]}
brief = {"id": 1, "brand": "B", "site": "b.in", "title": "A title", "need": "n", "cat": "Skincare", "city": "Pune", "lang": "Hindi", "pay": "paid", "amount": 500, "until": "2027-02-01", "status": "open", "interested": [card]}
crit = [{"key": "value", "label": "Worth", "hint": "h", "weight": 1, "avg": 4, "n": 4}]
review = {"id": 1, "kind": "review", "stars": 4, "scores": {"value": 4}, "ctx": {"type": "Oily", "again": "yes"}, "body": "text", "name": "Asha", "role": "shopper", "flags": ["link_removed"], "helpful": 2, "reply": json.dumps({"text": "thanks" + P, "host": "b.in" + P, "at": now}), "created": now}
ask = {"id": 1, "name": "A", "role": "Shopper", "text": "words", "helped": 1, "created": now, "topic": "Buying", "title": "T", "answers": [{"id": 2, "name": "B", "role": "Brand", "text": "t", "helped": 0, "created": now}]}
plist = {"id": "abcdefgh", "by": "A", "title": "T", "note": "N", "items": [], "follows": 5, "on": now, "status": "live"}
R = {"product": prod, "check": {"url": "https://a.in", "audit": {"findings": [{"severity": "high", "finding": "f", "fix": "x"}]}, "claims": [{"phrase": "p", "context": "c", "proof_needed": "n"}], "checked": now}, "ask": {"skill": "s", "picked": "matched", "answer": "1. a\n**b** [c](javascript:window.__x=3)"},
 "keywords": {"seed": "s", "ideas": ["a", "b"], "check_demand": "u"}, "lens": {"seen": {"item": "cup", "category": "Home", "colours": ["red"], "material": "clay", "craft": "c", "brand": "b", "kind": "product", "name": "n", "link": "l", "price": "9", "label_text": "words", "confidence": "high"}, "search": "cup", "label": prod.get("label"), "link": "l"},
 "reviews": {"item": "i", "form": {"criteria": crit, "context": [["used", "Used it for", ["1 week"]]] and [{"key": "used_for", "label": "Used", "options": ["1 week"]}]}, "trust": {"score": 4, "ratings": 4, "complaints": 1, "criteria": crit, "would_again": 80, "by_type": [{"group": "Oily", "avg": 4, "n": 3}], "over_time": [{"group": "1 week", "avg": 4, "n": 3}], "category": "Home", "note": "n"}, "reviews": [review], "rules": "r"},
 "top": {"category": "Home", "top": [{"item": "guide:x", "score": 4, "ratings": 4, "complaints": 0, "would_again": 90}, {"item": "url:a.in/x", "score": 4, "ratings": 4}], "note": "n"}, "needs": {"answers": 2, "who": [{"v": "a", "n": 1}]}, "checked": {"things": [{"url": "u", "name": "n", "brand": "b", "price": 5, "image": "i", "told": "4/9", "last": now}] * 3, "note": "n"},
 "account/me": {"account": {"kind": "brand", "name": "N", "site": "b.in", "since": now, "email": "a@b.in", "phone": "+91", "proven": True, "staff": True}, "codes": True, "google": ""}, "creators/list": {"creators": [card]}, "creators/briefs": {"briefs": [brief]}, "creators/mine": {"creator": card, "briefs": [brief], "sent": []}, "creators/review": {"pending": [card]},
 "workshops/list": {"workshops": [shop]}, "workshops/jobs": {"jobs": [job]}, "workshops/mine": {"workshop": shop, "jobs": [job], "answered": []}, "workshops/review": {"pending": [shop]}, "help/list": {"asks": [ask]}, "help/mine": {"asks": [1], "replies": [2]}, "help/read": {"code": "HELP-ABCDEFGH", "kind": "An order", "about": "b", "status": "open", "created": now, "notes": [{"side": "us", "text": "t", "created": now}]}, "help/desk": {"open": [], "held": []},
 "lists/list": {"lists": [plist]}, "lists/mine": {"lists": [plist]}, "lists/one": {"list": plist}, "you/load": {"about": {"town": "T", "shops": ["me"], "likes": ["home"], "budget": 5, "looking": "l"}, "things": None}, "verify/start": {"host": "b.in", "code": "boot-verify-1", "verified": False}, "want": {"counted": True, "n": 3}}
SAVED = [{"k": "a.in/x", "url": J, "name": "N" + P, "brand": "B" + P, "price": 5, "at": now, "image": J}]
KEPT = {"boot:saved": SAVED, "boot:lists": {"x" + P: ["a.in/x"], "l": [{"n": P}]}, "zeroing:want": {P: 1}, "zeroing:follow": ["abcdefgh", P], "zeroing:care": {"on": [P], "from": P, "max": P, "d": P}, "zeroing:orders": [{"b": "Indso", "d": P, "p": P, "l": [{"g": P, "n": P}]}], "zeroing:bag": [{"g": P, "n": P}], "zeroing:checkout": {"b": "Indso", "l": [], "d": P}, "zeroing:promise": {"text": P, "name": P}, "zeroing:ideas": [P, {"t": P}], "zeroing:seen": [P], "boot:help": [P, {"code": P, "kind": P}], "boot:brandhost": P, "boot:token": "t" * 30}
def look(g, where):
    try: g.wait_for_load_state("domcontentloaded", timeout=4000)
    except Exception: pass
    try: r = g.evaluate("()=>({x:window.__x||0,i:[...document.querySelectorAll('img[src=\"x\"]')].map(e=>e.parentElement.outerHTML.slice(0,220)),a:[...document.querySelectorAll('a[href^=\"javascript\" i],iframe[src^=\"javascript\" i],form[action^=\"javascript\" i]')].map(e=>e.outerHTML.slice(0,200))})")
    except Exception: return  # the page moved on
    for k in ("i", "a"):
        for h in r[k]:
            if h[:90] not in seen: seen.add(h[:90]); bad.append(f"{where} {k}: {h}")
    if r["x"]: bad.append(f"{where}: code ran ({r['x']})")
def poisoned(path):
    d = json.loads(path.read_text()); L = d.get("items") or d.get("brands") or d
    if isinstance(L, list):
        for i, x in enumerate(L[:400]):
            for k in ("why", "about", "n", "makes", "only", "story", "craft", "place", "owner", "linked", "img", "image"):
                if isinstance(x.get(k), str): x[k] = x[k] + P
            if isinstance(x.get("w"), dict): x["w"] = {k: v + P if isinstance(v, str) else v for k, v in x["w"].items()}
            if "name" in x and "category" in x and "url" in x and i % 3 == 0: x["name"] += P
    return json.dumps(d)
srv = subprocess.Popen(["python3", "tests/serve.py", "8798"], cwd=ROOT); web = APP and subprocess.Popen(["python3", "-m", "http.server", "8831", "--bind", "127.0.0.1", "-d", str(APP)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.2)
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        def page(keep):
            c = b.new_context(viewport={"width": 390, "height": 900}, service_workers="block", bypass_csp=True); g = c.new_page()
            def way(r):
                u = r.request.url; q = u.split("?")[0]
                if "/api/" in u:
                    if r.request.method == "OPTIONS": return r.fulfill(status=204, headers={"access-control-allow-origin": "*", "access-control-allow-headers": "*"})
                    return r.fulfill(json=poison(R.get(q.split("/api/")[1], {"saved": True, "note": "n"})), headers={"access-control-allow-origin": "*"})
                if "127.0.0.1" not in u and "localhost" not in u: return r.abort()
                if q.endswith(("catalog.json", "brands.json")): return r.fulfill(body=poisoned((APP / "boot" if ":8831" in u else ROOT / "app") / q.split("/boot/")[-1].split("8798/")[-1]), content_type="application/json")
                r.continue_()
            c.route("**/*", way)
            c.add_init_script("try{" + "".join(f"localStorage.getItem({json.dumps(k)})===null&&localStorage.setItem({json.dumps(k)},{json.dumps(json.dumps(v) if not isinstance(v, str) else v)});" for k, v in KEPT.items() if keep) + "localStorage.setItem('z:consent','no')}catch(e){}"); return c, g
        for keep in (False, True):
            c, g = page(keep)
            for path in ["index.html", "index.html?q=" + P, "index.html#saved", "help.html", "bought.html", "creators.html", "workshops.html", "how.html", "sale.html", "twelve.html", "look.html", "links.html"]:
                try: g.goto("http://localhost:8798/" + path, wait_until="domcontentloaded"); g.wait_for_timeout(1100)
                except Exception as e: bad.append(f"{path}: {str(e)[:80]}"); continue
                look(g, path)
                for s in g.evaluate("[...document.querySelectorAll('button,summary,[role=tab]')].filter(e=>e.checkVisibility()&&!/delete|remove|sign out/i.test(e.textContent)).map((e,i)=>(e.dataset.fz=i,i))")[:45]:
                    try: g.locator(f"[data-fz='{s}']").first.click(timeout=350, no_wait_after=True)
                    except Exception: pass
                    if s % 9 == 0: look(g, path + " after a press")
                look(g, path + " after pressing")
            g.goto("http://localhost:8798/index.html"); g.wait_for_timeout(600)
            for box, go in (("#purl", "#pgo"), ("#fxurl", "#fxgo"), ("#url", "#go")):
                if g.locator(box).count():
                    g.evaluate("([b,s])=>{const e=document.querySelector(b);e.value='https://a.in/products/x';e.closest('form')?.requestSubmit()}", [box, go]); g.wait_for_timeout(900); look(g, "form " + box)
            c.close()
            if APP:
                c, g = page(keep)
                for h in ["#/", "#/store", "#/store?a=1", "#/find", "#/find?q=" + P, "#/shop", "#/makers", "#/saved", "#/lists", "#/list/abcdefgh", "#/list/x", "#/checked", "#/bulk", "#/compare", "#/choose", "#/you", "#/me", "#/bag", "#/orders", "#/promise", "#/crafts", "#/craft", "#/time", "#/slow", "#/how", "#/trial", "#/join", "#/m/kumbhi-kagaz", "#/m/indso", "#/m/" + P, "#/t/kumbhi-kagaz-water-hyacinth-journal", "#/t/" + P]:
                    g.goto("http://127.0.0.1:8831/app/" + h); g.reload() if h == "#/" else None; g.wait_for_timeout(450); look(g, h)
                    for s in g.evaluate("[...document.querySelectorAll('#view button,#view summary')].filter(e=>e.checkVisibility()).slice(0,14).map((e,i)=>(e.dataset.fz=i,i))"):
                        try: g.locator(f"[data-fz='{s}']").first.click(timeout=250, no_wait_after=True)
                        except Exception: pass
                    look(g, h + " after pressing")
                c.close()
        b.close()
finally:
    srv.kill(); web and web.kill()
print("\n".join(dict.fromkeys(bad)) or "hostile words: ok"); sys.exit(bool(bad))
