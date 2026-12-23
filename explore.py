"""The Explore page: every number on it is counted here, at build time, from the two lists Boot itself uses.

    boot/brands/brands.json   every brand in the directory
    boot/catalog.json         every product on the shelves

Boot's files ship in this same repo, so each publish rebuilds the page with today's counts. There is no script on the
page to do it again: a phone on a slow line should not download the whole catalogue to refresh a number.
Try it alone:  python3 explore.py   (prints the counts and writes /tmp/explore-body.html)
"""
import html, json, os
from urllib.parse import urlencode

ROOT = os.path.dirname(os.path.abspath(__file__))
BOOT = os.path.join(ROOT, "public", "boot")
E = html.escape

# name in Boot's lists, what is on the shelf, icon
SHELVES = [
    ("Clothing", "Kurtas, saris, shirts and dresses",
     '<path d="M9 3.5 12 6l3-2.5 4.5 3-1.8 3.5-1.7-.8V20.5H8V9.2l-1.7.8L4.5 6.5z"/><path d="M12 6v4"/>'),
    ("Home", "Linen, brass, ceramics and lamps",
     '<path d="M9 3.5h6"/><path d="M10 3.5v3.2c-2.6 1.3-4 3.7-4 6.8 0 3.8 2.7 7 6 7s6-3.2 6-7c0-3.1-1.4-5.5-4-6.8V3.5"/><path d="M7 13.5c3.3 1.2 6.7 1.2 10 0"/>'),
    ("Food", "Coffee, tea, chocolate and pantry",
     '<path d="M4.5 11h15a7.5 7.5 0 0 1-15 0z"/><path d="M8 20.5h8"/><path d="M10 8c-1-1.2-1-2.4 0-3.5M14 8c-1-1.2-1-2.4 0-3.5"/>'),
    ("Accessories", "Bags, shoes, eyewear and stoles",
     '<path d="M5 9h14l-1 11.5H6z"/><path d="M9 9V7a3 3 0 0 1 6 0v2"/><path d="M5.5 13h13"/>'),
    ("Skincare", "Gels, creams, oils and cleansers",
     '<path d="M7 9h10v10.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 19.5z"/><path d="M6 5.5h12V9H6z"/><path d="M10 13.5h4"/>'),
    ("Hair and body", "Shampoos, soaps, attar and lotions",
     '<path d="M9 10h6l1 2.5v7a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 8 19.5v-7z"/><path d="M11 10V7h2v3"/><path d="M12 7V4.5h4.5"/><path d="M16.5 4.5v1.5"/>'),
    ("Art and culture", "Painting, puppets, print and type",
     '<path d="M4.5 19.5 14 10"/><path d="m13 7 4 4"/><path d="M14.5 8.5 18 5a1.8 1.8 0 0 1 2.5 2.5L17 11"/><path d="M4.5 19.5c0-2.5 1-4 3-4 1.4 0 2 1 2 2 0 1.6-1.8 2-5 2z"/>'),
    ("Toys and kids", "Wooden toys, dolls and board games",
     '<circle cx="8" cy="17" r="2.5"/><circle cx="16.5" cy="17" r="2.5"/><path d="M5.5 14.5h13.5V11H14V7.5H8.5V11h-3z"/>'),
    ("Experiences and services", "Walks, village stays and classes",
     '<path d="M12 21c4-4.6 6-7.8 6-10.5a6 6 0 0 0-12 0C6 13.200 8 16.400 12 21z"/><circle cx="12" cy="10.500" r="2.200"/>'),
    ("Stationery", "Journals, handmade paper and cards",
     '<path d="M6 3.5h10.5A1.5 1.5 0 0 1 18 5v14.5a1.5 1.5 0 0 1-1.5 1.5H6z"/><path d="M9 3.5v17.5"/><path d="M12 8h3.5M12 11h3.5"/>'),
    ("Wellness", "Cloth pads and period care",
     '<path d="M12 20c-4.500-3-7-5.700-7-9a4 4 0 0 1 7-2.600A4 4 0 0 1 19 11c0 3.300-2.500 6-7 9z"/>'),
]
MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
# names people say, where Boot's own list uses a longer one
SHOWN = {"Wellness": "Period care", "Experiences and services": "Experiences", "Toys and kids": "Toys", "Food": "Food and drink", "Accessories": "Bags and accessories"}
WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen"]


