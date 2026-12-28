"""How many product pages we have read, and what they tell a shopper. Counted from Boot's own list each time the site is built, never typed.
In any page: {PAGES} pages read, {PAGES_BY} makers, {NAMED} pages that name a maker, {READ_ON} the day, {THINGS} products rounded down to a hundred,
{N_contact} how many pages give that answer, {C_contact} the same in every 100, {X_contact} how many in 100 do not, {BARS} the whole table."""
import datetime
import json
import os

ROWS = {"contact": "How to reach the brand", "delivery": "How long delivery takes, or what it costs", "returns": "How many days you have to send it back", "how": "How it is made",
        "origin": "The country it comes from", "refund": "When your money comes back", "who_pays": "Who pays to send it back", "town": "The town, workshop or people behind it",
        "pack": "What the packaging is", "grievance": "Where a complaint goes", "source": "Where the main material comes from", "credit": "The name of someone who made it"}


def comma(n):
    s = str(n)
    if len(s) <= 3: return s
    h, t = s[:-3], s[-3:]
    while len(h) > 2: t, h = h[-2:] + "," + t, h[:-2]
    return h + "," + t


def words(path):
    items = [i for i in json.load(open(path, encoding="utf-8"))["items"] if not i.get("gone")]
    read = [i for i in items if i.get("gold")]
    assert len(read) > 1000, f"only {len(read)} pages read: the count would be wrong"
    n = {k: sum(k not in i["gold"][3].split() for i in read) for k in ROWS}
    c = {k: round(100 * v / len(read)) for k, v in n.items()}
    day = datetime.date.fromisoformat(max(i.get("seen") or "" for i in read))
    out = {"{PAGES}": comma(len(read)), "{PAGES_BY}": comma(len({i["brand"] for i in read})), "{NAMED}": comma(n["credit"]), "{READ_ON}": f"{day.day} {day:%B %Y}", "{THINGS}": comma(len(items) // 100 * 100)}
    for k in ROWS: out["{N_%s}" % k], out["{C_%s}" % k], out["{X_%s}" % k] = comma(n[k]), str(c[k]), str(100 - c[k])
    out["{BARS}"] = "\n".join(f'<li{" class=" + chr(34) + "hit" + chr(34) if k == "credit" else ""} style="--w:{c[k]}"><span>{ROWS[k]}</span><b>{c[k]}%</b></li>' for k in sorted(ROWS, key=lambda k: -n[k]))
    return out


def put(text, w):
    for k, v in w.items(): text = text.replace(k, v)
    return text
