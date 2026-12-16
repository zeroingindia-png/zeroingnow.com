// Boot by Zeroing: read any product page and check it, critically, against the Zeroing standard
// (https://zeroingnow.com/standards.html). The page can only show what the brand says about itself,
// so every result quotes its evidence and says what to ask the brand when the page cannot answer.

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

const nameOf = (v) => (typeof v === "string" ? v : v && (v.name || v["@id"])) || "";

function offerOf(product) {
  const o = [].concat(product?.offers || [])[0] || {};
  const price = Number(o.price ?? o.lowPrice ?? o.priceSpecification?.price);
  return { price: Number.isFinite(price) && price > 0 ? price : null, currency: o.priceCurrency || o.priceSpecification?.priceCurrency || "" };
}

export function productFacts(url, p) {
  const ld = p.products[0] || {};
  const offer = offerOf(ld);
  const metaPrice = Number(p.meta["product:price:amount"] || p.meta["og:price:amount"]);
  const brand = nameOf(ld.brand) || p.meta["og:site_name"] || "";
  let name = nameOf(ld.name) || p.meta["og:title"] || p.title;
  // Shops append their own name to titles ("Gel | INDSO"); drop it when it repeats the brand.
  const tail = /\s*[|\u2013\u2014-]\s*([^|\u2013\u2014-]+)$/.exec(name);
  if (tail && brand && tail[1].trim().toLowerCase() === brand.toLowerCase()) name = name.slice(0, tail.index);
  return {
    name,
    brand,
    price: offer.price ?? (Number.isFinite(metaPrice) && metaPrice > 0 ? metaPrice : null),
    currency: offer.currency || p.meta["product:price:currency"] || p.meta["og:price:currency"] || "",
    country_of_origin: nameOf(ld.countryOfOrigin),
    material: [].concat(ld.material || []).map(nameOf).join(", "),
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
  const maker = find(text, /(manufactured by|marketed by|made by|crafted by|woven by|stitched by|packed by|our (artisans?|weavers?|karigars?|workshop|studio|unit))\b/i);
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

const VAGUE = /eco[- ]friendly|sustainabl[ey]|\bgreen\b|conscious|earth[- ]friendly|planet[- ]friendly|biodegradable|compostable|plastic[- ]free|carbon[- ]neutral|zero[- ]waste|ethical(ly)?/i;
const SPECIFIC = /\d{1,3}\s?%\s*recycled|recycled (cotton|polyester|paper|plastic|glass|aluminium|pet)|organic cotton|\bgots\b|\bfsc\b|oeko[- ]tex|refill(able)?|repair(s|ed|ing)?\b|reusable|glass (jar|bottle)|aluminium (tin|bottle|can)|paper (box|packaging|tape)|no plastic (in|for) (packaging|shipping)|natural dyes?|azo[- ]free|vegetable[- ]tanned|upcycled|deadstock|is ?17088|en ?13432/i;

function sustainability(text) {
  const vague = find(text, VAGUE, 2), specific = find(text, SPECIFIC, 2);
  const checker = find(text, /(checked|certified|audited|verified|tested) by|certificate/i, 1);
  if (specific.length && checker.length) return { status: "meets", evidence: [...specific, checker[0]], why: "Shows specific practices and says who checked them.", ask: "" };
  if (specific.length) return { status: "partly", evidence: specific, why: "Shows a specific practice but not who checked it: the founder, or someone independent.", ask: `Who checked "${specific[0].phrase}"?` };
  if (vague.length) return { status: "fails", evidence: vague, why: "Uses words like “sustainable” or “eco-friendly” without a single specific practice. The standard asks for the practice, not the word.",
    ask: `What exactly makes it "${vague[0].phrase}": which material, packaging or process, and who checked it?` };
  return { status: "missing", evidence: [], why: "Says nothing about materials, packaging or care.", ask: "What is it packed in, and how should it be cared for or disposed of?" };
}

function price(text, f) {
  const flags = [];
  const urgency = find(text, /only \d+ left|hurry|ends (today|tonight|in \d)|limited[- ]time|last chance|selling fast|\d+ (people|others) (are )?(viewing|bought|looking)/i, 1);
  if (urgency.length) flags.push({ ...urgency[0], note: "Urgency must be true at that moment; false urgency is a dark pattern under India's 2023 CCPA guidelines." });
  const mrp = /(?:mrp|was|original price|regular price|m\.r\.p\.?)\s*:?\s*(?:₹|rs\.?|inr)?\s?([\d,]+(?:\.\d{1,2})?)/i.exec(text);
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

export function productCheck(url, p) {
  if (p.text.length < 3000 && ROBOT_WALL.test(p.text)) throw new Error("That shop showed a robot check instead of the product. Try the brand's own product page, or another link.");
  const f = productFacts(url, p);
  const text = p.text;
  const results = { origin: origin(text, f), honesty: honesty(text), craft: craft(text, f), design: design(text, f), culture: culture(text), sustainability: sustainability(text), price: price(text, f) };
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
  return {
    url, product: f, verdict, score: { points: score, out_of: GUIDES.length * 2 },
    label: labelDetails(text), pricing: priceDetails(text, f),
    guidelines,
    questions: guidelines.filter((g) => g.ask).map((g) => ({ guideline: g.name, ask: g.ask })),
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

// ---------- label and price details: what Indian rules ask a listing to show ----------
const LABEL = [
  ["maker", "Maker or marketer, with address", /(manufactured|marketed|packed|imported) by\s*[:\-]?\s*[A-Z][^.\n]{6,120}/i],
  ["origin", "Country of origin", /country of origin\s*[:\-]?\s*[a-z ]{3,30}|made in india/i],
  ["quantity", "Net quantity", /\bnet\s*(qty|quantity|wt|weight|content|vol(ume)?)\.?\s*[:\-]?\s*\d+(\.\d+)?\s*(g|gm|kg|ml|l|pcs|pieces|units?)\b/i],
  ["mrp", "MRP (inclusive of all taxes)", /\bm\.?r\.?p\.?\b[^.\n]{0,40}(₹|rs\.?|inr)?\s?[\d,]+|inclusive of all taxes/i],
  ["best_before", "Best before or expiry", /best before|use before|expiry|expires|shelf life|\bexp\.?\s*date|\bmfg\.?\s*date|date of manufacture/i],
  ["care", "Customer care contact", /customer care|consumer care|grievance officer|support@|care@|helpline|\+91[\s-]?\d{5}[\s-]?\d{5}/i],
  ["ingredients", "Full ingredient or material list", /\b(full |all |key )?ingredients\b\s*[:\-]|\binci\b|\bcomposition\s*[:\-]|\bmaterials?\s*[:\-]|\bfabric\s*[:\-]|\d{1,3}\s?%\s*(cotton|linen|silk|wool|polyester)/i],
];
const LICENCES = [
  ["FSSAI", /fssai[^0-9]{0,30}(\d{14})/i, (n) => "https://foscos.fssai.gov.in/"],
  ["Cosmetic licence (CDSCO)", /(cosmetic|mfg\.?|manufacturing)\s*(lic(ence|ense)?\.?|lic\.?)\s*(no\.?|number)?\s*[:\-]?\s*([A-Z0-9/\-]{5,30})/i, () => "https://cdscoonline.gov.in/"],
  ["BIS", /\b(IS\s?\d{3,5}|CM\/L-\d{7,10}|R-\d{8})\b/, () => "https://www.manakonline.in/"],
  ["AYUSH licence", /ayush[^.\n]{0,40}(lic(ence|ense)?|no\.?)\s*[:\-]?\s*([A-Z0-9/\-]{4,30})/i, () => "https://ayush.gov.in/"],
  ["GSTIN", /\b\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/, () => "https://services.gst.gov.in/services/searchtp"],
  ["Handloom Mark", /handloom mark[^.\n]{0,40}/i, () => "https://handloommark.gov.in/"],
];

export function labelDetails(text) {
  const items = LABEL.map(([key, name, re]) => {
    const m = re.exec(text);
    return { key, name, found: Boolean(m), quote: m ? m[0].replace(/\s+/g, " ").trim().slice(0, 110) : "" };
  });
  const licences = [];
  for (const [name, re, link] of LICENCES) {
    const m = re.exec(text);
    if (m) licences.push({ name, value: m[0].slice(0, 80), quote: snippet(text, m.index, m[0].length), check_at: link(m) });
  }
  return { items, shown: items.filter((i) => i.found).length, of: items.length, licences,
    note: "Marketplace listings must show the seller, maker or importer, country of origin, MRP and a grievance contact (Consumer Protection (E-Commerce) Rules, 2020, and the Legal Metrology packaging rules)." };
}

export function priceDetails(text, f) {
  const mrp = /(?:mrp|m\.r\.p\.?|was|original price|regular price)\s*:?\s*(?:₹|rs\.?|inr)?\s?([\d,]+(?:\.\d{1,2})?)/i.exec(text);
  const m = mrp ? Number(mrp[1].replace(/,/g, "")) : null;
  const pct = /(\d{1,2})\s?%\s?off/i.exec(text);
  return {
    price: f.price, currency: f.currency || (f.price ? "INR" : ""),
    mrp: m && m >= (f.price || 0) ? m : null,
    discount_pct: m && f.price && m > f.price ? Math.round((1 - f.price / m) * 100) : (pct ? Number(pct[1]) : null),
    taxes_included: /inclusive of all taxes|incl\.? of all taxes|tax included/i.test(text),
    prior_price_shown: /lowest price (in|over) the (last|past) 30 days|30[- ]day (lowest|prior) price/i.test(text),
    shipping_note: (/free (shipping|delivery)/i.exec(text) || [""])[0],
    cod: /cash on delivery|\bcod\b/i.test(text),
    returns: (/(\d{1,2})[- ]day (easy )?(returns?|exchange|replacement)/i.exec(text) || [""])[0],
  };
}

// ---------- optional AI reading (Cloudflare Workers AI) ----------
// The model only proposes; every fact it returns must be quoted word for word from the page, or it is dropped.
const norm = (s) => String(s || "").toLowerCase().replace(/\s+/g, " ").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').trim();
export function keepQuoted(ai, text) {
  const page = norm(text);
  const ok = (q) => q && norm(q).length >= 8 && page.includes(norm(q));
  const facts = (Array.isArray(ai?.facts) ? ai.facts : []).filter((x) => x && x.label && ok(x.quote)).slice(0, 10)
    .map((x) => ({ label: String(x.label).slice(0, 40), value: String(x.value || "").slice(0, 160), quote: String(x.quote).slice(0, 240) }));
  const summary = typeof ai?.summary === "string" ? ai.summary.slice(0, 500) : "";
  return { facts, summary, dropped: (ai?.facts?.length || 0) - facts.length };
}
