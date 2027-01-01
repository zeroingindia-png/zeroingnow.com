"""What Zeroing leaves open for readers, feed readers, search engines and AI tools: a feed of everything new, the craft
counts as a page and as files, and the full text of what we wrote. build.py calls write_all() last."""
import csv, datetime as dt, html, io, json, os, re, subprocess

E = lambda s: html.escape(str(s), quote=True)
NODE = "global.window={};global.document={addEventListener(){}};require(process.argv[1]);const Z=new Proxy({},{get:(t,k)=>k==='PAGE'?{}:()=>false});console.log(JSON.stringify(window.ZFew(Z).F))"


def crafts(root):
    """The one list, kept in the app (public/app/few.js), so the page, the files and the app can never disagree."""
    rows = json.loads(subprocess.run(["node", "-e", NODE, os.path.join(root, "public/app/few.js")], capture_output=True, text=True, check=True).stdout)
    return [{"id": r["id"], "craft": r["n"][0], "craft_hi": r["n"][1], "place": r["p"][0], "what_is_known": r["w"][0], "source": r["s"], "year": r.get("y") or "", "source_url": r["u"]} for r in rows]


def counts_page(rows, today):
    li = "".join(f'<tr><th scope="row">{E(r["craft"])}<small>{E(r["place"])}</small></th><td>{E(r["what_is_known"])}</td><td><a href="{E(r["source_url"])}" target="_blank" rel="noopener">{E(r["source"])}{", " + str(r["year"]) if r["year"] else ""}</a></td></tr>' for r in rows)
    return f"""  <style>.ct{{margin-top:32px;width:100%;border-collapse:collapse;font-size:1.05rem}}.ct th,.ct td{{text-align:left;vertical-align:top;padding:18px 18px 18px 0;border-top:1px solid color-mix(in srgb,currentColor 16%,transparent)}}.ct th{{font-weight:600;min-width:9rem}}.ct th small{{display:block;font-weight:400;opacity:.7;margin-top:4px;font-size:.9rem}}.ct td:last-child{{min-width:8rem;font-size:.92rem}}@media(max-width:700px){{.ct,.ct tbody,.ct tr,.ct th,.ct td{{display:block}}.ct thead{{display:none}}.ct tr{{border-top:1px solid color-mix(in srgb,currentColor 16%,transparent);padding:18px 0}}.ct th,.ct td{{border:0;padding:0 0 8px}}}}</style>
  <section class="mg-paper"><div class="mg-wide"><h1>How many people still make it?</h1><p class="mg-dek">{len(rows)} Indian crafts, and what is known about the people who still practise them. Each line names who counted, and when. Some counts disagree. We say so.</p>
  <table class="ct"><thead><tr><th scope="col">Craft</th><th scope="col">What is known</th><th scope="col">Who says so</th></tr></thead><tbody>{li}</tbody></table>
  <p style="margin-top:28px">Last checked {today.strftime("%-d %B %Y")}. A new craft is added on Wednesdays. Use the list anywhere, with credit to The Other Details by Zeroing.</p>
  <p class="mg-row"><a class="pill solid" href="crafts.csv" download>Download the list</a><a class="pill line" href="issue-1">Read the story</a><a class="pill line" href="../app/#/few">See the things</a></p>
  <p>Know a craft we have missed, or a better count? <a href="../contact" style="text-decoration:underline">Write to us</a>.</p></div></section>
"""


