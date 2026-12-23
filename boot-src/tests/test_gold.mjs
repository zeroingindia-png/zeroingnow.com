import assert from "node:assert/strict"; import { productCheck } from "../worker/src/product.js"; import { readFileSync } from "node:fs";
const mk = (n, t, price) => productCheck("https://x.in/products/a", { text: t, body: t, title: n, meta: { "og:title": n, "product:price:amount": String(price), "product:price:currency": "INR" }, products: [] });
const kurta = "Block printed cotton kurta. MRP ₹2,400 (inclusive of all taxes). Fabric: 100% cotton. Hand block-printed by artisans in Bagru, Rajasthan. Manufactured by Example Crafts Pvt Ltd, 12 Station Road, Jaipur 302001. Country of origin: India. Size guide: chest 38 in. Hand wash separately; colours may bleed at first. Free shipping, delivered in 5-7 days. Returns within 15 days. Pay by UPI or cash on delivery. customer care: care@example.in. Rated 4.5 from 120 reviews. Tested by NABL lab. Printed by Ramesh Chhipa, with cotton sourced from Kutch. Grievance officer: Asha Rao. Free mending for a year. Packed in a cotton bag. Orders can be cancelled within 24 hours. Refunds reach you in 7 days. Free return pickup. Ships across India. FAQs: How do I wash it? By hand. Will the colour bleed? A little, at first.";
const good = mk("Block printed cotton kurta", kurta, 2400).gold; assert.equal(good.tier, "Gold"); assert.equal(good.met, good.of);
const hype = mk("Glow cream", "Glow cream. Only 3 left! Clinically proven. 100% natural. Eco-friendly. Buy now.", 499).gold; assert.equal(hype.tier, "None"); assert.ok(hype.met <= 2, "hype scored " + hype.met);
assert.equal(good.checks.length, 36); for (const c of [...good.checks, ...hype.checks]) { if (c.met === false) assert.ok(c.fix, "no fix for " + c.key); if (c.met) assert.ok(c.quote, "no evidence for " + c.key); }
// words from the page's own furniture are not evidence
const junk = mk("Cotton kurta", "Cotton kurta. Open media 1 in modal. Open media 2 in modal. <?xml version=\"1.0\"?> View more from this artisan. Customer Reviews Be the first to write a review 0% (0) 0% (0). Shipping and cancellation. FAQ's Connect with us. Verified.", 900).gold;
for (const k of ["amounts", "voices", "town", "cancel", "faq"]) assert.equal(junk.checks.find((c) => c.key === k).met, false, "counted page furniture as " + k);
// the essentials decide the medal; without the further checks a full page is Silver, never lower
const plain = mk("Block printed cotton kurta", kurta.split(" Printed by Ramesh")[0], 2400).gold; assert.equal(plain.tier, "Silver"); assert.deepEqual(plain.core[0], plain.core[1]); assert.ok(plain.more[0] * 2 < plain.more[1]);
// one unbacked claim keeps a full page from Gold, whoever the brand is
assert.notEqual(mk("Block printed cotton kurta", kurta.replace("Tested by NABL lab.", "") + " India's best kurta.", 2400).gold.tier, "Gold");
// no brand gets a head start: the name of the brand changes nothing, and the code names none
assert.deepEqual(mk("Indso cotton kurta", kurta, 2400).gold.met, good.met); assert.ok(!/indso|ampor|vedi|syzygy|zeroing(?!\.| gold)/i.test(readFileSync("worker/src/gold.js", "utf8")));
// no filter in the shop may lead to one brand alone
const items = JSON.parse(readFileSync("app/catalog.json", "utf8")).items; for (const t of new Set(items.flatMap((i) => i.tags))) assert.ok(new Set(items.filter((i) => i.tags.includes(t)).map((i) => i.brand)).size > 2, "one-brand filter: " + t); console.log("gold standard ok");