def _load(*path):
    try:
        with open(os.path.join(BOOT, *path), encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


def slug(t):
    return "".join(c if c.isalnum() else "-" for c in t.lower()).strip("-")


def counts():
    """Every brand in the directory, and every product still on its maker's shop, by shelf."""
    brands = _load("brands", "brands.json").get("brands", [])
    items = [i for i in _load("catalog.json").get("items", []) if not i.get("gone")]
    names = {}
    for b in brands:
        names.setdefault(b["category"], set()).add(b["name"])
    for i in items:                       # a brand that makes two kinds of thing stands on both shelves
        names.setdefault(i["category"], set()).add(i["brand"])
    return brands, items, names


def n(k, one, many):
    return f"{k:,} {one if k == 1 else many}"


def main(P, page):
    brands, items, names = counts()
    tiles = []
    for name, what, d in SHELVES:
        makers, things = len(names.get(name, ())), sum(1 for i in items if i["category"] == name)
        if not makers:
            continue
        # a shelf with things on it opens the shop; one with only makers opens their pages
        href = f"{P}boot/?{E(urlencode({'cat': name}))}#find" if things else f"{P}boot/brands/#{slug(name)}"
        tiles.append(
            f'      <li><a class="shelf" href="{href}">'
            f'<svg class="shelf-ico" viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">{d}</svg>'
            f'<span class="shelf-name">{E(SHOWN.get(name, name))}</span><span class="shelf-what">{E(what)}</span>'
            f'<span class="shelf-n"><span>{n(makers, "brand", "brands")}</span>' + (f'<span>{n(things, "product", "products")}</span>' if things else "") + '</span></a></li>')
    wall = "\n".join(
        f'      <li><a class="bw" href="{P}boot/brands/{E(b["id"])}.html"><span class="bw-name">{E(b["name"])}</span>'
        f'<span class="bw-n">{E(b.get("place") or b["category"])}</span></a></li>'
        for b in sorted(brands, key=lambda b: b["name"].lower()))
    states = len({b["place"].split(",")[-1].strip() for b in brands if b.get("place")})
    read = max((i.get("seen", "") for i in items), default="")
    read_text = f"{int(read[8:])} {MONTHS[int(read[5:7]) - 1]} {read[:4]}" if len(read) == 10 else "the day shown on each page"
    fill = {
        "{CAT_TILES}": "\n".join(tiles), "{BRAND_WALL}": wall,
        "{BRANDS}": n(len(brands), "Indian brand", "Indian brands"), "{BRAND_COUNT}": str(len(brands)),
        "{PRODUCTS}": n(len(items), "product", "products"), "{PLACES}": n(states, "state and territory", "states and territories"),
        "{SHELF_WORD}": WORDS[len(tiles)] if len(tiles) < len(WORDS) else str(len(tiles)),
        "{READ_TEXT}": read_text, "{READ}": read,
    }
    for k, v in fill.items():
        page = page.replace(k, v)
    return page


if __name__ == "__main__":
    b, i, names = counts()
    print(len(b), "brands,", len(i), "products on sale")
    print({k: len(v) for k, v in names.items()}, "| shelves missing an icon:", set(names) - {s[0] for s in SHELVES})
    with open(os.path.join(ROOT, "src", "pages", "explore.html"), encoding="utf-8") as f:
        out = main("", f.read())
    open("/tmp/explore-body.html", "w", encoding="utf-8").write(out)
