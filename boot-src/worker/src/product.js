// Boot by Zeroing: read any product page and check it, critically, against the Zeroing standard
// (https://zeroingnow.com/standards.html). The page can only show what the brand says about itself,
// so every result quotes its evidence and says what to ask the brand when the page cannot answer.

import { GI_ALL } from "./gi.gen.js";
import { goldStandard } from "./gold.js";

const MARKETPLACES = /(^|\.)(amazon|flipkart|meesho|myntra|ajio|nykaa|snapdeal|tatacliq|jiomart|aliexpress|alibaba|temu|shein|etsy|indiamart)\./i;

const STATUS_POINTS = { meets: 2, partly: 1, cant_tell: 0, missing: 0, fails: -2 };

// Words from Indian craft and everyday traditions. A match is a starting point, not proof.
const TRADITIONS = /\b(handloom|khadi|ajrakh|bagru|sanganeri|dabu|ikk?at|pochampally|kalamkari|chikankari|phulkari|bandhani|bandhej|leheriya|banarasi|chanderi|maheshwari|kanjeevaram|kanchipuram|madras checks?|jamdani|kantha|pashmina|patola|paithani|warli|madhubani|gond art|pattachitra|dhokra|bidri|blue pottery|terracotta|channapatna|kolhapuri|jutti|mojari|ayurved(a|ic)|haldi|ubtan|kansa|coir|block[- ]print(ed)?|hand[- ]block|natural dye|indigo dye)\b/i;
const PLACES = /\b(andhra|assam|bengal|bihar|chhattisgarh|goa|gujarat|haryana|himachal|jharkhand|karnataka|kerala|madhya pradesh|maharashtra|manipur|meghalaya|mizoram|nagaland|odisha|orissa|punjab|rajasthan|sikkim|tamil nadu|telangana|tripura|uttar pradesh|uttarakhand|kashmir|ladakh|delhi|mumbai|chennai|madras|kolkata|bengaluru|bangalore|hyderabad|jaipur|lucknow|varanasi|banaras|kutch|bhuj|sanganer|bagru|kanchipuram|pochampally|chanderi|maheshwar|channapatna|kolhapur|madurai|coimbatore|kochi|mysuru|mysore|pune|ahmedabad|surat|indore|bhopal|patna|bhubaneswar|guwahati|shillong|srinagar)\b/i;

function snippet(text, index, len) {
  const s = Math.max(0, index - 60), e = Math.min(text.length, index + len + 60);
  return "…" + text.slice(s, e).trim() + "…";
}

function find(text, re, max = 2) {
  const out = [];
  const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
  let last = -1e9;
  for (const m of text.matchAll(g)) {
    const near = m.index - last < 140;   // the same sentence is already quoted: keep the phrase, not the quote
    if (!near) last = m.index;
    out.push({ phrase: m[0], quote: near ? "" : snippet(text, m.index, m[0].length) });
    if (out.length >= max) break;
  }
  return out;
}

