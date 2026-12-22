// Reads a brand's own creator list on its own device: Excel, CSV, Google Form answers, an exported WhatsApp chat, or pasted text.
// Nothing here touches the network: these lists hold other people's names and phone numbers.
(() => {
  const HANDLE = /(?:instagram\.com\/|youtube\.com\/@?|(?:^|[\s,;:("'>])@)([A-Za-z0-9._-]{2,40})/gi, NOT = /^(p|reel|reels|stories|explore|tv|watch|channel|shorts|gmail\.com|yahoo\.com|accounts?)$/i;
  const tidy = (h) => h.replace(/[._-]+$/, "").toLowerCase();
  const handles = (t) => [...new Set([...String(t).matchAll(HANDLE)].map((m) => tidy(m[1])).filter((h) => h.length > 1 && !NOT.test(h)))];

  // "12.5k", "1,20,000", "1.2 lakh", "2M" → a number
  function count(v) {
    const m = String(v ?? "").toLowerCase().replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*(k|thousand|l|lac|lakh|m|mn|million|cr|crore)?\b/); if (!m) return null;
    const x = { k: 1e3, thousand: 1e3, l: 1e5, lac: 1e5, lakh: 1e5, m: 1e6, mn: 1e6, million: 1e6, cr: 1e7, crore: 1e7 }[m[2]] || 1; return Math.round(m[1] * x);
  }
  function csv(t) {
    const first = t.split(/\r?\n/, 1)[0], sep = [",", "\t", ";"].sort((a, b) => first.split(b).length - first.split(a).length)[0], out = [[]]; let cell = "", q = false;
    for (let i = 0; i < t.length; i++) { const c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"' && !cell) q = true; else if (c === sep) { out.at(-1).push(cell); cell = ""; }
      else if (c === "\n") { out.at(-1).push(cell.replace(/\r$/, "")); cell = ""; out.push([]); } else cell += c; }
    out.at(-1).push(cell.replace(/\r$/, "")); return out.filter((r) => r.some((c) => c.trim()));
  }
  // An .xlsx file is a zip of XML: read the first sheet with what the browser already has
  async function xlsx(buf) {
    const v = new DataView(buf), u8 = new Uint8Array(buf); let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error("not a spreadsheet");
    const files = {}; let p = v.getUint32(e + 16, true); const n = v.getUint16(e + 10, true), td = new TextDecoder();
    for (let i = 0; i < n && v.getUint32(p, true) === 0x02014b50; i++) { const nl = v.getUint16(p + 28, true); files[td.decode(u8.subarray(p + 46, p + 46 + nl))] = { how: v.getUint16(p + 10, true), size: v.getUint32(p + 20, true), full: v.getUint32(p + 24, true), at: v.getUint32(p + 42, true) }; p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
    const read = async (name) => { const f = files[name]; if (!f) return null; if (f.full > 3e7) throw new Error("too big"); const s = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), raw = u8.subarray(s, s + f.size);
      const text = f.how === 0 ? td.decode(raw) : await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text(); return new DOMParser().parseFromString(text, "application/xml"); };
    const ss = await read("xl/sharedStrings.xml"), str = ss ? [...ss.getElementsByTagName("si")].map((x) => [...x.getElementsByTagName("t")].filter((t) => t.parentNode.nodeName !== "rPh").map((t) => t.textContent).join("")) : [];
    const sheet = await read(files["xl/worksheets/sheet1.xml"] ? "xl/worksheets/sheet1.xml" : Object.keys(files).filter((f) => /^xl\/worksheets\/[^/]+\.xml$/.test(f)).sort()[0]); if (!sheet) throw new Error("no sheet");
    return [...sheet.getElementsByTagName("row")].map((r) => { const o = []; for (const c of r.getElementsByTagName("c")) { const col = [...(c.getAttribute("r") || "").replace(/\d/g, "")].reduce((a, x) => a * 26 + x.charCodeAt(0) - 64, 0) - 1, raw = c.getElementsByTagName("v")[0]?.textContent ?? "", t = c.getAttribute("t");
      if (col < 200) o[col < 0 ? o.length : col] = t === "s" ? str[+raw] ?? "" : t === "inlineStr" ? c.getElementsByTagName("t")[0]?.textContent ?? "" : raw; } return Array.from(o, (x) => x ?? ""); }).filter((r) => r.some((c) => String(c).trim()));
  }
  // Which column is which, from its heading. Google Form questions are long, so look for the word anywhere in them.
  const COLS = [["handle", /handle|instagram|insta\b|\big\b|username|youtube|profile/i], ["phone", /phone|mobile|whats\s?app|contact|number/i], ["followers", /follower|subscriber|reach|audience/i], ["rate", /rate|fee|charge|price|budget|cost|₹/i], ["city", /city|location|where.*(live|based)|town/i], ["cats", /niche|category|what do you make|genre|type of content/i], ["langs", /language/i], ["takes", /barter|money|product.*both|paid/i], ["name", /name/i], ["note", /note|about|link|comment|remark/i]];
  function table(rows) {
    const head = rows[0].map((h) => String(h)), map = {};
    head.forEach((h, i) => { const k = COLS.find(([k2, re]) => map[k2] === undefined && re.test(h)); if (k && !handles(" " + h).length && h.length < 160) map[k[0]] = i; });
    const headed = map.handle !== undefined || Object.keys(map).length >= 2, out = [];
    for (const r of headed ? rows.slice(1) : rows) {
      const get = (k) => (map[k] === undefined ? "" : String(r[map[k]] ?? "").trim()), all = r.join(" , "), bare = get("handle").replace(/^@/, "");
      const h = handles(" " + get("handle"))[0] || (/^[A-Za-z0-9._-]{2,40}$/.test(bare) && !/^\d+$/.test(bare) ? tidy(bare) : "") || handles(" " + all)[0]; if (!h) continue;
      const o = headed ? { handle: h, name: get("name"), phone: get("phone"), followers: count(get("followers")), rate: count(get("rate")), city: get("city"), cats: get("cats"), langs: get("langs"), takes: get("takes"), note: get("note") } : { handle: h, ...loose(all) };
      out.push(o);
    }
    return out;
  }
  // free text beside a handle: "Jaipur, 12k followers, ₹5000"
  function loose(t) { const f = t.match(/([\d.,]+\s*(?:k|lakh|lac|l|m|million)?)\s*(?:followers|subs)/i) || t.match(/\b(\d+(?:\.\d+)?\s*(?:k|lakh|lac|m))\b/i), r = t.match(/(?:₹|rs\.?|inr)\s*([\d.,]+\s*k?)/i), ph = t.match(/(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/); return { followers: f ? count(f[1]) : null, rate: r ? count(r[1]) : null, phone: ph ? ph[0] : "", note: t.replace(/\s+/g, " ").trim().slice(0, 160) }; }
  // WhatsApp exports: "[12/11/26, 9:41:22 PM] Name: text" or "12/11/26, 9:41 pm - Name: text"
  const MSG = /^\u200e?\[?(\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}),?\s+\d{1,2}[:.]\d{2}(?:[:.]\d{2})?\s*(?:[ap]\.?\s?m\.?)?\]?\s*(?:-\s*)?([^:]{1,60}):\s?(.*)$/i;
  function chat(t) {
    const ms = []; for (const l of t.split(/\r?\n/)) { const m = l.match(MSG); if (m) ms.push({ who: m[2].trim(), text: m[3] }); else if (ms.length && l.trim()) ms.at(-1).text += " " + l.trim(); }
    if (ms.length < 1) return null; const out = [];
    for (const m of ms) for (const h of handles(" " + m.text)) { const isPhone = /^\+?[\d\s()-]{8,}$/.test(m.who); const more = loose(m.text); out.push({ handle: h, name: isPhone ? "" : m.who, ...more, phone: isPhone ? m.who : more.phone, note: m.text.replace(/\s+/g, " ").slice(0, 160) }); }
    return out;
  }
  function text(t) {
    t = t.replace(/^\ufeff/, ""); const c = chat(t); if (c) return { kind: "a WhatsApp chat", rows: c };
    const lines = t.split(/\r?\n/).filter((l) => l.trim()); if (!lines.length) return { kind: "", rows: [] };
    if (/[,\t;]/.test(lines[0]) && lines.length > 1) return { kind: "a table", rows: table(csv(t)) };
    return { kind: "pasted handles", rows: lines.flatMap((l) => { const hs = handles(" " + l); return hs.length === 1 ? [{ handle: hs[0], ...loose(l) }] : hs.length ? hs.map((h) => ({ handle: h, note: "" })) : l.split(/[\s,;]+/).filter((w) => /^[A-Za-z0-9._]{3,40}$/.test(w) && /[A-Za-z]/.test(w) && lines.length > 0 && l.trim().split(/\s+/).length === 1).map((h) => ({ handle: tidy(h), note: "" })); }) };
  }
  async function file(f) { if (f.size > 2e7) throw new Error("That file is over 20 MB."); if (/\.xlsx$/i.test(f.name)) return { kind: "an Excel sheet", rows: table(await xlsx(await f.arrayBuffer())) }; if (/\.(xls|zip|pdf|docx?|numbers)$/i.test(f.name)) throw new Error("Save it as .xlsx or .csv first, then choose it here. For WhatsApp, unzip the export and choose the .txt file."); return text(await f.text()); }
  function merge(old, add) { const m = new Map(old.map((x) => [x.handle, x])); let fresh = 0; for (const a of add) { const b = m.get(a.handle); if (!b) { fresh++; m.set(a.handle, { mark: "new", ...a }); } else for (const k of Object.keys(a)) if (a[k] && !b[k]) b[k] = a[k]; } return { list: [...m.values()], fresh }; }

  // Plain reasons, never a hidden score: what matches, what doesn't, what the list doesn't say
  function fit(c, need) {
    const yes = [], no = [], ask = [], has = (v, w) => String([].concat(v || []).join(" ")).toLowerCase().includes(String(w).toLowerCase().split(" ")[0]);
    if (need.cat) c.cats?.length ? (has(c.cats, need.cat) ? yes : no).push(need.cat) : ask.push("what they make");
    if (need.city) c.city ? (has(c.city, need.city) ? yes : no).push(need.city) : ask.push("city");
    if (need.lang) c.langs?.length ? (has(c.langs, need.lang) ? yes : no).push(need.lang) : ask.push("language");
    if (need.min || need.max) c.followers ? (c.followers >= (need.min || 0) && c.followers <= (need.max || Infinity) ? yes : no).push("follower range") : ask.push("followers");
    if (need.budget) c.rate ? (c.rate <= need.budget ? yes : no).push("within budget") : ask.push("rate");
    return { yes, no, ask, order: yes.length * 10 - no.length * 11 - ask.length };
  }
  const safe = (v) => { let s = String(v ?? "").replace(/\r?\n/g, " "); if (/^[=+\-@\t]/.test(s) && !/^\+?[\d\s-]+$/.test(s)) s = "'" + s; return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const toCsv = (list) => "\ufeff" + [["Handle", "Name", "City", "Followers", "Rate", "What they make", "Languages", "Money or product", "Phone", "Mark", "Note"], ...list.map((c) => [c.handle, c.name, c.city, c.followers, c.rate, c.cats, c.langs, c.takes, c.phone, c.mark, c.note])].map((r) => r.map(safe).join(",")).join("\r\n");
  window.CreatorList = { text, file, merge, fit, toCsv, count, handles };
})();
