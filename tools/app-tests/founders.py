"""100 made-up founders, each with one real question, start at the app's front page. The answer must be two taps away.
   25 questions x phone or computer x English or Hindi. This checks our pages; it does not replace asking real founders.
   Run: python3 tools/app-tests/founders.py   (needs a server on 8830 for public/)"""
import re, sys
from playwright.sync_api import sync_playwright
B = "http://localhost:8830/"
# question, the link they would look for in the footer, what the page must say (English source text)
ASK = [
 ("How do I get my brand listed?", "../join.html", r"apply|application"),
 ("How long before you answer me?", "../join.html", r"14 days"),
 ("What does it cost me to be listed?", "../join.html", r"Listing is free"),
 ("What standard will I be read against?", "../standards.html", r"Made in India"),
 ("How is my page graded?", "../boot/how.html#gold", r"Tells you a lot"),
 ("Can I pay for a better grade?", "../boot/how.html#gold", r"Nobody can pay"),
 ("Can I check my own page first?", "../boot/#check", r"brand"),
 ("Your bot read my page wrongly. What now?", "../legal.html#app", r"appeal"),
 ("I want my page corrected or taken off.", "../legal.html#app", r"take you off"),
 ("You used my picture. Remove it.", "../legal.html#terms", r"72 hours"),
 ("Who takes the buyer's money?", "../buying.html#pay", r"brand's own checkout"),
 ("Who sends the parcel?", "../buying.html", r"packs the parcel"),
 ("Who handles returns?", "../buying.html#returns", r"Full policy"),
 ("A buyer says something is broken. Who answers?", "../buying.html", r"Write to the brand first"),
 ("Who do I complain to about Zeroing?", "../legal.html#grievance", r"Grievance officer"),
 ("What do you keep about me?", "../legal.html#privacy", r"What we collect"),
 ("Do you sell my details?", "../legal.html#privacy", r"do not sell"),
 ("Can I work with creators through you?", "../boot/creators.html", r"creator"),
 ("I need a workshop to make this.", "../boot/workshops.html", r"workshop"),
 ("Can I take big orders?", "#/bulk", r"orders|makers"),
 ("Where does startup money really come from?", "../funding-guide.html", r"Seed Fund"),
 ("What went wrong for your own brand?", "../playbooks.html", r"Indso"),
 ("How do people find my things here?", "#/how", r"tag|shelf|shelves|search"),
 ("A customer cheated me online.", "../boot/help.html", r"1930"),
 ("How do I write to a person?", "../contact.html", r"Write|email"),
]
bad = []
with sync_playwright() as p:
    b = p.chromium.launch(); n = 0
    for w, h, hi in ((390, 844, 0), (1280, 800, 0), (360, 740, 1), (1440, 900, 1)):
        c = b.new_context(viewport={"width": w, "height": h}, service_workers="block"); g = c.new_page(); g.route(lambda u: "localhost" not in u, lambda r: r.abort())
        errs = []; g.on("pageerror", lambda e: errs.append(str(e)[:120]))
        for q, link, must in ASK:
            n += 1; g.goto("about:blank"); g.goto(B + "app/#/"); g.wait_for_selector("#foot details")
            if hi and g.locator("html").get_attribute("lang") != "hi": g.locator("#foot [data-act=lang]").click(); g.wait_for_function("document.documentElement.lang==='hi'")
            a = g.locator(f'#foot a[href="{link}"], #foot a[href$="{link.replace("../", "/")}"]').first
            if not a.count(): bad.append(f"{w} {q}: no link {link}"); continue
            if not a.is_visible(): a.evaluate("e => e.closest('details').querySelector('summary').click()")   # tap one: open the list
            box = a.bounding_box(); tall = box and box["height"]
            if w < 760 and (not tall or tall < 40): bad.append(f"{w} {q}: link too small to tap ({tall})")
            a.click(); g.wait_for_timeout(350); g.wait_for_load_state("domcontentloaded")
            if link.startswith("#"): g.wait_for_timeout(300)
            if g.evaluate("document.documentElement.scrollWidth - innerWidth") > 1: bad.append(f"{w} {q}: page scrolls sideways")
            text = g.evaluate("document.body.innerText") if not hi else "hindi:" + str(len(g.evaluate("document.querySelector('main').innerText")))
            if hi:
                if int(text.split(":")[1]) < 60: bad.append(f"{w} hi {q}: page is empty")
            elif not re.search(must, text, re.I): bad.append(f"{w} {q}: {g.url} does not say /{must}/")
            if errs: bad.append(f"{w} {q}: {errs[0]}"); errs.clear()
    b.close()
print(f"{n} founders asked."); [print(" -", x) for x in bad]; print(len(bad), "to fix"); sys.exit(1 if bad else 0)
