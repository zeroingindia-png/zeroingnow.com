// How people really type: long sentences, Hindi, plurals, typos, who it's for. Every line here once failed.
import assert from "node:assert"; import { readFileSync } from "node:fs"; import { createRequire } from "node:module";
const c = createRequire(import.meta.url)("../app/guides-core.js"), J = JSON.parse(readFileSync(new URL("../app/catalog.json", import.meta.url), "utf8")).items; c.assignIds(J);
const find = (q) => { const a = c.ask(q); return J.filter((i) => { const w = a.whom && c.forWhom(i); return !i.gone && !(w && w !== a.whom) && c.matchScore(i, a.text) > 0 && (!a.max || (i.price && i.price <= a.max)); }).sort((x, y) => c.matchScore(y, a.text) - c.matchScore(x, a.text)); };
const all = (q, re, least = 1) => { const r = find(q); assert.ok(r.length >= least, `${q}: only ${r.length}`); const bad = r.filter((i) => !re.test([i.name, i.category, i.why, i.price_note, i.tags.join(" "), i.brand].join(" "))); assert.equal(bad.length, 0, `${q}: ${bad.slice(0, 3).map((i) => i.name)}`); return r; };
all("kursi", /chair/i); all("कुर्सी", /chair/i); all("shoes under 3000", /shoe|loafer|sneaker|slip-?on|footwear/i, 3); all("जूते", /shoe|loafer|sneaker|slip-?on|footwear/i, 3);
all("बच्चों के खिलौने", /toy|खिलौन/i, 5); all("wooden toys for 3 year old", /wood/i, 2); all("महिला सैंडल", /sandal|slide|slipper|flip|chappal/i, 2);
all("I am looking for good coffee", /coffee|kaapi|kapi/i, 10); all("soap for women", /soap/i, 3); all("dresses", /dress/i, 10); all("razai", /quilt|razai/i);
assert.ok(find("sare").length > 20, "a slip in spelling still finds saris"); assert.ok(find("chocolat").length > 10);
assert.match(find("coffee")[0].category, /Food/, "coffee is a drink first"); assert.match(find("mens kurta")[0] && find("mens kurta").map((i) => i.name).join("|"), /Men/);
assert.ok(!find("mens kurta").some((i) => /women/i.test(i.name))); assert.ok(!find("ladies footwear").some((i) => /\bmen's\b/i.test(i.name)));
assert.deepEqual([c.ask("saree under 5k").max, c.ask("1000 से कम साड़ी").max, c.ask("gift for 5 year old").whom, c.ask("gift for mother").gift], [5000, 1000, "kids", true]);
for (const w of ["shoes", "bangles", "dresses", "watches", "boxes", "glasses"]) assert.ok(c.tokens(w)[0].length >= w.length - 2, w);
// every shelf has a picture for it, a way to rate it and something to ask
const cats = [...new Set(J.map((i) => i.category))], html = readFileSync(new URL("../app/index.html", import.meta.url), "utf8"), { CRITERIA_BY_CAT } = await import("../worker/src/reviews.js");
for (const k of cats) { assert.ok(!c.icon(k).includes('r="8"'), "icon: " + k); assert.ok(html.includes(`data-v="${k}"`), "chip: " + k); assert.ok(CRITERIA_BY_CAT[k], "ratings: " + k); assert.equal(Math.round(CRITERIA_BY_CAT[k].reduce((n, x) => n + x[2], 0) * 100), 100, "weights: " + k); assert.ok(c.questionsFor({ category: k, tags: [] }).length >= 3); }
const trip = J.find((i) => i.category === "Experiences and services"); assert.ok(!JSON.stringify(c.labelChecklist(trip.category)).includes("Net quantity"), "a trip has no net quantity"); assert.ok(JSON.stringify(c.labelChecklist("Toys and kids")).includes("ISI"));
const { moderate } = await import("../worker/src/reviews.js"); assert.equal(moderate("Chamar Studio made my bag and it has lasted three years.").status === "held", false, "a brand's own name is not a slur");
console.log("words: ok");
