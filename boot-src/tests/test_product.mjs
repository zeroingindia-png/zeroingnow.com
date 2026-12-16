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

assert.throws(() => productCheck("https://www.amazon.in/dp/Y", parse(page("<p>Enter the characters you see below</p>"))), /robot check/);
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