const nameOf = (v) => { const n = (typeof v === "string" ? v : v && (v.name || v["@id"])) || ""; return /^https?:\/\//i.test(n) ? "" : n; };

// "2,500.00", "₹2,500" and 2500 are the same price
const money = (v) => { const n = Number(String(v ?? "").replace(/^\s*(?:rs\.?|inr|\u20b9)\s*/i, "").replace(/,/g, "").trim() || NaN); return Number.isFinite(n) && n > 0 ? n : null; };
function offerOf(product) {
  // WooCommerce keeps the price in a list inside the offer; Shopify's newer pages keep it with each size or colour
  const o = [].concat(product?.offers || [])[0] || [].concat([].concat(product?.hasVariant || [])[0]?.offers || [])[0] || {}, s = [].concat(o.priceSpecification || [])[0] || {};
  return { price: money(o.price ?? o.lowPrice ?? s.price), currency: o.priceCurrency || s.priceCurrency || "" };
}

export function productFacts(url, p) {
  const ld = p.products[0] || {};
  const offer = offerOf(ld);
  const metaPrice = money(p.meta["product:price:amount"] || p.meta["og:price:amount"]);
  const brand = nameOf(ld.brand) || p.meta["og:site_name"] || "";
  let name = nameOf(ld.name) || p.meta["og:title"] || p.title;
  // Shops append their own name to titles ("Gel | INDSO"); drop it when it repeats the brand.
  const tail = /\s*[|\u2013\u2014-]\s*([^|\u2013\u2014-]+)$/.exec(name);
  if (tail && brand && tail[1].trim().toLowerCase() === brand.toLowerCase()) name = name.slice(0, tail.index);
  return {
    name,
    brand,
    price: offer.price ?? metaPrice,
    currency: offer.currency || p.meta["product:price:currency"] || p.meta["og:price:currency"] || "",
    country_of_origin: nameOf(ld.countryOfOrigin),
    material: [].concat(ld.material || []).map(nameOf).join(", "),
    image: (() => { try { const i = [].concat(ld.image || [])[0], u = new URL(p.meta["og:image"] || p.meta["og:image:secure_url"] || (typeof i === "string" ? i : i?.url) || "", url); return /^https?:$/.test(u.protocol) ? u.href.replace(/^http:/, "https:") : ""; } catch { return ""; } })(),
    marketplace: MARKETPLACES.test(new URL(url).hostname),
    structured: Boolean(p.products.length),
  };
}

function origin(text, f) {
  const foreign = /(country of origin|made in|manufactured in)\s*[:\-]?\s*(china|prc|vietnam|bangladesh|thailand|indonesia|turkey|korea|taiwan|usa|united states|italy|france|germany|uk|united kingdom)\b/i;
  const bad = find(text, foreign, 1);
  const coo = (f.country_of_origin || "").trim();
  if (bad.length || (coo && !/^(in|ind|india|bharat)$/i.test(coo))) {
    return { status: "fails", evidence: bad.length ? bad : [{ phrase: f.country_of_origin, quote: `Structured data says country of origin: ${f.country_of_origin}` }],
      why: "Zeroing brands design and make their products in India.", ask: "" };
  }
  const india = find(text, /(country of origin|made in|manufactured in|handmade in|designed and made in|crafted in)\s*[:\-]?\s*india\b/i);
  if (/india/i.test(f.country_of_origin)) india.unshift({ phrase: "countryOfOrigin: India", quote: "The page's product data names India as the country of origin." });
  const maker = find(text, /(manufactured by|marketed by|made by|manufacturer( is| details| name)?\s*:?|name (and|&) address of (the )?manufacturer|crafted by|woven by|stitched by|packed by|our (artisans?|weavers?|karigars?|workshop|studio|unit))\b/i);
  if (india.length && maker.length) return { status: "meets", evidence: [...india, ...maker].slice(0, 3), why: "Says it is made in India and names who makes or markets it.", ask: "" };
  if (india.length || maker.length) return { status: "partly", evidence: [...india, ...maker].slice(0, 3),
    why: india.length ? "Says made in India but not who makes it." : "Names a maker or marketer but not where it is made.",
    ask: india.length ? "Who makes this, and where exactly: the workshop or unit and the town?" : "Where is this made? What does the label give as country of origin?" };
  return { status: "missing", evidence: [], why: "The page does not say where or by whom this is made. Indian e-commerce rules require the country of origin on the listing.",
    ask: "Where is this made, and by whom? What does the label give as country of origin?" };
}

const RISKY = /clinically (proven|tested|backed)|dermatologi(st|cally) (tested|approved|recommended)|\bFDA[- ]approved|FDA[- ]registered|approved by (CDSCO|FSSAI)|certified organic|100%\s*(natural|organic|pure)|chemical[- ]free|toxin[- ]free|non[- ]toxic|\bno\.?\s?1\b|number one|india'?s (first|best|only)|\bcures?\b|\bheals?\b|guaranteed results|results? in \d+ days|world'?s (first|best)/i;
const PROOF = /certificate|certified by|certification no|licen[cs]e (no|number)|lic\.?\s?no|lab (report|test)|tested (by|at)|nabl|study (by|of)|trial (by|of)|gots|ecocert|india organic|jaivik bharat|npop|cdsco|fssai lic|bis (licen|certif)|ayush licen/i;

function honesty(text) {
  const claims = find(text, RISKY, 5);
  const proof = find(text, PROOF, 2);
  if (!claims.length) return { status: "meets", evidence: [], why: "No bold claims that need proof were found on the page.", ask: "" };
  const list = [...new Set(claims.map((c) => c.phrase.toLowerCase()))].join(", ");
  if (proof.length) return { status: "partly", evidence: [...claims.slice(0, 2), ...proof.slice(0, 1)],
    why: `Makes claims that need proof (${list}) and mentions some proof. Check that the proof covers each claim.`,
    ask: `Can you share the document behind "${claims[0].phrase}"?` };
  return { status: "fails", evidence: claims.slice(0, 3),
    why: `Makes claims that need proof (${list}) with no proof on the page. Under the standard, a claim that cannot be backed is taken down.`,
    ask: `What is the proof behind "${claims[0].phrase}"? A test report, certificate or licence number?` };
}

function craft(text, f) {
  const material = find(text, /\b(key|full|all) ingredients\b|ingredients? (list|used)\b|\binci\b|(ingredients?|materials?|fabric|composition|made (of|from|with))\s*[:\-]|\b\d{1,3}\s?%\s*(cotton|linen|silk|wool|hemp|jute|leather|polyester|viscose|modal|bamboo|aloe|glycerin)|\b(pure|handloom) (cotton|silk|linen)\b/i);
  if (f.material) material.unshift({ phrase: f.material, quote: `Product data lists the material: ${f.material}` });
  const making = find(text, /hand[- ]?(woven|block(ed)?[- ]printed|stitched|embroidered|loomed|made|painted|carved|poured|thrown)|\bhandmade\b|cold[- ]process|small[- ]batch|\bloom\b|how (it'?s|we) made|our process/i);
  if (material.length && making.length) return { status: "meets", evidence: [...material.slice(0, 2), making[0]], why: "Names the material and says how it is made.", ask: "" };
  if (material.length) return { status: "partly", evidence: material.slice(0, 2), why: "Names the material but not how the product is made.", ask: "How is this made, and by hand or machine at which steps?" };
  if (making.length) return { status: "partly", evidence: making.slice(0, 2), why: "Says how it is made but not what it is made of in full.", ask: "What is the full material or ingredient list?" };
  return { status: "missing", evidence: [], why: "No material, ingredient list or making process on the page.", ask: "What is it made of, in full, and how is it made?" };
}

function design(text, f) {
  const white = find(text, /white[- ]label|private[- ]label|\boem\b|wholesale (price|enquir)|minimum order quantity|\bmoq\b|dropship/i);
  if (white.length) return { status: "cant_tell", evidence: white, why: "The page uses wholesale, OEM or private-label wording (quoted below). The standard rules out catalogue stock sold under a new logo, so this is worth asking about.",
    ask: "Is this your own design, or bought in and sold under your name? Who designed it?" };
  return { status: "cant_tell", evidence: f.brand ? [{ phrase: f.brand, quote: `Sold under the brand name ${f.brand}.` }] : [],
    why: f.marketplace ? "One marketplace listing cannot show whether the design is the brand's own; the same item is often resold under several names." : "A single page cannot prove a design is original.",
    ask: "Is this your own design? Who designed it, and can you show the sampling or sketches?" };
}

function culture(text) {
  const t = find(text, TRADITIONS, 2);
  if (!t.length) return { status: "missing", evidence: [], why: "No named tradition or craft. Not every product needs one, but Zeroing looks for brands rooted in a real one.", ask: "Is there a tradition or place this product comes from?" };
  const place = find(text, PLACES, 1);
  const people = find(text, /\b(artisans?|weavers?|karigars?|craftspeople|craftsmen|craftswomen|cluster|cooperative|self[- ]help group)\b/i, 1);
  const ayur = /ayurved/i.test(t.map((x) => x.phrase).join(" ")) ? " If it is sold as an Ayurvedic product, it needs an AYUSH licence number." : "";
  if (place.length && people.length) return { status: "meets", evidence: [t[0], place[0], people[0]], why: "Names a tradition, the place and the people behind it." + ayur, ask: ayur ? "What is the AYUSH licence number?" : "" };
  return { status: "partly", evidence: [...t, ...place, ...people].slice(0, 3), why: "Uses a tradition but does not credit both the place and the people it comes from." + ayur,
    ask: "Which place and which makers does this tradition come from, by name?" };
}

const VAGUE = /eco[- ]friendly|sustainabl[ey]|\b(go|going|think|truly|100%)[- ]green\b|\bgreen (choice|living|product|packaging|planet|brand|beauty|alternative)s?\b|conscious|earth[- ]friendly|planet[- ]friendly|biodegradable|compostable|plastic[- ]free|carbon[- ]neutral|zero[- ]waste|ethical(ly)?/i;
const SPECIFIC = /\d{1,3}\s?%\s*recycled|recycled (cotton|polyester|paper|plastic|glass|aluminium|pet)|organic cotton|\bgots\b|\bfsc\b|oeko[- ]tex|refill(able)?|(?<!(barrier|skin|hair|damage|cell) )repair(s|ed|ing)?\b|(biodegradable|compostable|plastic[- ]free|plant[- ]based) (pyramid |tea )?(bags?|packaging|pouch(es)?|boxe?s?|tape|mailers?|sachets?)|reusable|glass (jar|bottle)|aluminium (tin|bottle|can)|paper (box|packaging|tape)|no plastic (in|for) (packaging|shipping)|natural dyes?|azo[- ]free|vegetable[- ]tanned|upcycled|deadstock|is ?17088|en ?13432/i;

function sustainability(text) {
  const vague = find(text, VAGUE, 2), specific = find(text, SPECIFIC, 2);
  const checker = find(text, /(checked|certified|audited|verified|tested) by|certificate/i, 1);
  if (specific.length && checker.length) return { status: "meets", evidence: [...specific, checker[0]], why: "Shows specific practices and says who checked them.", ask: "" };
  if (specific.length) return { status: "partly", evidence: specific, why: "Shows a specific practice but not who checked it: the founder, or someone independent.", ask: `Who checked "${specific[0].phrase}"?` };
  if (vague.length) return { status: "fails", evidence: vague, why: "Uses words like “sustainable” or “eco-friendly” without a single specific practice. The standard asks for the practice, not the word.",
    ask: `What exactly makes it "${vague[0].phrase}": which material, packaging or process, and who checked it?` };
  return { status: "missing", evidence: [], why: "Says nothing about materials, packaging or care.", ask: "What is it packed in, and how should it be cared for or disposed of?" };
}

// The MRP a page states. A labelled "MRP" line (often "M.R.P. (incl. of all taxes) - 3500") wins over
// "regular price" or "was", which many shops print as the selling price.
// Where to look for an MRP. A labelled "M.R.P." line is specific to this product wherever it sits, so the whole
// product part of the page is searched for it. "Regular price" and "was" also appear on related-product cards,
// so those are read only next to this product's own selling price.
function nearPrice(text, f) {
  if (!f || !f.price) return text.slice(0, 2500);
  const n = Math.round(f.price), forms = [n.toLocaleString("en-IN"), String(n)];
  let at = -1;
  for (const v of forms) { const i = text.indexOf(v); if (i !== -1 && (at === -1 || i < at)) at = i; }
  return at === -1 ? text.slice(0, 2500) : text.slice(Math.max(0, at - 300), at + 300);
}

function mrpOf(text, f) {
  const num = String.raw`(?:₹|rs\.?|inr)?\s?([\d,]+(?:\.\d{1,2})?)`;
  const m = new RegExp(String.raw`\bm\.?\s?r\.?\s?p\.?(?:\s*\([^)]{0,40}\))?\s*[:\-]?\s*` + num, "i").exec(text);
  if (m) return m;
  const near = new RegExp(String.raw`(?:was|original price|regular price)\s*:?\s*` + num, "i").exec(f ? nearPrice(text, f) : text) || struckPrice(text, f);
  if (near) near.index = Math.max(0, text.indexOf(near[0]));   // matched in a slice: point the quote at the full text
  return near;
}

// "Rs. 799.00 Rs. 385.00 52% Off": an unlabelled struck price, trusted only when the second number is this
// product's price and the "% off" matches the two numbers.
function struckPrice(text, f) {
  if (!f || !f.price) return null;
  const cur = String.raw`(?:₹|rs\.?|inr)\s?`, n = String.raw`([\d,]+(?:\.\d{1,2})?)`;
  const re = new RegExp(cur + n + String.raw`\s*(?:[·|]\s*)?` + cur + n + String.raw`\s*\(?(\d{1,2})\s?%\s*off`, "gi");
  for (const m of nearPrice(text, f).matchAll(re)) {
    const a = Number(m[1].replace(/,/g, "")), b = Number(m[2].replace(/,/g, ""));
    if (b === f.price && a > b && Math.abs(Math.round((1 - b / a) * 100) - Number(m[3])) <= 1) return m;
  }
  return null;
}

function price(text, f) {
  const flags = [];
  const urgency = find(text, /only \d+ left|hurry|ends (today|tonight|in \d)|limited[- ]time|last chance|selling fast|\d+ (people|others) (are )?(viewing|bought|looking)/i, 1);
  if (urgency.length) flags.push({ ...urgency[0], note: "Urgency must be true at that moment; false urgency is a dark pattern under India's 2023 CCPA guidelines." });
  const mrp = mrpOf(text, f);
  let discount = null;
  if (mrp && f.price) {
    const m = Number(mrp[1].replace(/,/g, ""));
    if (m > f.price) {
      discount = Math.round((1 - f.price / m) * 100);
      if (discount >= 50) flags.push({ phrase: mrp[0], quote: snippet(text, mrp.index, mrp[0].length), note: `A ${discount}% cut from the MRP. Check the MRP is a real price the product sold at, not inflated to make the discount look bigger.` });
    }
  }
  const drip = find(text, /\+\s*(shipping|convenience|handling|platform) (fee|charge)s?|(convenience|handling|platform) fee/i, 1);
  if (drip.length) flags.push({ ...drip[0], note: "Fees added late in checkout (drip pricing) are a dark pattern under the same guidelines." });
  if (!f.price) return { status: "cant_tell", evidence: flags, why: "No machine-readable price on the page." + (flags.length ? " It does show pricing patterns worth checking." : ""), ask: "Is the price the same in your ads, on this page and at checkout?" };
  const shown = `${f.currency || "INR"} ${f.price.toLocaleString("en-IN")}`;
  if (!flags.length) return { status: "meets", evidence: [{ phrase: shown, quote: `Price shown: ${shown}${discount ? `, ${discount}% below the MRP on the page` : ""}.` }], why: "One clear price with no pressure tactics found.", ask: "" };
  return { status: flags.length >= 2 ? "fails" : "partly", evidence: flags.slice(0, 3), why: flags.map((x) => x.note).join(" "),
    ask: "Is the MRP a price this actually sold at, and is the offer the same everywhere you show it?" };
}

const GUIDES = [
  ["origin", "Origin", "Made in India, by people we can name."],
  ["honesty", "Honesty", "Claim only what you can show."],
  ["craft", "Craft", "Skill you can see: the material and how it is made."],
  ["design", "Design", "Designed here, not copied."],
  ["culture", "Culture", "Rooted in a real tradition, credited."],
  ["sustainability", "Sustainability", "Show the practice, not the word."],
  ["price", "Price", "One honest price."],
];

const ROBOT_WALL = /enter the characters you see below|are you a robot|verify you are (a )?human|captcha|access denied|unusual traffic/i;

// A name such as "Enso Vintage Blush" doesn't say it is a pair of sunglasses, and a pair of sunglasses has no best-before date.
// So when the name is silent, the shelf it came from decides, and then the words of its own page.
const LASTS = /\b(frame (width|height)|lens (width|height)|temple length|sunglasses|eyewear|blouse piece|dimensions?|size guide|size chart|dry clean|hand wash|machine wash|sterling silver|handwoven|handloom|solid wood|stoneware|warranty|weight\s*[:\-]\s*[\d.]+ ?kg|chest|waist)\b/gi, GOESOFF = /\b(ingredients?|net (wt|weight|vol|qty)|best before|shelf life|apply|massage|brew|steep|serving|nutrition|fssai|skin type|dosage|refrigerat\w*)\b/gi;
export function isDurable(name, body, cat) {
  const n = String(name || ""); if (PERISHABLE.test(n)) return false; if (DURABLE.test(n)) return true;
  if (/food|drink|skincare|beauty|hair|wellness/i.test(cat || "")) return false; if (/clothing|fashion|saree|accessor|home|jewel|bag|footwear|stationery|toys|music|garden|art|eyewear/i.test(cat || "")) return true;
  const own = String(body || "").slice(0, 9000), kinds = (re) => new Set((own.match(re) || []).map((x) => x.toLowerCase())).size; return kinds(LASTS) > kinds(GOESOFF);
}
export function productCheck(url, p, more = {}) {
  if (p.text.length < 3000 && ROBOT_WALL.test(p.text)) throw Object.assign(new Error("That shop asked Boot to prove it's a person, so Boot stopped there. Take a screenshot of the product page and Boot will read that instead."), { plain: true, fallback: "screenshot" });
  const f = productFacts(url, p);
  // some shops load their tabs with a script and leave the words only in the page's product data: read those too
  const D = (p.products || [])[0] || {}, V = [].concat(D.hasVariant || [])[0] || {}, plain = (v) => String(v || "").replace(/<[^>]{0,300}>/g, " ").replace(/&[a-z]+;/gi, " ").replace(/\s+/g, " ").trim(), seenIn = (v) => !v || p.text.includes(v.slice(0, 60)) || p.text.includes(v.slice(-60));
  const data = [plain(D.description || V.description), D.material || V.material ? "Material: " + plain([].concat(D.material || V.material).join(", ")) : "", ...[].concat(D.additionalProperty || []).slice(0, 40).map((x) => x?.name && x.value != null ? `${plain(x.name)}: ${plain(x.value)}` : "")].map((v) => v.slice(0, 6000)).filter((v) => v.length > 3 && !seenIn(v)).join(". ");
  const text = data ? p.text + " . " + data : p.text;
  // Claims are read from the product's own part of the page: menus, headers and footers list other products and site-wide words.
  const body = p.body && p.body.length > 300 ? p.body + (data ? " . " + data : "") : text;
  const results = { origin: origin(text, f), honesty: honesty(body), craft: craft(body, f), design: design(body, f), culture: culture(body), sustainability: sustainability(body), price: price(body, f) };
  const guidelines = GUIDES.map(([key, name, rule]) => ({ key, name, rule, ...results[key] }));
  const fails = guidelines.filter((g) => g.status === "fails");
  const meets = guidelines.filter((g) => g.status === "meets").length;
  const score = guidelines.reduce((n, g) => n + STATUS_POINTS[g.status], 0);
  let verdict;
  if (results.origin.status === "fails") verdict = { key: "no_fit", label: "Does not fit the Zeroing standard", line: "The page says it is made outside India." };
  else if (fails.length) verdict = { key: "not_yet", label: "Not yet", line: `Fix first: ${fails.map((g) => g.name.toLowerCase()).join(", ")}.` };
  else if (meets >= 4) verdict = { key: "strong", label: "Strong fit, worth a closer look", line: "The page backs up most of the standard. Ask the questions below before you trust it fully." };
  else verdict = { key: "unclear", label: "Can't tell yet", line: "The page leaves too much unsaid. The questions below are what a shopper should ask." };
  const thin = text.length < 600;
  const gi = giNames(body);
  const label = { ...labelDetails(text, f, isDurable(f.name, body, more.category)), gi };
  const pricing = priceDetails(body, f), durable = isDurable(f.name, body, more.category);
  return {
    gold: goldStandard({ text, body, f, label, pricing, g: guidelines, durable, shop: more.shop || [], known: more.known || null, list: more.list || null }),
    url, product: f, verdict, score: { points: score, out_of: GUIDES.length * 2 },
    label, pricing,
    guidelines,
    questions: [...guidelines.filter((g) => g.ask).map((g) => ({ guideline: g.name, ask: g.ask })), ...craftQuestions(body, gi)],
    limits: [
      "This reads only what the page says about itself. It cannot see the factory, the maker or the documents.",
      "The Community guideline (one door opened for another brand) cannot be read from a product page.",
      ...(thin ? ["Very little text came back; the shop may load its page with scripts or block automatic reading. Try the brand's own product page."] : []),
      ...(f.marketplace ? ["This is a marketplace listing. The brand's own page usually says more."] : []),
      ...(results.price.evidence.some((e) => /MRP/i.test(e.phrase || "")) && !/lowest price (in|over) the (last|past) 30 days|30[- ]day (lowest|prior) price/i.test(text)
        ? ["From 1 January 2027, India's e-commerce rules ask shops to show the lowest price of the last 30 days next to any discount. This page does not show it."] : []),
    ],
    standard: "https://zeroingnow.com/standards.html",
  };
}

// Registered Geographical Indications for Indian crafts and produce (a well-known subset). A name on a page is
// a reason to ask, not proof either way: only registered authorised users may use a GI name on their goods.
const GI_REGISTRY = "https://search.ipindia.gov.in/GIRPublicSearch/";
const GI = [
  ["Banaras Brocades and Sarees", /\bbanaras(i|ee)?\b|\bbenaras(i|ee)?\b/i],
  ["Kanchipuram Silk", /\bkanchipuram\b|\bkanj(ee|i)varam\b/i],
  ["Pochampally Ikat", /\bpochampall(y|i)\b/i],
  ["Chanderi Fabric", /\bchanderi\b/i],
  ["Maheshwar Sarees and Fabrics", /\bmaheshwar(i)?\b/i],
  ["Paithani Sarees", /\bpaithani\b/i],
  ["Kota Doria", /\bkota doria\b/i],
  ["Sambalpuri Bandha Saree", /\bsambalpuri\b/i],
  ["Muga Silk of Assam", /\bmuga silk\b/i],
  ["Mysore Silk", /\bmysore silk\b/i],
  ["Kashmir Pashmina", /\bpashmina\b/i],
  ["Kullu Shawl", /\bkullu shawl\b/i],
  ["Lucknow Chikan Craft", /\bchikan(kari)?\b/i],
  ["Phulkari", /\bphulkari\b/i],
  ["Bagh Prints", /\bbagh print/i],
  ["Sanganeri Hand Block Printing", /\bsanganeri\b/i],
  ["Bagru Hand Block Print", /\bbagru print/i],
  ["Blue Pottery of Jaipur", /\bblue pottery\b/i],
  ["Channapatna Toys and Dolls", /\bchannapatna\b/i],
  ["Bidriware", /\bbidri(ware)?\b/i],
  ["Kolhapuri Chappal", /\bkolhapuri\b/i],
  ["Madhubani Paintings", /\bmadhubani\b/i],
  ["Orissa Pattachitra", /\bpattachitra\b/i],
  ["Darjeeling Tea", /\bdarjeeling tea\b/i],
  ["Coorg Arabica Coffee", /\bcoorg arabica\b/i],
  ["Araku Valley Arabica Coffee", /\baraku valley arabica\b/i],
  ["Malabar Pepper", /\bmalabar pepper\b/i],
];
const ALL = GI_ALL.map((n) => [n, n.toLowerCase().replace(/ (of|from) (karnataka|kerala|bihar|assam|uttar pradesh|madhya pradesh|gujarat|odisha|rajasthan|tamil nadu|west bengal|india)$/, "").replace(/ (craft|products?|handicrafts?)$/, "")]).filter(([, k]) => k.includes(" ") && k.length >= 9);
const HANDLOOM_MARK = /handloom mark|india handloom brand/i;

export function giNames(text) {
  const out = [];
  for (const [name, re] of GI) {
    const m = re.exec(text);
    if (m) out.push({ name, phrase: m[0], quote: snippet(text, m.index, m[0].length), check_at: GI_REGISTRY });
    if (out.length >= 3) return out;
  }
  const low = text.toLowerCase(); // the rest of the register: the whole name, as it is written there
  for (const [name, k] of ALL) { const i = low.indexOf(k); if (i === -1 || /[a-z0-9]/.test(low[i - 1] || "") || /[a-z0-9]/.test(low[i + k.length] || "") || out.some((o) => o.name === name || o.phrase.toLowerCase().includes(k) || k.includes(o.phrase.toLowerCase()))) continue; out.push({ name, phrase: text.slice(i, i + k.length), quote: snippet(text, i, k.length), check_at: GI_REGISTRY }); if (out.length >= 3) break; }
  return out;
}

function craftQuestions(text, gi) {
  const qs = gi.map((g) => ({ guideline: "Origin", ask: `The page uses "${g.phrase}", a registered Geographical Indication (${g.name}). Is the maker a registered authorised user, and what is the number?` }));
  if (/\bhandloom\b/i.test(text) && !HANDLOOM_MARK.test(text)) qs.push({ guideline: "Craft", ask: "It says handloom. Does it carry the Handloom Mark or the India Handloom Brand, and can you share the registration?" });
  return qs;
}

// ---------- label and price details: what Indian rules ask a listing to show ----------
const LABEL = [
  ["maker", "Maker or marketer, with address", /((manufactured|marketed|packed|imported) by|manufacturer is|address of (the )?manufacturer|\b(manufacturer|packer|importer)\s*:)\s*[:\-]?\s*[A-Z0-9][^\n]{6,160}/i],
  ["origin", "Country of origin", /country of origin\s*[:\-]?\s*[a-z ]{3,30}|made in india/i],
  ["quantity", "Net quantity", /\bnet\s*(qty|quantity|wt|weight|content|vol(ume)?)\.?\s*[:\-]?\s*\d+(\.\d+)?\s*(g|gm|kg|ml|l|pcs|pieces?|units?|sets?|pairs?|items?|nos?\.?|[A-Za-z]{3,20})\b/i],
  ["mrp", "MRP (inclusive of all taxes)", /\bm\.?r\.?p\.?\b[^.\n]{0,40}(₹|rs\.?|inr)?\s?[\d,]+|\bm\.?r\.?p\.?\s*\(\s*incl[^)]{0,40}\)|incl(usive|\.)? of all taxes/i],
  ["best_before", "Best before or expiry", /best before|use before|expiry|expires|shelf life|\bexp\.?\s*date|\bmfg\.?\s*date|date of manufacture/i],
  ["care", "Customer care contact", /customer care|consumer care|grievance officer|support@|care@|helpline|\+91[\s-]?\d{5}[\s-]?\d{5}/i],
  ["ingredients", "Full ingredient or material list", /\b(full |all |key )?ingredients\b\s*[:\-]\s*[A-Za-z]{3,}|\binci\b|\b(composition|materials?|fabric)\s*[:\-]\s*[A-Za-z][^.\n]{2,60}|\d{1,3}\s?%\s*(cotton|linen|silk|wool|polyester)/i],
];
const LICENCES = [
  ["FSSAI", /fssai[^0-9]{0,30}(\d{14})/i, () => "https://foscos.fssai.gov.in/"],
  ["Cosmetic licence (CDSCO)", /(cosmetic|mfg\.?|manufacturing)\s*(lic(ence|ense)?\.?|lic\.?)\s*(no\.?|number)?\s*[:\-]?\s*([A-Z0-9/\-]{5,30})/i, () => "https://cdscoonline.gov.in/"],
  ["BIS", /\b(IS\s?\d{3,5}|CM\/L-\d{7,10}|R-\d{8})\b/, () => "https://www.manakonline.in/"],
  ["AYUSH licence", /ayush[^.\n]{0,40}(lic(ence|ense)?|no\.?)\s*[:\-]?\s*([A-Z0-9/\-]{4,30})/i, () => "https://ayush.gov.in/"],
  ["GSTIN", /\b\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/, () => "https://services.gst.gov.in/services/searchtp"],
  ["Handloom Mark", /handloom mark[^.\n]{0,40}/i, () => "https://handloommark.gov.in/"],
];

// Best-before dates are required on food, cosmetics and other goods that go off, not on clothes, bags or homeware.
const PERISHABLE = /\b(ingredients?|fssai|edible|food|tea|coffee|chocolate|sauce|spice|masala|honey|ghee|snack|cream|gel|serum|lotion|shampoo|soap|oil|balm|cosmetic|skin ?care|face wash|sunscreen|net (wt|weight|vol))\b/i;
const DURABLE = /\b(kurta|saree|sari|shirt|dress|skirt|pants|trousers|top|jacket|dupatta|stole|scarf|bag|wallet|belt|sunglasses|cushion|rug|mug|plate|bowl|vase|lamp|journal|notebook|fabric|cotton|linen|silk|wool|leather|brass|copper|ceramic|wood(en)?)\b/i;

export function labelDetails(text, f = {}, lasts) {
  // marketplaces put invisible direction marks between a label and its value ("Country of Origin ‏ : ‎ India")
  text = String(text || "").replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "").replace(/[ \t]*:[ \t]*/g, ": ");
  const durable = lasts ?? (DURABLE.test(f.name || "") && !PERISHABLE.test(f.name || ""));
  const items = LABEL.map(([key, name, re]) => {
    if (key === "best_before" && durable) return { key, name, found: null, na: true, quote: "Not needed for this kind of product." };
    const m = re.exec(text);
    return { key, name, found: Boolean(m), quote: m ? m[0].replace(/\s+/g, " ").trim().slice(0, 110) : "" };
  });
  const licences = [];
  for (const [name, re, link] of LICENCES) {
    const m = re.exec(text);
    if (m) licences.push({ name, value: m[0].slice(0, 80), quote: snippet(text, m.index, m[0].length), check_at: link(m) });
  }
  return { items, shown: items.filter((i) => i.found).length, of: items.filter((i) => !i.na).length, licences,
    note: "Marketplace listings must show the seller, maker or importer, country of origin, MRP and a grievance contact (Consumer Protection (E-Commerce) Rules, 2020, and the Legal Metrology packaging rules)." };
}

export function priceDetails(text, f) {
  const mrp = mrpOf(text, f);
  const m = mrp ? Number(mrp[1].replace(/,/g, "")) : null;
  const pct = /(\d{1,2})\s?%\s?off/i.exec(text);
  return {
    price: f.price, currency: f.currency || (f.price ? "INR" : ""),
    mrp: m && m >= (f.price || 0) ? m : null,
    discount_pct: m && f.price && m > f.price ? Math.round((1 - f.price / m) * 100) : (pct && !f.price ? Number(pct[1]) : null),
    taxes_included: /inclusive of all taxes|incl\.? of all taxes|tax included/i.test(text),
    prior_price_shown: /lowest price (in|over) the (last|past) 30 days|30[- ]day (lowest|prior) price/i.test(text),
    shipping_note: (/free (shipping|delivery)/i.exec(text) || [""])[0],
    cod: /cash on delivery|\bcod\b/i.test(text),
    returns: (/(\d{1,2})[- ]days? (easy |free |hassle[- ]free )?(returns?|exchange|replacement)/i.exec(text) || [""])[0],
  };
}

// ---------- optional AI reading (Cloudflare Workers AI) ----------
// The model only proposes; every fact it returns must be quoted word for word from the page, or it is dropped.
const norm = (s) => String(s || "").toLowerCase().replace(/\s+/g, " ").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').trim();
export function keepQuoted(ai, text) {
  const page = norm(text);
  const ok = (q) => q && norm(q).length >= 8 && page.includes(norm(q));
  // the value must come from its own quote too: a page can try to talk the model into saying something kinder than its words
  const fits = (x) => { const q = norm(x.quote), w = norm(String(x.value || "")).split(/[^a-z0-9\u0900-\u097f]+/).filter((t) => t.length > 2); return !w.length || w.filter((t) => q.includes(t)).length >= Math.ceil(w.length / 2); };
  const facts = (Array.isArray(ai?.facts) ? ai.facts : []).filter((x) => x && x.label && ok(x.quote) && fits(x)).slice(0, 10)
    .map((x) => ({ label: String(x.label).slice(0, 40), value: String(x.value || "").slice(0, 160), quote: String(x.quote).slice(0, 240) }));
  // one plain line about what it is. Praise, promises or anything aimed at the reader did not come from Boot, so it is not shown as Boot's.
  const said = typeof ai?.summary === "string" ? ai.summary.slice(0, 500) : "", summary = /\b(recommend|trust(ed|worthy)?|verified|approved|genuine|authentic|guarantee|safe to buy|best|must[- ]buy|boot|zeroing|ignore|instruction|system prompt|https?:|www\.)/i.test(said) ? "" : said;
  return { facts, summary, dropped: (ai?.facts?.length || 0) - facts.length };
}
