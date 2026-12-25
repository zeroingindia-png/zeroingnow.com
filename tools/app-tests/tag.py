"""The tag never argues with the page: whatever a thing's page shows is never listed as missing, and nothing says the country is missing. Every thing, in English and Hindi.
   Run with public/ served on port 8830:  python3 tools/app-tests/tag.py"""
import sys
from playwright.sync_api import sync_playwright
B = "http://localhost:8830/app/"; bad = []; ok = lambda c, m: c or bad.append(m)
with sync_playwright() as p:
    b = p.chromium.launch()
    for hi in (0, 1):
        c = b.new_context(viewport={"width": 360, "height": 760}, service_workers="block", timezone_id="Asia/Kolkata"); c.route("**/*", lambda r: r.continue_() if "localhost:8830" in r.request.url and r.request.resource_type != "image" else r.abort()); g = c.new_page(); g.on("pageerror", lambda e: bad.append(str(e)))
        if hi: c.add_init_script("localStorage.setItem('z:lang','hi')")
        g.goto(B); g.wait_for_selector(".today")
        r = g.evaluate("""async()=>{const T=(s)=>document.documentElement.lang==='hi'?(ZHI[s]||s):s,L=BootCore.LACK,out=[],Q=(t)=>t&&T(L[t]); let n=0,quiet=0;
          for(const i of ZApp.list.items){ history.replaceState({k:'x'},'','#/t/'+i.gid); ZApp.draw(); n++; const rows=Object.fromEntries([...document.querySelectorAll('.tag .tell>div')].map(d=>[d.querySelector('dt').textContent,d.querySelector('dd').textContent])), page=document.querySelector('#view').textContent, box=[...document.querySelectorAll('.box')].map(x=>x.innerText).join(' '), leave=(rows[T('It leaves out')]||'')+' '+box; const says=(k)=>leave.includes(Q(k));
            if(says('origin')) out.push(i.gid+': country listed as missing'); if(!Object.values(rows).some(v=>/India|भारत/.test(v))) out.push(i.gid+': no India on the tag');
            const near=(a,k)=>{ if(rows[T(a)]&&says(k)) out.push(i.gid+': shows '+a+' and says it is missing: '+k); }; near("Maker's town",'town'); near('How','making'); near('Craft','making'); near('Time it took','making'); near('Size','amounts'); near('Size','quantity'); near('Packed in','pack'); near('From animals','veg'); near('Care','how'); near('Care','last'); near('Founder of','credit');
            quiet += /Country of origin/.test(box); if((page.match(/Country of origin/g)||[]).length>1) out.push(i.gid+': said twice'); }
          return {n,quiet,out}}"""); ok(r["n"] > 1000, "few things"); ok(r["quiet"] > 100, f"the quiet line shows on {r['quiet']}"); bad += r["out"][:12]; bad += [f"{len(r['out'])} contradictions"] if r["out"] else []
        g.evaluate("location.hash='#/compare/vedi-kade-coastal-marigold-stripe-handloom-saree,indso-turmeric-milk-gel-with-saffron-and-honey'"); g.wait_for_timeout(300); t = g.inner_text(".cmp"); ok("country of origin" not in t and "किस देश" not in t, "compare lists the country")
print("\n".join(bad) or "tags agree with their pages: ok"); sys.exit(bool(bad))