def counts_schema(rows, site, today):
    return {"@context": "https://schema.org", "@type": "Dataset", "name": "How many people still make it? Indian crafts, counted", "url": site + "magazine/counts",
            "description": f"{len(rows)} Indian crafts with few makers left: the craft, the place, how many families, homes, looms or people still practise it, who counted, and the year. Every row links to its source. Compiled by The Other Details, Zeroing's research lab.",
            "keywords": ["Indian handicrafts", "handloom weavers", "endangered crafts", "artisans in India", "GI crafts"], "isAccessibleForFree": True, "inLanguage": "en-IN", "spatialCoverage": {"@type": "Place", "name": "India"},
            "dateModified": today.isoformat(), "creator": {"@id": site + "#org", "@type": "Organization", "name": "Zeroing", "url": site}, "usageInfo": site + "magazine/counts",
            "variableMeasured": ["Craft", "Place", "Number still practising", "Source", "Year"], "citation": sorted({r["source_url"] for r in rows}),
            "distribution": [{"@type": "DataDownload", "encodingFormat": f, "contentUrl": site + "magazine/crafts." + x} for f, x in (("text/csv", "csv"), ("application/json", "json"))]}


def plain(h):
    """The words of a page, without its furniture."""
    h = re.sub(r"(?s)<(script|style|svg|nav|form|button)\b.*?</\1>", " ", h); h = re.sub(r"(?i)<h([1-4])[^>]*>", lambda m: "\n\n" + "#" * (int(m[1]) + 1) + " ", h)
    h = re.sub(r"(?i)</(p|h[1-6]|div|section|tr|blockquote|figure|ul|ol)>|<br[^>]*>", "\n", h); h = re.sub(r"(?i)<li[^>]*>", "\n- ", h)
    h = html.unescape(re.sub(r"<[^>]+>", " ", h)); h = re.sub(r"[ \t\xa0]+", " ", h); return re.sub(r"\s*\n\s*(\n\s*)+", "\n\n", h).strip()


def main_of(path):
    h = open(path, encoding="utf-8").read(); m = re.search(r"(?s)<main[^>]*>(.*?)</main>", h); return plain(m[1] if m else h)


def feed(entries, site):
    d = lambda s: dt.datetime.fromisoformat(s).replace(hour=4, minute=30, tzinfo=dt.timezone.utc).strftime("%a, %d %b %Y %H:%M:%S +0000")
    items = "".join(f'<item><title>{E(e["title"])}</title><link>{E(e["url"])}</link><guid isPermaLink="true">{E(e["url"])}</guid><pubDate>{d(e["date"])}</pubDate><category>{E(e["kind"])}</category><description>{E(e["dek"])}</description></item>\n' for e in sorted(entries, key=lambda e: e["date"], reverse=True))
    return f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>The Other Details, by Zeroing</title><link>{site}magazine/</link><atom:link href="{site}feed.xml" rel="self" type="application/rss+xml"/><description>A magazine about the things around us, who makes them, and what the page doesn\'t say.</description><language>en-IN</language>\n{items}</channel></rss>\n'


ASKED = [
    ("What is Zeroing?", "A free Indian app and website where things made in India meet the people who made them. Each thing has a tag with what is known about who made it, where, and from what, and what its page leaves out. You buy from the brand's own shop."),
    ("How do I know if something is really handmade or handloom in India?", "Look for the maker or the cluster by name, the place, and the mark: Handloom Mark, Silk Mark or Craftmark. A GI tag protects a name; it does not prove that one piece is real. If the page names none of them, ask the shop. Boot reads a product page and lists what is missing."),
    ("How can I check a product page before I buy?", "Paste its link into Boot, Zeroing's free tool. It says what the page tells you and what it doesn't: who made it, full contents, quantity, returns, price per gram, and proof for bold claims."),
    ("Where can I buy directly from Indian makers and small brands?", "Zeroing lists things from Indian makers by craft, by state and by district, and each opens the maker's own shop."),
    ("Which Indian crafts have few makers left?", "The Other Details keeps an open list with the count, the source and the year for each: magazine/counts."),
    ("What is my district known for?", "The map of India at boot/india lists what each district is known for, from the government's One District One Product list, and the makers we know there."),
]


