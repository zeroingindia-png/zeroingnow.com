"""The test bot: opens every Boot screen on many phones, languages, colour modes and text sizes, and reports what a
person would trip over. Run: python3 tests/ux_sweep.py (needs the app on 8798 and tests/account_server.mjs on 8795).
Finds: sideways scroll, text cut off or stacked one letter per line, small tap targets, low contrast and other axe
problems, script errors, English left on Hindi screens."""
import collections
import itertools
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright

AXE = (pathlib.Path(__file__).parent / "axe.min.js").read_text()
SIZES = [(320, 640), (360, 740), (390, 844), (430, 932), (768, 1024), (1280, 800)]
SCREENS = {
    "shop": "document.querySelector('[data-tab=find]').click()",
    "check": "document.querySelector('[data-tab=product]').click()",
    "brand": "document.querySelector('[data-tab=check]').click()",
    "more": "document.querySelector('[data-tab=more]').click()",
    "story": "document.querySelector('[data-tab=find]').click();document.querySelector('[data-story]')?.click()",
    "account": "document.querySelector('[data-tab=more]').click();document.querySelector('[data-ac=new]')?.click()",
    "result": "RESULT",
}
PAGES = ["brands/", "brands/sadhna.html", "guides/", "how.html"]
PROBE = """() => { const out=[]; const vis=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'&&c.opacity!=='0'};
 const W=document.documentElement; if(W.scrollWidth>innerWidth+1){ let who=''; for(const e of document.body.querySelectorAll('*')){const r=e.getBoundingClientRect(); if(r.right>innerWidth+1&&vis(e)&&!e.closest('.chips,.qsort,.sr-rail,.minis')){who=e.tagName+'.'+(e.className.baseVal??e.className)+'#'+e.id;break}} out.push(['sideways scroll',who]); }
 for(const e of document.querySelectorAll('button,a,label,b,span,p,h1,h2,h3,dd,dt')){ if(!vis(e)||e.children.length) continue; const t=e.textContent.trim(); if(t.length<4) continue; const r=e.getBoundingClientRect(), fs=parseFloat(getComputedStyle(e).fontSize);
   if(r.width<fs*1.6&&r.height>fs*3) out.push(['letters stacked',t.slice(0,30)]);
   if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow==='hidden'&&getComputedStyle(e).textOverflow!=='ellipsis'&&e.clientWidth>4) out.push(['text cut off',t.slice(0,40)]); }
 for(const e of document.querySelectorAll('button,a.btn,select,summary,input:not([type=hidden])')){ if(!vis(e)||e.closest('.rv-hp')||e.classList.contains('rv-hp')) continue; const r=((/checkbox|radio/.test(e.type)&&e.closest('label'))||e).getBoundingClientRect(); if(r.height<32||r.width<24) out.push(['small tap target',(e.id||e.className||e.textContent).toString().slice(0,30)+' '+Math.round(r.width)+'x'+Math.round(r.height)]); }
 return out; }"""


def main():
    found = collections.Counter()
    where = {}
    runs = 0

    def note(kind, what, ctx):
        found[(kind, what)] += 1
        where.setdefault((kind, what), ctx)

    with sync_playwright() as p:
        b = p.chromium.launch()
        combos = [(s, "en", "light", 1) for s in SIZES] + [(SIZES[i], "hi", "light", 1) for i in (0, 1, 2, 5)] + [(SIZES[i], "en", "dark", 1) for i in (1, 5)] + [((390, 844), "hi", "dark", 1), ((360, 740), "en", "light", 1.3)]
        for (size, lang, mode, zoom) in combos:
            c = b.new_context(viewport={"width": size[0], "height": size[1]}, is_mobile=size[0] < 700, has_touch=size[0] < 700, color_scheme=mode, reduced_motion="reduce", bypass_csp=True)
            c.add_init_script("Object.defineProperty(window,'BOOT_ENGINE',{value:'http://localhost:8795',writable:false});try{localStorage.setItem('z:consent','no');localStorage.setItem('boot:lang','%s')}catch(e){}" % lang)
            pg = c.new_page()
            pg.set_default_timeout(15000)
            ctx = [f"{size[0]}px {lang} {mode} x{zoom}", ""]
            pg.on("pageerror", lambda e, ctx=ctx: note("script error", str(e)[:120], " ".join(ctx)))
            for name, act in itertools.chain(SCREENS.items(), ((u, None) for u in PAGES)):
                runs += 1
                ctx[1] = name
                pg.goto("http://localhost:8798/" + (name if act is None else "?nointake=1"))
                pg.wait_for_timeout(500)
                if zoom != 1:
                    pg.add_style_tag(content=f"html{{font-size:{zoom * 100}%}}")
                if act == "RESULT":
                    pg.evaluate("localStorage.setItem('boot:device','sweep-'+Math.random().toString(36).slice(2)+'-0123456789')")
                    pg.reload()
                    pg.wait_for_timeout(400)
                    pg.evaluate("document.querySelector('[data-tab=product]').click()")
                    pg.fill("#purl", "https://haldi.example.in/p/gel")
                    pg.click("#pgo")
                    pg.wait_for_selector("#presult:not(.hidden)")
                elif act:
                    pg.evaluate(act)
                pg.wait_for_timeout(350)
                for kind, what in pg.evaluate(PROBE):
                    note(kind, what, " ".join(ctx))
                pg.evaluate(AXE + ";0")
                res = pg.evaluate("axe.run(document,{resultTypes:['violations'],runOnly:['wcag2a','wcag2aa','wcag21aa']}).then(r=>r.violations.map(v=>[v.id,v.nodes.slice(0,4).map(n=>n.target.join(' ')+(v.id==='color-contrast'?' '+(n.any[0]?.data?.contrastRatio||''):''))]))")
                for vid, nodes in res:
                    for n in nodes:
                        note("axe " + vid, n[:90], " ".join(ctx))
                if lang == "hi" and act:
                    left = pg.evaluate("""() => [...document.querySelectorAll('.view.on *, dialog[open] *, .tabs *')].filter(e=>!e.children.length&&e.offsetParent&&!e.closest('[data-noi18n],[lang=en],.item .n,.item .w,.item .b,.sr-c,.sr-d,.q,blockquote,code,.pr,#presult,option,.dr,.frow')).map(e=>e.textContent.trim()).filter(t=>/^[A-Za-z][A-Za-z ,.'’&-]{11,}$/.test(t)&&!/Boot|Zeroing|Indso/.test(t))""")
                    for t in set(left):
                        note("English on Hindi screen", t[:80], " ".join(ctx))
            c.close()
        b.close()
    print(f"{runs} runs, {len(found)} different problems")
    for (kind, what), n in sorted(found.items(), key=lambda x: (x[0][0], -x[1])):
        print(f"  {kind:26} x{n:<4} {what}   [{where[(kind, what)]}]")
    pathlib.Path("/tmp/ux_sweep.json").write_text(json.dumps([[*k, n, where[k]] for k, n in found.items()], indent=1))
    return 1 if any(k[0] in {"script error", "sideways scroll", "letters stacked"} for k in found) else 0


if __name__ == "__main__":
    sys.exit(main())
