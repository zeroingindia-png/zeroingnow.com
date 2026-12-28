// Product check against the Zeroing standard: fixtures for a strong page, a greenwashed page and a foreign one.
import assert from "node:assert/strict";
import { parse } from "../worker/src/index.js";
import { productCheck } from "../worker/src/product.js";

const page = (body, ld = "") => `<html lang="en-IN"><head><title>T</title>${ld ? `<script type="application/ld+json">${ld}</script>` : ""}</head><body>${body}</body></html>`;

const strong = productCheck("https://brand.in/products/saree", parse(page(
  `<h1>Madras checks handloom saree</h1><p>Hand-woven by our weavers in Kanchipuram, Tamil Nadu. Material: 100% cotton.
   Country of origin: India. Manufactured by Example Looms, Kanchipuram 631501. Dyed with natural dyes, certified by an independent lab.
   Packed in a paper box. MRP ₹4,200.</p>`,
  JSON.stringify({ "@type": "Product", name: "Madras checks saree", brand: { name: "Example" }, offers: { price: "4200", priceCurrency: "INR" } }))));
assert.equal(strong.verdict.key, "strong", JSON.stringify(strong.guidelines.map((g) => [g.key, g.status])));
assert.equal(strong.guidelines.find((g) => g.key === "origin").status, "meets");
assert.equal(strong.guidelines.find((g) => g.key === "culture").status, "meets");

const green = productCheck("https://shop.example.com/p/cream", parse(page(
  `<h1>Glow cream</h1><p>100% natural, chemical-free and eco-friendly. Clinically proven results in 7 days! Only 3 left! MRP ₹2,000</p>`,
  JSON.stringify({ "@type": "Product", name: "Glow cream", offers: [{ price: 499, priceCurrency: "INR" }] }))));
assert.equal(green.verdict.key, "not_yet");
for (const k of ["honesty", "sustainability", "price"]) assert.equal(green.guidelines.find((g) => g.key === k).status, "fails", k);
assert.ok(green.questions.length >= 4);
assert.ok(green.limits.some((l) => l.includes("30 days")));

const foreign = productCheck("https://www.amazon.in/dp/X", parse(page(`<p>Country of Origin: China. Wholesale price on request.</p>`)));
assert.equal(foreign.verdict.key, "no_fit");
assert.equal(foreign.guidelines.find((g) => g.key === "design").status, "cant_tell");
assert.ok(!JSON.stringify(foreign).toLowerCase().includes("white-label"), "never call a product white-label");
assert.ok(foreign.product.marketplace);

const coded = productCheck("https://b.in/p", parse(page("<p>Nice.</p>", JSON.stringify({ "@type": "Product", name: "x", countryOfOrigin: "IN" }))));
assert.notEqual(coded.guidelines[0].status, "fails");