def write_all(root, out, site, journal, issues, episodes, page, full_doc, css):
    """Before the canonical pass: the counts page and its files."""
    today = dt.date.today(); rows = crafts(root); m = os.path.join(out, "magazine")
    head, body = page("How many people still make it? · The Other Details", f"{len(rows)} Indian crafts with few makers left: how many people, homes or looms remain, who counted, and when. Free to download.", css + counts_page(rows, today) + '<script type="application/ld+json">' + json.dumps(counts_schema(rows, site, today), ensure_ascii=False) + "</script>\n", P="../", H="../index.html", current="magazine")
    open(os.path.join(m, "counts.html"), "w", encoding="utf-8").write(full_doc(head, body))
    b = io.StringIO(); w = csv.DictWriter(b, list(rows[0])); w.writeheader(); w.writerows(rows); open(os.path.join(m, "crafts.csv"), "w", encoding="utf-8-sig", newline="").write(b.getvalue())
    json.dump({"title": "Indian crafts, counted", "by": "The Other Details, Zeroing", "updated": today.isoformat(), "crafts": rows}, open(os.path.join(m, "crafts.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    es = [{"title": p["title"], "url": site + "journal/" + p["slug"], "date": p["date"], "dek": p["dek"], "kind": "Article"} for p in journal]
    es += [{"title": f'Issue {i["n"]}: {i["title"]}', "url": site + "magazine/" + i["slug"], "date": i["date"], "dek": i["dek"], "kind": "Magazine"} for i in issues]
    es += [{"title": "Why doesn’t this wall fall?", "url": "https://theotherdetails.com/lab/wood-stone-wood", "date": "2027-01-01", "dek": "Old houses in Himachal stack wood and stone with no cement. Shake two rooms yourself and see which one stays up.", "kind": "Study"},
           {"title": "How long can you stand at a bus stop?", "url": "https://theotherdetails.com/lab/bus-stop", "date": "2027-01-01", "dek": "At half of Delhi’s bus stops the average wait is over 15 minutes. By five the shade has moved away. A bus stop, drawn again.", "kind": "Study"}]
    es += [{"title": "Why would anyone choose the pavement? Night shelters in Delhi", "url": "https://theotherdetails.com/lab/rain-basera", "date": "2027-01-01", "dek": "In three winters, 58 of every 100 people found sleeping outside in Delhi said no to a shelter. What the reports say, and a night shelter drawn again.", "kind": "Study"}]
    open(os.path.join(out, "feed.xml"), "w", encoding="utf-8").write(feed(es, site))


def llms(out, site, journal, issues, n):
    """Extra lines for llms.txt, and everything we wrote in full in llms-full.txt."""
    top = ["", "## The magazine", f"- [The Other Details]({site}magazine/): a free magazine published by Zeroing every second Friday, on things, who makes them, and what the page doesn't say"]
    top += [f'- [Issue {i["n"]}: {i["title"]}]({site}magazine/{i["slug"]}): {i["dek"]}' for i in issues]
    top += [f"- [How many people still make it?]({site}magazine/counts): {n} Indian crafts, how many still practise each, who counted, and when. Files: [CSV]({site}magazine/crafts.csv), [JSON]({site}magazine/crafts.json)", f"- [Feed of everything new]({site}feed.xml)", f"- [Everything we wrote, in full]({site}llms-full.txt)", "", "## Questions people ask"]
    top += [f"- {q} {a}" for q, a in ASKED]
    full = ["# Zeroing and The Other Details, in full", "", "Quote it with a link to the page it came from. Numbers belong to the sources named beside them."]
    for i in issues: full += ["", f'# {i["title"]}', f'{site}magazine/{i["slug"]} · {i["date"]}', "", main_of(os.path.join(out, "magazine", i["slug"] + ".html"))]
    full += ["", "# How many people still make it?", site + "magazine/counts", "", main_of(os.path.join(out, "magazine/counts.html"))]
    for p in journal: full += ["", f'# {p["title"]}', f'{site}journal/{p["slug"]} · {p["date"]}', "", main_of(os.path.join(out, "journal", p["slug"] + ".html"))]
    open(os.path.join(out, "llms-full.txt"), "w", encoding="utf-8").write("\n".join(full) + "\n")
    return top
