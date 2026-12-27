"""The browser extension, loaded for real: it reads a shop page on this computer, drops the reader's own details, and sends nothing."""
import tempfile, threading, http.server, functools, os, sys
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = tempfile.mkdtemp(); X = tempfile.mkdtemp()
page = '''<!doctype html><html lang="en"><head><title>Hand block printed cotton kurta | Example</title><script type="application/ld+json">{"@type":"Product","name":"Hand block printed cotton kurta","brand":{"name":"Example"},"material":"Cotton","offers":{"price":"1900","priceCurrency":"INR"}}</script></head><body><nav>Hello, Asha</nav><main><h1>Hand block printed cotton kurta</h1><p>\u20b91,900. MRP inclusive of all taxes. Free shipping within India. 15 day returns and exchanges.</p><p>Country of origin: India. Marketed by Example Craft Trust, Hostel Road, Jamnagar 361345, Gujarat. Customer care 98765 43210.</p><p>Fabric: hand block printed pure cotton. Wash care: hand wash separately in cold water. Size chart in inches. Net quantity: 1 kurta.</p></main></body></html>'''.replace("</body>", '<div id="nav-global-location">Deliver to Asha, Flat 9, Delhi 110001</div><input value="secret words"></body>')
open(D + "/p.html", "w").write(page); open(D + "/news.html", "w").write("<title>News</title><p>It rained in the hills today.</p>")
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
h = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=D)); threading.Thread(target=h.serve_forever, daemon=True).start(); U = f"http://127.0.0.1:{h.server_port}/"
import shutil, json
E = X + "/e"; shutil.copytree(R + "/extension", E); m = json.load(open(E + "/manifest.json")); assert m["permissions"] == ["activeTab", "scripting"] and "host_permissions" not in m, "asks for as little as it can"
m["host_permissions"] = ["http://127.0.0.1/*"]; json.dump(m, open(E + "/manifest.json", "w"))  # a test can't press the toolbar button, so only the test copy may read this one address
with sync_playwright() as p:
    try: c = p.chromium.launch_persistent_context(X + "/u", channel="chromium", headless=True, args=[f"--disable-extensions-except={E}", f"--load-extension={E}"])
    except Exception as e: print("extension: skipped, no full Chromium here"); sys.exit(0)
    out = []; c.on("request", lambda r: out.append(r.url) if not r.url.startswith(("chrome-extension:", "chrome:", U, "data:")) else 0)
    t = c.new_page(); t.goto("chrome://extensions"); i = t.evaluate("async()=>(await chrome.developerPrivate.getExtensionsInfo())[0].id")
    def run(path):
        a = c.new_page(); a.goto(U + path); q = c.new_page(); q.add_init_script("const o=chrome.tabs.query.bind(chrome.tabs);chrome.tabs.query=async()=>(await o({})).filter(t=>/127\\.0\\.0\\.1/.test(t.url)).slice(-1)"); q.set_viewport_size({"width": 380, "height": 900}); q.goto(f"chrome-extension://{i}/popup.html"); q.wait_for_function("!document.querySelector('.wait')||!/Reading/.test(document.querySelector('.wait').textContent)"); return q
    q = run("p.html"); s = q.inner_text("main"); print(s[:500]); assert "questions answered" in s and "It leaves out" in s
    assert "Asha" not in s and "110001" not in s and "secret" not in s, "nobody's address"
    q.screenshot(path=os.environ.get("SHOT", "/tmp/ext.png"), full_page=True); assert q.evaluate("document.documentElement.scrollWidth") <= 380
    n = run("news.html").inner_text("main"); assert "look like a product page" in n, n
    assert not out, out; print("extension: ok, nothing left the computer"); c.close()
