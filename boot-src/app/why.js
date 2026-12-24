// Why a thing is in the results. People search "sustainable", "healthy" or "new"; those words prove nothing on their own.
// So Boot looks for what a page actually says it does, keeps the page's own words, and shows that beside each thing.
// Shared by Boot, the Zeroing app, the daily reading (scripts/price-watch.mjs) and the search pages (scripts/build-guides.mjs).
(() => {
  const FOOD = /Food|Wellness/, INSIDE = /Food|Wellness|Skincare|Hair/, GOODS = /Clothing|Accessories|Home|Stationery|Toys|Art|Music|Garden|Cleaning|Pets/;
  // id, groups it answers for, English, Hindi, the words that count, words that cancel it, only for these kinds of thing
  const WHY = [
    ["again", "earth", "Made from what was left over", "बची चीज़ों से बना", /\b(upcycl\w*|recycled|deadstock|repurpos\w*|reclaimed|left ?over (?:fabric|cloth|wood|yarn)|(?:temple|textile|fabric|plastic|agri\w*|crop|coconut|paper) waste|made from waste|discarded)\b/i, /not recycled/i],
    ["hand", "earth", "Made by hand", "हाथ से बना", /\b(hand[- ]?(?:woven|spun|loom|block|made|crafted|thrown|knit(?:ted)?|stitched|embroidered|painted|beaten|hammered|carved|poured|rolled|dyed|tufted|knotted|moulded|molded|cast|built)|handlooms?|khadi)\b/i, null, GOODS],
    ["dye", "earth", "Natural dyes", "प्राकृतिक रंग", /\b(natural(?:ly)?[- ](?:dye[ds]?|colou?red)|(?:plant|vegetable|botanical)[- ](?:based )?dye[ds]?|natural indigo|dyed with (?:madder|indigo|marigold|onion|pomegranate|turmeric))\b/i],
    ["organic", "earth health", "Their page says organic", "पेज कहता है: ऑर्गेनिक", /\b(organic(?:ally)?)\b(?! (?:shapes?|forms?|curves?|lines?|silhouettes?|textures?|patterns?|edges?|feel|search))/i, /\bnot organic|non-organic/i],
    ["grows", "earth", "Made from something that grows back fast", "जल्दी उगने वाली चीज़ से बना", /\b(bamboo|jute|hemp|coir|banana fib(?:re|er)|sabai|moonj|water hyacinth|cork|areca|sitalpati|kauna|palm leaf|luffa|loofah|lokta)\b/i, /bamboo (?:charcoal|extract|salt)/i, GOODS],
    ["pack", "earth", "Says no plastic in the pack", "पैक में प्लास्टिक नहीं", /\b(plastic[- ]free|no (?:single[- ]use )?plastics?|zero[- ]plastic|without plastic)\b/i],
    ["refill", "earth", "Can be refilled", "दोबारा भरा जा सकता है", /\b(refills?|refillable)\b/i],
    ["mend", "earth", "Can be mended", "मरम्मत हो सकती है", /\b(repairable|can be repaired|free repairs?|lifetime repairs?|re-?tinn?ing|re-?polish\w*|spare parts?|replaceable (?:lens\w*|parts?|soles?))\b/i, null, GOODS],
    ["nosugar", "health", "No added sugar", "ऊपर से चीनी नहीं", /\b(no (?:added|refined) sugar|zero added sugar|without (?:added |refined )?sugar|unsweetened|sugar[- ]free|refined sugar[- ]free)\b/i, null, FOOD],
    ["nopres", "health", "No preservatives", "प्रिज़र्वेटिव नहीं", /\b(no (?:added |artificial |chemical )*preservatives?|preservative[- ]free|without (?:any )?preservatives?|zero preservatives?)\b/i, null, FOOD],
    ["grain", "health", "Millets or whole grain", "मोटा या साबुत अनाज", /\b(millets?|ragi|jowar|bajra|kodo|foxtail|amaranth|whole ?(?:grains?|wheat)|multigrain|buckwheat)\b/i, null, FOOD],
    ["nopalm", "health", "No palm oil", "पाम ऑयल नहीं", /\b(no palm oil|palm oil[- ]free|without palm oil)\b/i, null, FOOD],
    ["nogluten", "health", "Gluten free, says the page", "पेज कहता है: ग्लूटेन नहीं", /\b(gluten[- ]free)\b/i, null, FOOD],
    ["vegan", "vegan", "Vegan, says the page", "पेज कहता है: वीगन", /\b(vegan|plant[- ]based)\b/i, /not vegan/i],
  ].map(([id, g, en, hi, re, not, only]) => ({ id, g: g.split(" "), en, hi, re, not, only }));
  const BY = Object.fromEntries(WHY.map((w) => [w.id, w])); BY.full = { id: "full", g: ["health"], en: "Lists everything inside", hi: "अंदर क्या है, सब लिखा है" }; BY.new = { id: "new", g: ["new"], en: "New here", hi: "यहाँ नया" };

  // reads one thing's own words; gives [id, the page's words around it, at most twelve]
  const clean = (t) => String(t || "").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
  function read(text, cat = "") {
    const t = clean(text), out = [];
    for (const w of WHY) { if (w.only && !w.only.test(cat)) continue; const m = w.re.exec(t); if (!m || (w.not && w.not.test(t))) continue;
      const s = Math.max(...[". ", "! ", "? ", "• ", "| ", "\n"].map((x) => t.lastIndexOf(x, m.index) + 1), 0), rest = t.slice(s).split(/(?<=[.!?])\s|[•|]/)[0].trim().split(" "), at = t.slice(s, m.index).trim().split(" ").filter(Boolean).length, from = Math.max(0, Math.min(at - 5, rest.length - 12)); // the sentence it sits in, cut to twelve words around it
      out.push([w.id, rest.slice(from, from + 12).join(" ").replace(/[,;:–-]+$/, "").slice(0, 96)]); }
    return out;
  }
  const DAY = 864e5, fresh = (i) => !!i.added && Date.now() - Date.parse(i.added) < 60 * DAY;
  function of(i) { // every reason we hold for a thing: from the daily reading if there is one, otherwise from its name
    if (i.__why) return i.__why; const r = new Map();
    for (const [id, q] of i.w || []) if (BY[id]) r.set(id, q); if (!r.size) for (const [id] of read(`${i.name}. ${i.price_note || ""}`, i.category)) r.set(id, "");
    if ((i.tags || []).includes("handloom") && !r.has("hand") && GOODS.test(i.category)) r.set("hand", ""); if ((i.tags || []).includes("upcycled") && !r.has("again")) r.set("again", "");
    if (INSIDE.test(i.category) && i.gold && !/\bfull_list\b/.test(i.gold[3] || "")) r.set("full", ""); if (fresh(i)) r.set("new", "");
    const v = [...r]; try { Object.defineProperty(i, "__why", { value: v, enumerable: false }); } catch { /* frozen: fine */ } return v;
  }
  // the words people use, and what they stand for
  const SAY = [
    ["earth", /(^|\s)(sustainabl[ey]|sustainability|eco[- ]?friendly|eco|environment(?:ally)?[- ]?friendly|ethical(?:ly)?|conscious|responsibl[ey]|zero[- ]waste|green(?=\s+(?:products?|brands?|gifts?|living))|planet[- ]friendly|earth[- ]friendly|टिकाऊ|इको ?फ़?्?रें?डली|पर्यावरण(?:[- ]अनुकूल)?|tikau)(?=\s|$)/gi],
    ["health", /(^|\s)(health(?:y|ier|iest)?|nutritious|wholesome|guilt[- ]free|clean[- ]label|junk[- ]free|सेहतमंद|हेल्दी|पौष्टिक|स्वस्थ|sehatmand|swasth)(?=\s|$)/gi],
    ["new", /(^|\s)(new(?!\s+(?:year|delhi|born|mom|mum|baby|home))|newest|latest|new arrivals?|just in|नया|नई|नए|naya|nayi)(?=\s|$)/gi],
    ["again", /(^|\s)(upcycled|recycled|अपसाइकल्ड|रीसाइकल्ड)(?=\s|$)/gi], ["hand", /(^|\s)(hand[- ]?made|hand[- ]?crafted|हाथ से बन[ाीे]|हस्तनिर्मित)(?=\s|$)/gi], ["organic", /(^|\s)(organic|ऑर्गेनिक|जैविक)(?=\s|$)/gi], ["vegan", /(^|\s)(vegan|plant[- ]based|वीगन)(?=\s|$)/gi],
    ["dye", /(^|\s)(natural(?:ly)?[- ]dye[ds]?|plant[- ]dye[ds]?|प्राकृतिक रंग)(?=\s|$)/gi], ["pack", /(^|\s)(plastic[- ]free|no plastic|बिना प्लास्टिक)(?=\s|$)/gi], ["refill", /(^|\s)(refills?|refillable)(?=\s|$)/gi],
    ["nosugar", /(^|\s)(sugar[- ]free|no (?:added )?sugar|without sugar|बिना चीनी|शुगर ?फ़?्?री)(?=\s|$)/gi], ["nopres", /(^|\s)(preservative[- ]free|no preservatives?)(?=\s|$)/gi], ["nogluten", /(^|\s)(gluten[- ]free)(?=\s|$)/gi], ["nopalm", /(^|\s)(palm oil[- ]free|no palm oil)(?=\s|$)/gi],
  ];
  const GROUP = { earth: 1, health: 1, new: 1, vegan: 1 }, idsOf = (g) => new Set(GROUP[g] ? Object.values(BY).filter((w) => w.g.includes(g)).map((w) => w.id) : [g]);
  const HEAD = {
    earth: ["“Sustainable” is easy to write. These are the things whose pages say what they actually do.", "“टिकाऊ” लिखना आसान है। यहाँ वे चीज़ें हैं जिनके पेज बताते हैं कि वे असल में क्या करते हैं।"],
    health: ["We can't tell you what is healthy for you. These pages tell you what is inside, or what is left out.", "आपके लिए सेहतमंद क्या है, यह हम नहीं कह सकते। ये पेज बताते हैं कि अंदर क्या है, या क्या नहीं है।"],
    new: ["New on the shelves in the last two months.", "पिछले दो महीनों में शेल्फ़ पर आई चीज़ें।"], "": ["Each one says so on its own page.", "हर एक के अपने पेज पर यह लिखा है।"],
  };
  // "healthy snacks for kids under 300" → asks for the health reasons, and leaves "snacks for kids under 300" for the ordinary search
  function want(q) {
    let t = ` ${String(q || "")} `; const asked = []; for (const [g, re] of SAY) { re.lastIndex = 0; const u = t.replace(re, " "); if (u !== t) { asked.push(g); t = u; } }
    if (!asked.length) return { on: false, rest: String(q || "").trim(), fit: () => true, n: () => 0, say: () => "" };
    const sets = asked.map(idsOf), rest = t.replace(/\s+/g, " ").trim(), okay = (i) => !asked.includes("health") || (rest ? INSIDE : FOOD).test(i.category), hits = (i) => of(i).filter(([id]) => sets.some((s) => s.has(id)));
    return { on: true, asked, rest, fit: (i) => okay(i) && sets.every((s) => of(i).some(([id]) => s.has(id))), n: (i) => hits(i).length + (hits(i).some(([, q]) => q) ? .5 : 0),
      say: (i, hi) => { const l = hits(i).sort((a, b) => (a[0] === "full") - (b[0] === "full") || (a[0] === "new") - (b[0] === "new")).slice(0, 2); return l.map(([id]) => BY[id][hi ? "hi" : "en"]).join(" · "); }, quote: (i) => hits(i).find(([, q]) => q)?.[1] || "", head: (hi) => (HEAD[asked.find((a) => HEAD[a])] || HEAD[""])[hi ? 1 : 0] };
  }
  const API = { WHY, BY, read, of, want, clean, idsOf };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else window.ZWhy = API;
})();
