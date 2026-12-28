"""The magazine's small pictures, made from each issue's real cover: door-<issue>.webp for the front page, Boot and the app, and share-<issue>.jpg for a link sent on WhatsApp.
Run after changing a cover or a title: python3 tools/doors.py      build.py stops if you forget.   Needs: pip install pillow playwright"""
import base64, hashlib, html, json, os, pathlib, sys
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[1]; sys.path.insert(0, str(ROOT)); os.chdir(ROOT)
import build
M = ROOT / "public/magazine"; REC = ROOT / "src/magazine/doors-made.json"
uri = lambda p, kind: f"data:{kind};base64," + base64.b64encode(p.read_bytes()).decode()
F = ROOT / "public/fonts"; HERE = hashlib.sha256(pathlib.Path(__file__).read_bytes()).hexdigest()[:8]
CSS = "".join(f"@font-face{{font-family:{n};src:url({uri(F / f, 'font/woff2')})}}" for n, f in (("Bric", "bricolage.woff2"), ("Anek", "anek-latin.woff2")))


def main():
    from playwright.sync_api import sync_playwright
    made = json.loads(REC.read_text()) if REC.exists() else {}
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={"width": 1200, "height": 630})
        for i in build.EVERY_ISSUE:
            now = {"cover": build.sha(i["cover"]), "title": i["title"], "maker": HERE}; door, share = M / "img" / f"door-{i['slug']}.webp", M / "img" / f"share-{i['slug']}.jpg"
            if made.get(i["slug"]) == now and door.exists() and share.exists(): continue
            im = Image.open(M / i["cover"]).convert("RGB"); w, h = im.size; im.crop((0, 0, w, min(h, round(w * 1.3)))).resize((560, 728), Image.LANCZOS).save(door, quality=82, method=6)
            g.set_content(f"<style>{CSS}*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;background:#f6f1e7;color:#1d1b18;display:grid;grid-template-columns:1fr 485px;overflow:hidden}}.w{{padding:72px 56px 64px 72px;display:flex;flex-direction:column}}.l{{width:360px;height:auto}}h1{{font:600 74px/1.04 Bric;letter-spacing:-.025em;margin:auto 0;text-wrap:balance}}p{{font:400 27px/1.4 Anek;color:#5c564c}}.c{{width:485px;height:630px;object-fit:cover}}</style><div class=w><img class=l src='{uri(M / 'img/tod-ink.webp', 'image/webp')}'><h1>{html.escape(i['title'])}</h1><p>Issue {i['n']} &nbsp;·&nbsp; Free to read</p></div><img class=c src='{uri(door, 'image/webp')}'>")
            g.evaluate("document.fonts.ready"); g.wait_for_timeout(250); g.screenshot(path=str(share), type="jpeg", quality=86); made[i["slug"]] = now; print("made", i["slug"])
        b.close()
    REC.write_text(json.dumps(made, ensure_ascii=False, indent=1) + "\n")


if __name__ == "__main__": main()