assert.throws(() => productCheck("https://www.amazon.in/dp/Y", parse(page("<p>Enter the characters you see below</p>"))), /prove it's a person/);
const kit = productCheck("https://b.in/p", parse(page("<h2>Key Ingredients</h2><p>Turmeric, saffron, honey.</p>")));
assert.equal(kit.guidelines.find((g) => g.key === "craft").status, "partly");
const named = productCheck("https://b.in/p", parse('<html><head><meta property="og:title" content="Turmeric Gel | INDSO"><meta property="og:site_name" content="INDSO"></head><body><p>x</p></body></html>'));
assert.equal(named.product.name, "Turmeric Gel");
console.log("product check: ok");
import { keepQuoted, labelDetails } from "../worker/src/product.js";
const pageText = "Turmeric Gel. Net Qty: 50 g. Country of Origin: India. Marketed by Example Pvt Ltd, Lucknow 226010. FSSAI Lic No 12345678901234";
const kq = keepQuoted({ summary: "A gel.", facts: [{ label: "Net quantity", value: "50 g", quote: "Net Qty: 50 g" }, { label: "Made by", value: "Invented", quote: "made by elves in Lapland" }] }, pageText);
assert.equal(kq.facts.length, 1); assert.equal(kq.dropped, 1);
const lab = labelDetails(pageText);
assert.ok(lab.items.find((i) => i.key === "quantity").found && lab.items.find((i) => i.key === "maker").found);
assert.equal(lab.licences[0].name, "FSSAI");
console.log("label and AI guard: ok");

// MRP: a labelled M.R.P. line far down the page is this product's; a "Regular price" on a related card is not.
{
  const { parse } = await import("../worker/src/index.js");
  const { productCheck } = await import("../worker/src/product.js");
  const ld = (p) => `<script type="application/ld+json">{"@type":"Product","name":"Bloom Kurta","offers":{"price":"${p}","priceCurrency":"INR"}}</script>`;
  const filler = "<p>" + "Soft cotton, printed by hand. ".repeat(120) + "</p>";
  const far = productCheck("https://shop.example.in/p/bloom", parse(`<html><main><h1>Bloom Kurta</h1><p>Sale price ₹ 1,900</p>${filler}<p>Net Qty - 1 Kurta. 15-Day Free Returns. Material - Hand Block Printed Cotton. M.R.P.(incl. of all Taxes) - 3500</p></main>${ld(1900)}</html>`));
  if (far.pricing.mrp !== 3500 || far.pricing.discount_pct !== 46) throw new Error("labelled MRP far down the page was missed: " + JSON.stringify(far.pricing));
  const q = far.label.items.find((i) => i.key === "quantity"), ing = far.label.items.find((i) => i.key === "ingredients");
  if (!q.found) throw new Error("Net Qty - 1 Kurta not counted");
  if (!/Block Printed Cotton/.test(ing.quote)) throw new Error("material line cut short: " + ing.quote);
  if (!far.pricing.returns) throw new Error("15-Day Free Returns not read");
  const related = productCheck("https://shop.example.in/p/bloom", parse(`<html><main><h1>Bloom Kurta</h1><p>Sale price ₹ 1,900</p>${filler}<h3>You may also like</h3><p>Waves Set Sale price ₹ 4,230 Regular price ₹ 4,700</p></main>${ld(1900)}</html>`));
  if (related.pricing.discount_pct) throw new Error("related product's regular price read as this product's MRP");
  console.log("MRP and label details: ok");
}
{
  const { parse } = await import("../worker/src/index.js");
  const { productCheck } = await import("../worker/src/product.js");
  const page = (name) => `<html><main><h1>${name}</h1><p>Sale price ₹ 900. ${"Made by hand. ".repeat(80)}</p></main><script type="application/ld+json">{"@type":"Product","name":"${name}","offers":{"price":"900","priceCurrency":"INR"}}</script></html>`;
  const kurta = productCheck("https://s.example.in/p/k", parse(page("Bloom Cotton Kurta")));
  if (!kurta.label.items.find((i) => i.key === "best_before").na || kurta.label.of !== 6) throw new Error("best-before should not apply to a kurta");
  const gel = productCheck("https://s.example.in/p/g", parse(page("Turmeric Milk Gel")));
  if (gel.label.items.find((i) => i.key === "best_before").na) throw new Error("best-before must apply to a gel");
  console.log("best-before only where it applies: ok");
}
// Read from five real brand pages (22 Dec 2026): what the engine missed or misread.
{
  const { parse } = await import("../worker/src/index.js");
  const { productCheck } = await import("../worker/src/product.js");
  const ld = (name, p) => `<script type="application/ld+json">{"@type":"Product","name":"${name}","offers":{"price":"${p}","priceCurrency":"INR"}}</script>`;
  const g = (r, k) => r.guidelines.find((x) => x.key === k);
  const filler = "<p>" + "Steep for four minutes. ".repeat(40) + "</p>";
  // A tea shop's cart drawer lists "Green Teas": a kind of tea, not an eco claim.
  const tea = productCheck("https://tea.example.in/p/t", parse(`<html><main><div>Your cart is empty. Green Teas Supplements Herbal Infusions</div><h1>Herbal Infusion</h1>
    <p>MRP (incl. of all taxes) Sale price ₹200 Regular price ₹225 11% OFF</p>${filler}</main>${ld("Herbal Infusion", 200)}</html>`));
  if (g(tea, "sustainability").status === "fails") throw new Error("'Green Teas' read as a vague green claim");
  if (!tea.label.items.find((i) => i.key === "mrp").found) throw new Error("'MRP (incl. of all taxes)' not counted on the label");
  if (tea.pricing.mrp !== 225) throw new Error("tea MRP wrong: " + JSON.stringify(tea.pricing));
  // A real vague claim is still caught.
  const vague = productCheck("https://x.example.in/p/v", parse(`<html><main><h1>Mug</h1><p>Go green with our eco-friendly mug. ${"Nice mug. ".repeat(40)}</p></main>${ld("Mug", 500)}</html>`));
  if (g(vague, "sustainability").status !== "fails") throw new Error("vague eco claim no longer caught");
  // Maker named as "Manufacturer is …" or "Name & Address of Manufacturer: …".
  for (const line of ["Manufacturer is Dileep Industries Pvt. Ltd. Unit-VI Village Chirota, Bagru, Rajasthan",
                      "Name & Address of Manufacturer: Hidesign India Pvt. Ltd. 244/1, Odhiampet, Puducherry 605110"]) {
    const r = productCheck("https://m.example.in/p/w", parse(`<html><main><h1>Wallet</h1><p>${"Hand-dyed leather. ".repeat(30)} ${line}. Country of Origin: India</p></main>${ld("Leather Wallet", 3295)}</html>`));
    if (!r.label.items.find((i) => i.key === "maker").found) throw new Error("maker line not counted: " + line);
    if (g(r, "origin").status !== "meets") throw new Error("origin should meet with India and a named manufacturer: " + line);
  }
  // A struck price beside the selling price with a matching "% Off", no MRP label.
  const gel = productCheck("https://g.example.in/p/g", parse(`<html><main><h1>Turmeric Gel</h1><p>For all skin types. Rs. 799.00 Rs. 385.00 52% Off Offers. ${"Apply daily. ".repeat(40)}</p></main>${ld("Turmeric Gel", 385)}</html>`));
  if (gel.pricing.mrp !== 799 || gel.pricing.discount_pct !== 52) throw new Error("struck price with matching % off missed: " + JSON.stringify(gel.pricing));
  // The same pattern with a % that does not match the two numbers is not trusted.
  const odd = productCheck("https://g.example.in/p/g", parse(`<html><main><h1>Turmeric Gel</h1><p>Rs. 799.00 Rs. 385.00 10% Off. ${"Apply daily. ".repeat(40)}</p></main>${ld("Turmeric Gel", 385)}</html>`));
  if (odd.pricing.mrp) throw new Error("unmatched % off should not give an MRP");
  // A named, specific practice is not a vague word; skincare "barrier repair" is not a repair service.
  const bags = productCheck("https://tea.example.in/p/b", parse(`<html><main><h1>Infusion</h1><p>15 Plant-Based Biodegradable Pyramid Bags. ${"Steep well. ".repeat(40)}</p></main>${ld("Infusion", 200)}</html>`));
  if (g(bags, "sustainability").status !== "partly") throw new Error("biodegradable bags should be a specific practice: " + g(bags, "sustainability").status);
  const skin = productCheck("https://g.example.in/p/s", parse(`<html><main><h1>Gel</h1><p>Supports barrier repair on dry skin. ${"Apply daily. ".repeat(40)}</p></main>${ld("Gel", 385)}</html>`));
  if (g(skin, "sustainability").status !== "missing") throw new Error("'barrier repair' read as a repair practice");
  console.log("real-page fixes (green tea, MRP incl. taxes, manufacturer lines, struck price): ok");
}
// Handloom and GI helper: a protected place name or "handloom" gets a question and an official place to check, never a verdict.
{
  const { parse } = await import("../worker/src/index.js");
  const { productCheck } = await import("../worker/src/product.js");
  const ld = `<script type="application/ld+json">{"@type":"Product","name":"Silk Saree","offers":{"price":"18000","priceCurrency":"INR"}}</script>`;
  const saree = productCheck("https://s.example.in/p/saree", parse(`<html><main><h1>Kanjeevaram silk saree</h1><p>Pure handloom silk, woven in Kanchipuram. ${"Zari border. ".repeat(40)}</p></main>${ld}</html>`));
  const gi = saree.label.gi || [];
  if (!gi.some((x) => /Kanchipuram Silk/.test(x.name))) throw new Error("Kanchipuram GI not noticed: " + JSON.stringify(gi));
  if (!gi.every((x) => /^https:\/\//.test(x.check_at) && x.quote)) throw new Error("GI entries need a quote and an official link");
  if (!saree.questions.some((q) => /authorised user/i.test(q.ask))) throw new Error("no GI question");
  if (!saree.questions.some((q) => /Handloom Mark|India Handloom/i.test(q.ask))) throw new Error("no handloom question");
  if (/fake|counterfeit|white-label/i.test(JSON.stringify(saree))) throw new Error("GI helper must not accuse");
  const marked = productCheck("https://s.example.in/p/saree", parse(`<html><main><h1>Cotton saree</h1><p>Handloom cotton. Carries the India Handloom Brand. ${"Soft. ".repeat(40)}</p></main>${ld}</html>`));
  if (marked.questions.some((q) => /Handloom Mark|India Handloom/i.test(q.ask))) throw new Error("handloom question asked although the brand mark is shown");
  const plain = productCheck("https://s.example.in/p/mug", parse(`<html><main><h1>Mug</h1><p>${"A white mug. ".repeat(40)}</p></main>${ld}</html>`));
  if ((plain.label.gi || []).length) throw new Error("GI found on a plain page");
  console.log("handloom and GI helper: ok");
}

{ // the product's own public picture, for a Google Lens link; never anything but http(s)
  const { productFacts } = await import("../worker/src/product.js"); const P = (m, prod = {}) => productFacts("https://a.in/p/x", { products: [prod], meta: m, title: "x", heads: [], text: "" }).image;
  if (P({ "og:image": "//cdn.a.in/x.jpg" }) !== "https://cdn.a.in/x.jpg" || P({}, { image: ["https://a.in/y.png"] }) !== "https://a.in/y.png" || P({ "og:image": "javascript:alert(1)" }) !== "" ) throw new Error("product picture"); console.log("product picture: ok"); }
