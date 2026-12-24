// Boot Lens: read a photo once with a vision model, never store it. Returns what the item looks like, and any label text it can read.
import { labelDetails } from "./product.js";

export const LENS_MODEL = "@cf/meta/llama-3.2-11b-vision-instruct";
const MAX = 1_600_000; // base64 characters, about 1.2 MB of JPEG

const PROMPT = `You are reading one photo for an Indian shopping helper. It may be a product, a pack or label, someone wearing or using a product, a screenshot of a shop page, app or ad, or a bill. Reply with JSON only, no prose:
{"image_kind":"one of product, label, worn, screenshot, ad, bill, other","item":"the kind of product, in 2-4 plain words, e.g. face gel jar, cotton kurta (not the brand)","product_name":"the product's name only if printed or shown, else empty","category":"one of Skincare, Hair and body, Clothing, Accessories, Food, Home, Stationery, Other","colours":["..."],"material":"if visible, else empty","pattern_or_craft":"e.g. block print, handloom, embroidery, else empty","brand_seen":"brand name only if clearly printed, else empty","web_address":"any website or shop link visible in the image, exactly as shown, else empty","price_seen":"any price shown, exactly as written, else empty","label_text":"every word printed on any label, pack or screen you can read, exactly as written, else empty","confidence":"high, medium or low"}
Never guess a brand, a link or a number you cannot read.`;

export function parseLens(raw) {
  let o = {};
  if (raw && typeof raw === "object") o = raw; // some models return the JSON already parsed
  else { const m = String(raw || "").match(/\{[\s\S]*\}/); try { o = m ? JSON.parse(m[0]) : {}; } catch { o = {}; }
    if (!o.item) { // cut off or badly written JSON (long label text does this): take each field that is readable
      const t = String(raw || ""); for (const k of ["image_kind", "item", "product_name", "category", "material", "pattern_or_craft", "brand_seen", "web_address", "price_seen", "label_text", "confidence"]) { const f = t.match(new RegExp(`"${k}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)`)); if (f && !o[k]) o[k] = f[1].replace(/\\[nrt]/g, " ").replace(/\\(.)/g, "$1"); }
      const c = t.match(/"colours"\s*:\s*\[([^\]]*)/); if (c && !o.colours) o.colours = [...c[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
    } }
  const str = (v, n) => { const t = String(v ?? "").replace(/[<>]/g, "").trim(); return /^(empty|none|n\/?a|null|unknown|-)$/i.test(t) ? "" : t.slice(0, n); };
  const cats = ["Skincare", "Hair and body", "Clothing", "Accessories", "Food", "Home", "Stationery", "Other"];
  return {
    item: str(o.item, 60), category: cats.includes(o.category) ? o.category : "Other",
    colours: (Array.isArray(o.colours) ? o.colours : []).map((c) => str(c, 20)).filter(Boolean).slice(0, 4),
    material: str(o.material, 40), craft: str(o.pattern_or_craft, 40), brand: str(o.brand_seen, 40),
    kind: ["product", "label", "worn", "screenshot", "ad", "bill", "other"].includes(o.image_kind) ? o.image_kind : "other",
    name: str(o.product_name, 120), link: str(o.web_address, 300), price: str(o.price_seen, 40),
    label_text: str(o.label_text, 1500), confidence: ["high", "medium", "low"].includes(o.confidence) ? o.confidence : "low",
  };
}

const WORDS = [["Hair and body", /shampoo|conditioner|hair|soap|body (wash|lotion|butter|scrub)|deodorant|perfume|attar|bath/i], ["Skincare", /cream|serum|gel|face|skin|sunscreen|lotion|lip|moisturi|toner|cleanser|cosmetic|make-?up|kajal|spf/i], ["Clothing", /kurta|saree|sari|shirt|dress|trouser|pant|jacket|dupatta|stole|scarf|shawl|top|skirt|lehenga|cloth|jean/i], ["Accessories", /bag|wallet|shoe|sandal|jutti|chappal|sunglass|glasses|belt|watch|jewel|earring|necklace|ring|bangle/i], ["Food", /tea|coffee|chocolate|spice|masala|honey|ghee|snack|cookie|pickle|sauce|flour|millet|oil|food|drink|juice|bar\b/i], ["Stationery", /notebook|journal|diary|pen|paper|card|calendar|planner/i], ["Home", /cup|mug|bowl|plate|vase|lamp|cushion|bedsheet|towel|rug|curtain|candle|incense|pot|bottle|furniture|chair|basket|decor/i]];
const kindOf = (t) => (WORDS.find(([, re]) => re.test(t)) || ["Other"])[0];

export async function lens(env, body) {
  const img = String(body.image || "").replace(/^data:image\/\w+;base64,/, "");
  if (!img) return { error: "Add a photo first." };
  if (img.length > MAX) return { error: "That photo is too large. Boot shrinks photos before sending; try again or use a smaller one." };
  if (!/^[A-Za-z0-9+/=]+$/.test(img.slice(0, 200))) return { error: "That doesn't look like a photo." };
  if (!env.AI) return { error: "Photo reading isn't switched on for this engine." };
  let bytes; try { bytes = Uint8Array.from(atob(img), (c) => c.charCodeAt(0)); } catch { return { error: "That doesn't look like a photo." }; }
  const run = () => env.AI.run(LENS_MODEL, { image: [...bytes], prompt: PROMPT, max_tokens: 600 });
  let out;
  try { out = await run(); } catch (e) {
    // Meta's model asks for a one-time licence agreement on each account.
    if (/agree/i.test(String(e?.message || e))) { await env.AI.run(LENS_MODEL, { prompt: "agree" }).catch(() => {}); out = await run(); } else throw e;
  }
  const rawText = typeof out === "string" ? out : out?.response ?? out?.result?.response ?? out;
  const seen = parseLens(rawText);
  if (!seen.item) { // never leave someone with nothing: ask one very simple question instead
    try { const o2 = await env.AI.run(LENS_MODEL, { image: [...bytes], prompt: "What product is the main thing in this photo? Answer with only its plain name in 1 to 4 words, for example: face cream tube, cotton kurta, wooden toy. If there are several, name the kind they share.", max_tokens: 20 });
      const t = String(typeof o2 === "string" ? o2 : o2?.response ?? "").replace(/^(the|a|an|this is|it is|it's)\s+/i, "").replace(/[^\p{L}\p{N} '-]/gu, " ").replace(/\s+/g, " ").trim(); if (t && t.split(" ").length <= 8 && !/sorry|cannot|can't|unable/i.test(t)) seen.item = t.toLowerCase().slice(0, 60); } catch { /* the app offers choices instead */ }
  }
  if (seen.category === "Other" && seen.item) seen.category = kindOf(seen.item + " " + seen.name + " " + seen.label_text.slice(0, 200));
  const words = [seen.name || seen.item, seen.material, seen.craft, ...seen.colours].filter(Boolean).join(" ");
  // a link seen on a screenshot or ad: hand it back so the app can run a full page check
  let link = ""; const m = (seen.link + " " + seen.label_text).match(/\b((?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:in|com|co\.in|org|shop|store)(?:\/[^\s"']*)?)/i);
  if (m) link = /^https?:/i.test(m[1]) ? m[1] : "https://" + m[1];
  const label = seen.label_text ? labelDetails(seen.label_text, { name: seen.item }) : null;
  return { seen, search: words, label, link, ...(seen.item ? {} : { unread: (typeof rawText === "string" ? rawText : JSON.stringify(rawText)).slice(0, 300) }), note: "Read from your photo once and not stored. Check anything important on the pack itself." };
}
