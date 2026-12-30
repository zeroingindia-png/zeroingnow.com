// Boot guides core: plain functions shared by the app (browser) and the guide builder and tests (Node).
// Everything here works only from catalogue fields. Nothing is invented: what the catalogue doesn't hold is "not shown".
(function (root) {
  "use strict";

  const norm = (t) => String(t ?? "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f\u093c]/g, "").replace(/\u0901/g, "\u0902"); // साडी is साड़ी, चाँदी is चांदी
  const STOP = new Set("a an and the of for with in on to by from at or set pack pcs piece pieces size one two three new our your this that is are be it its g gm kg ml l cm mm x".split(" "));
  const stem = (w) => (/(ss|x|z|ch|sh)es$/.test(w) ? w.slice(0, -2) : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w); // shoes → shoe, dresses → dress
  const words = (t) => norm(t).split(/[^a-z0-9\u0900-\u097f]+/).filter(Boolean);
  const tokens = (t) => words(t).filter((w) => w.length > 1 && !STOP.has(w) && !/^\d+(ml|gms?|kg|mg|ltr|cm|mm|pcs?)?$/.test(w)).map(stem);

  // Words shoppers use interchangeably, in English, Hindi and Indian English. Each group is one meaning.
  const SYN = [
    ["kurta", "kurti", "कुर्ता", "कुर्ती", "kurtha"], ["saree", "sari", "साड़ी", "saari"], ["dupatta", "stole", "दुपट्टा", "chunni", "odhni"], ["pyjama", "pajama", "पजामा", "pyjamas"],
    ["lehenga", "लहंगा", "lehnga"], ["salwar", "सलवार", "shalwar"], ["jhola", "tote", "bag", "बैग", "झोला"], ["sling", "crossbody"], ["wallet", "purse"],
    ["sunglass", "shade", "चश्मा", "eyewear"], ["earring", "झुमका", "झुमके", "झुमकी", "jhumka", "jhumki", "jhumke"], ["necklace", "हार", "haar"], ["bangle", "चूड़ी", "कड़ा", "kada", "chudi"],
    ["ghee", "घी", "ghi"], ["chai", "tea", "चाय"], ["coffee", "kaapi", "कॉफी", "कॉफ़ी", "kapi"], ["haldi", "turmeric", "हल्दी"], ["honey", "शहद", "shahad"], ["jaggery", "गुड़", "gur", "gud"],
    ["achaar", "अचार", "achar", "pickle"], ["masala", "मसाला", "spice"], ["atta", "आटा", "flour"], ["namkeen", "नमकीन", "snack", "chip"], ["mithai", "मिठाई", "sweet"],
    ["chocolate", "चॉकलेट", "choco", "cacao", "cocoa"], ["millet", "ragi", "bajra", "jowar"], ["muesli", "granola"],
    ["sabun", "soap", "साबुन"], ["tel", "oil", "तेल"], ["moisturiser", "क्रीम", "moisturizer", "cream", "lotion"], ["sunscreen", "सनस्क्रीन", "sunblock", "spf"],
    ["facewash", "cleanser"], ["serum", "essence"], ["kajal", "काजल", "kohl"], ["lip", "lipbalm"], ["shampoo", "शैंपू", "शैम्पू", "shampu"], ["jewellery", "jewelry", "jewelery", "jewellry", "ज्वेलरी", "गहने", "गहना", "gehna"], ["bottle", "bottel", "botal", "बोतल"], ["pottery", "ceramic", "stoneware", "सिरेमिक"], ["silver", "चांदी", "चाँदी", "chandi"], ["embroidery", "embroidered", "कढ़ाई"], ["deodorant", "deo"],
    ["diya", "lamp", "दीया", "दीपक"], ["agarbatti", "अगरबत्ती", "incense", "dhoop"], ["candle", "मोमबत्ती"], ["mug", "cup", "कप", "कुल्हड़", "kulhad"], ["thali", "plate", "थाली"], ["katori", "कटोरी", "bowl"],
    ["dhurrie", "durrie", "rug", "carpet"], ["chadar", "चादर", "bedsheet", "bedcover"], ["cushion", "pillow"], ["towel", "तौलिया", "gamcha"],
    ["notebook", "कॉपी", "डायरी", "journal", "diary"], ["gift", "तोहफ़ा", "उपहार", "गिफ्ट", "present", "tohfa"], ["cotton", "सूती", "sooti", "suti", "mul", "mulmul"], ["silk", "रेशम", "रेशमी", "सिल्क", "resham"], ["wool", "ऊनी", "ऊन", "woollen", "woolen"], ["brass", "पीतल", "pital"], ["copper", "तांबा", "tamba"], ["shirt", "शर्ट", "कमीज़"], ["perfume", "इत्र", "attar", "ittar"], ["leather", "चमड़ा"], ["toy", "खिलौना", "खिलौने", "khilona", "khilone"], ["doll", "गुड़िया", "gudiya"], ["shoe", "जूते", "जूता", "joote", "juta", "footwear", "loafer", "sneaker", "slip-on"], ["sandal", "सैंडल", "सैंडिल", "चप्पल", "chappal", "slipper", "slide", "flip"], ["jutti", "जूती", "mojari"],
    ["cookware", "बर्तन", "bartan", "patili", "kadai", "tawa", "utensil"], ["clay", "मिट्टी", "mitti", "earthen", "terracotta"], ["bamboo", "बांस", "बाँस", "baans"], ["basket", "टोकरी", "tokri"], ["curtain", "पर्दा", "पर्दे", "parda"], ["chair", "कुर्सी", "kursi"], ["quilt", "रजाई", "razai"],
    ["painting", "पेंटिंग", "चित्र", "chitra", "artwork"], ["trip", "यात्रा", "yatra", "tour", "travel", "journey"], ["pad", "पैड", "napkin", "menstrual", "period"], ["shawl", "शॉल", "shaal", "pashmina"], ["paper", "काग़ज़", "कागज", "kagaz"], ["coconut", "नारियल", "nariyal"], ["handloom", "हथकरघा", "handwoven"], ["blockprint", "block", "ब्लॉक"], ["print", "printed", "प्रिंट", "छपाई"], ["khadi", "खादी"],
    ["red", "लाल", "lal"], ["blue", "नीला", "नीली", "neela", "neeli"], ["green", "हरा", "हरी"], ["yellow", "पीला", "पीली"], ["pink", "गुलाबी", "gulabi"], ["black", "काला", "काली"], ["white", "सफ़ेद", "सफेद", "safed"], ["orange", "नारंगी"], ["purple", "बैंगनी"], ["brown", "भूरा", "भूरी"],
  ].map((g) => g.map((w) => stem(norm(w))));
  const SYN_OF = new Map();
  for (const g of SYN) for (const w of g) SYN_OF.set(w, g);

  // Up to one or two typos, depending on length (a simple edit distance with an early stop).
  function within(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return false;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let best = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], prev[j - 2] + 1);
        best = Math.min(best, cur[j]);
      }
      if (best > max) return false;
      prev = cur;
    }
    return prev[b.length] <= max;
  }
  const typoBudget = (w) => (w.length >= 8 ? 2 : w.length >= 4 ? 1 : 0);

  // People type the way they talk: "gift for mother under 1000", "1000 से कम साड़ी", "I want a good soap below ₹300".
  // Take out the budget and the filler, and keep the thing they are looking for.
  // Who it is for ranks and rules things out; it never has to appear in the name.
  const WHOM = [["women", /(^|\s)(women'?s?|woman|womens|lad(?:y|ies)'?s?|girls?'?s?|female|महिला|महिलाओं|औरतों|लड़कियों|लड़की)(?=\s|$)/gi], ["men", /(^|\s)(men'?s?|mens|man|gents?'?s?|boys?'?s?|male|पुरुष|पुरुषों|मर्दों|लड़कों|लड़का)(?=\s|$)/gi], ["kids", /(^|\s)(kids?'?s?|child(?:ren)?'?s?|bab(?:y|ies)'?s?|toddlers?|infants?|बच्चों|बच्चे|बच्चा|शिशु)(?=\s|$)/gi]];
  function forWhom(it) { const n = norm(it.name); return /\b(women|woman|ladies|girl)/.test(n) ? "women" : /\b(men|man|gents|boy)('?s)?\b/.test(n) ? "men" : it.category === "Toys and kids" || /\b(kid|child|children|baby|toddler)/.test(n) ? "kids" : ""; }
  const PEOPLE = /(^|\s)(mother|mom|mum|mummy|maa|dad|father|papa|parents?|sister|brother|wife|husband|girlfriend|boyfriend|gf|bf|friends?|boss|teacher|him|her|them|मां|माँ|मम्मी|पापा|पिता|बहन|भाई|पत्नी|पति|दोस्त)(?=\s|$)/gi;
  const FILLER = /(^|\s)(i|i'm|am|is|are|me|my|we|you|do|does|have|has|any|which|what|where|can|could|would|like|give|sell|that|of|want|need|looking|find|show|buy|get|best|good|nice|cheap|affordable|some|something|anything|things?|products?|online|please|budget|price|rs|rupees?|under|below|within|upto|up|than|less|max|maximum|के|लिए|का|की|को|में|कुछ|अच्छा|अच्छी|अच्छे|सस्ता|सस्ती|चाहिए|मुझे|रुपये|रुपए|रुपयों)(?=\s|$)/gi;
  function ask(raw) {
    let t = String(raw || "").trim(), max = 0, whom = ""; const num = (n, k) => Math.round(Number(String(n).replace(/,/g, "")) * (k ? 1000 : 1));
    t = t.replace(/(?:under|below|less than|within|upto|up to|max(?:imum)?|budget(?: of)?)\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)\s*(k\b)?(?:\s*(?:rs|rupees?|\/-))?/i, (m, n, k) => { max = num(n, k); return " "; });
    if (!max) t = t.replace(/(?:₹|rs\.?\s*)?([\d,]+)\s*(k\b)?\s*(?:रुपये|रुपए|रु\.?|rs|rupees?)?\s*(?:से कम|के अंदर|के अन्दर|के नीचे|तक|se kam|ke andar|tak)/i, (m, n, k) => { max = num(n, k); return " "; });
    if (!max) t = t.replace(/(?:₹|\brs\.?)\s*([\d,]{2,})/i, (m, n) => { max = num(n); return " "; });
    if (!max && /^₹?\s*[\d,]{3,7}$/.test(t)) { max = num(t.replace("₹", "")); t = ""; } // only a number: that is what they want to spend
    if (!max) t = t.replace(/(\S\s+)(\d{1,2},?\d{3}|[1-9]\d\d)$/, (m, a, n) => { const v = num(n); if (v < 100 || (v % 50 && v % 100 !== 99)) return m; max = v; return a; }); // "gift 500", "sari 3000": a round number at the end is what they want to spend
    t = t.replace(/(^|\s)(?:for\s+)?(?:an?\s+)?\d{1,2}(?:\s*(?:-|to)\s*\d{1,2})?\s*-?\s*(?:years?|yrs?|months?|साल|महीने)(?:\s*-?\s*olds?|\s*के)?(?=\s|$)/gi, () => { whom = "kids"; return " "; }); // "for a 3 year old" says who, not what
    for (const [k, re] of WHOM) { re.lastIndex = 0; const u = ` ${t} `.replace(re, " "); if (u.trim() !== t.trim() && (u.trim() || whom)) { whom ||= k; t = u.trim(); } }
    const who = PEOPLE.test(t); PEOPLE.lastIndex = 0; const gift = who || /(^|\s)(gifts?|gifting|presents?|birthday|anniversary|tohfa|तोहफ़ा|तोहफा|उपहार|गिफ्ट|जन्मदिन)(?=\s|$)/i.test(t);
    if (max || gift) { t = ` ${t} `; for (let i = 0; i < 2; i++) t = t.replace(PEOPLE, " ").replace(FILLER, " ").replace(/(^|\s)(gifts?|gifting|presents?|tohfa|तोहफ़ा|तोहफा|उपहार|गिफ्ट|birthday|anniversary|जन्मदिन|for|a|an|the|to)(?=\s|$)/gi, " "); }
    if (!max && !gift && t.trim().split(/\s+/).length > 1) { let u = ` ${t} `; for (let i = 0; i < 2; i++) u = u.replace(FILLER, " ").replace(/(^|\s)(for|a|an|the|to|with|from|made|in|india|indian)(?=\s|$)/gi, " "); if (u.trim()) t = u; } // talk to it like a person; keep the thing you want
    return { text: t.replace(/\s+/g, " ").trim(), max, gift, whom };
  }

  // A query becomes groups of alternatives; every group must match somewhere in the item.
  function expandQuery(q) {
    return tokens(q).map((w) => { const g = SYN_OF.get(w); return g ? [...new Set([w, ...g])] : [w]; });
  }
  const FIELDS = [["name", 3], ["brand", 3], ["category", 2], ["why", 1], ["price_note", 1], ["tags", 1], ["made", 2], ["place", 2]]; // "place": the maker's town and state, when whoever holds the list adds it.
  // "made": what we know it is made of when the name doesn't say, set by whoever holds the facts
  function fieldWords(it) {
    if (it.__fw) return it.__fw;
    const fw = FIELDS.map(([k, wt]) => [k === "tags" ? (it.tags || []).flatMap((t) => tokens(t.replace(/-/g, " "))) : tokens(it[k]), wt, k]);
    Object.defineProperty(it, "__fw", { value: fw, enumerable: false });
    return fw;
  }
  // Forgive a typo only when nothing on the shelves is spelt that way: "kursi" (chair) is a real word, not a slip for "kurti".
  let VOCAB = null; const KNOWN = new Map();
  function learn(items) { VOCAB = new Set(); KNOWN.clear(); for (const it of items) for (const [ws] of fieldWords(it)) for (const w of ws) VOCAB.add(w); }
  function known(alts) {
    if (!VOCAB) return false; const k = alts.join("|");
    if (!KNOWN.has(k)) KNOWN.set(k, alts.some((a) => VOCAB.has(a)) ? 2 : alts.some((a) => a.length >= 4 && [...VOCAB].some((w) => w.startsWith(a))));
    return KNOWN.get(k);
  }
  // 2 from known(): someone writes exactly this, so "car" is not "carrot" and "goa" is not "goat".
  // 0 = no match. Exact word beats prefix beats a typo; a word in the name or brand beats one in the description.
  // named = true asks only the thing itself (name, maker, kind, material), never the lines written about its maker.
  function matchScore(it, q, named = false) {
    const groups = Array.isArray(q) ? q : expandQuery(q);
    if (!groups.length) return 1;
    let total = 0;
    for (const alts of groups) {
      let best = 0; const sure = known(alts);
      for (const [ws, wt, field] of fieldWords(it)) {
        if (named && wt < 2) continue;
        for (const w of ws) alts.forEach((a, ai) => {
          const s = (w === a ? 3 : (a.length >= (field === "brand" ? 5 : sure === 2 ? 4 : 3) && w.startsWith(a)) ? 2 : (!sure && typoBudget(a) && (a.length > 5 || a[0] === w[0]) && within(a, w, typoBudget(a))) ? 1 : 0) * (ai ? 0.8 : 1);
          if (s * wt > best) best = s * wt;
        });
      }
      if (!best) return 0;
      total += best + (alts.includes(kindWord(it)) ? 7 : 0); // "coffee" means the drink before it means a coffee-scented gel
    }
    return total;
  }

  // What kind of thing it is, read from its name (and the category where a word is ambiguous).
  const KIND_SETS = {
    wear: [["saree", /\b(saree|sari)s?\b/], ["kurta", /\bkurt(a|i|as|is)\b/], ["dupatta", /\b(dupatta|stole|scarf|scarves|shawl)s?\b/],
      ["set", /\bco-?ord|\bset\b/], ["shirt", /\bshirts?\b/], ["dress", /\bdress(es)?\b/], ["top", /\b(top|tee|t-shirt|blouse)s?\b/],
      ["sandals", /\b(sandal|slide|slider|flip flop|chappal|kolhapuri)s?\b/], ["shoes", /\b(shoe|loafer|sneaker|jutti|mojari|heel|wedge|mule|slip-on)s?\b/], ["spectacles", /\bspectacles\b/], ["watch case", /\bwatch case\b/], ["tunic", /\b(tunic|kaftan|phiran|overshirt|jumper|jumpsuit)s?\b/], ["ensemble", /\bensembles?\b/], ["cloth", /\b(fabric|yarn)s?\b/],
      ["trousers", /\b(pant|pants|trouser|trousers|pyjama|pajama|shorts|skirt)s?\b/], ["jacket", /\b(jacket|coat|bundi|vest)s?\b/],
      ["bag", /\b(bag|tote|jhola|sling|backpack|clutch|pouch|crossbody)e?s?\b/], ["wallet", /\b(wallet|card holder|purse)s?\b/], ["belt", /\bbelts?\b/],
      ["sunglasses", /\b(sunglass|sunglasses|eyewear|glasses)\b/], ["jewellery", /\b(earring|necklace|bangle|ring|bracelet|jhumka|pendant)s?\b/]],
    home: [["cookware", /\b(tawa|patili|kadai|cooker|kalchatti|lagaan|chombu|cookware|pan|handi|skillet|uruli|chatti|cooking pot|saucepan)s?\b/], ["furniture", /\b(chair|coffee table|desk|stool|magazine rack|bench|shelf)s?\b/], ["curtain", /\bcurtains?\b/], ["basket", /\bbaskets?\b/], ["coaster", /\bcoasters?\b/], ["table linen", /\b(napkin|runner|table cover|table mat|placemat)s?\b/], ["bottle", /\bbottles?\b/],
      ["cushion", /\b(cushion|pillow)s?\b/], ["rug", /\b(rug|dhurrie|durrie|carpet|mat)s?\b/], ["bedding", /\b(bedsheet|bed sheet|bedcover|quilt|razai|duvet|comforter)s?\b/],
      ["towel", /\b(towel|gamcha)s?\b/], ["mug", /\b(mug|cup|kulhad|tumbler|glass)s?\b/], ["tableware", /\b(plate|bowl|thali|katori|platter|tray|serveware|dinner)s?\b/],
      ["vase", /\b(vase|planter|pot)s?\b/], ["lamp", /\b(lamp|diya|lantern|light)s?\b/], ["candle", /\b(candle|incense|agarbatti|dhoop)s?\b/]],
    paper: [["journal", /\b(journal|notebook|diary|sketchbook|planner)s?\b/], ["pen", /\b(pen|pencil)s?\b/]],
    food: [["tea", /\b(tea|chai)s?\b(?!.*hot chocolate)/], ["coffee", /\b(coffee|cold brew|espresso|filter)\b/], ["chocolate", /\b(chocolate|cacao|cocoa)\b/],
      ["ghee", /\bghee\b/], ["honey", /\bhoney\b/], ["pickle", /\b(pickle|achaar|achar|chutney)s?\b/], ["spice", /\b(masala|spice|chilli|pepper|turmeric|haldi)s?\b/],
      ["snack", /\b(namkeen|chips|snack|bhujia|makhana|cookies?|nuts?)\b/], ["sweet", /\b(mithai|laddoo|ladoo|barfi|thekua|sweet(?!s? (potato|corn|lime)))s?\b/],
      ["flour", /\b(flour|atta)s?\b/], ["dal", /\b(dal|horse gram|soybean|rajma)s?\b/], ["breakfast", /\b(muesli|granola|oats|cereal|upma|millet)s?\b/], ["spread", /\b(butter|spread|jam|preserve|marmalade)s?\b/], ["bar", /\bbars?\b/], ["oil", /\boils?\b/]],
    play: [["puzzle", /\bpuzzles?\b/], ["doll", /\bdolls?\b/], ["board game", /\b(board games?|chowkabara|bhadrakattam|pachisi|ludo|chess|snakes and ladders|marbles|gilli|spinning top)\b/], ["book", /\bbooks?\b/], ["climber", /\b(pikler|tower|gym|slide|climber)\b/], ["toy", /\b(toy|vehicle|truck|slider|sorter|easel|set)s?\b/]],
    art: [["book", /\b(book|novel)s?\b/], ["class", /\b(masterclass|class|workshop)\b/], ["painting", /\bpaintings?\b/], ["embroidery", /\b(rumal|handkerchief|wall hanging)s?\b/]],
    trip: [["trip", /\b(trip|traverse|escape|safari|journey|winter|walk|trail|tour|stay)s?\b/]],
    pet: [["chew", /\bchews?\b/], ["harness", /\bharness\b/], ["bed", /\b(bed|mat)\b/]], grow: [["seeds", /\b(seeds?|tubers?|cuttings)\b/], ["plant", /\bplants?\b/]], play2: [["harmonium", /\bharmonium\b/], ["flute", /\b(flute|bansuri)s?\b/], ["drum", /\b(tabla|khol)\b/], ["yoga mat", /\byoga\b/], ["bat", /\bbats?\b/]], clean: [["cleaner", /\b(cleaner|detergent|dishwash\w*|laundry liquid|laundry wash|washing liquid)\b/], ["wipes", /\b(towel|wipes?|sponge)\b/]],
    care: [["cloth pads", /\b(pads?|period|liner)s?\b/]],
    body: [["sunscreen", /\b(sunscreen|sunblock|spf)\b/], ["cleanser", /\b(face ?wash|cleanser|cleansing)\b/], ["serum", /\bserums?\b/],
      ["gel", /\bgels?\b/], ["lip", /\blip\b/], ["make-up", /\b(kohl|kajal|lipstick|mascara|brow|lip oil|foundation|colour duo)s?\b/], ["mask", /\b(mask|scrub|ubtan|pack)s?\b/], ["moisturiser", /\b(moisturi[sz]er|cream|lotion|butter)s?\b/],
      ["shampoo", /\bshampoos?\b/], ["conditioner", /\bconditioners?\b/], ["hair oil", /\bhair oil\b/], ["soap", /\b(soap|sabun|bathing bar)s?\b/],
      ["body wash", /\b(body wash|shower gel)\b/], ["fragrance", /\b(perfume|deo|deodorant|attar|eau de|mist)s?\b/], ["oil", /\boils?\b/]],
  };
  const SETS_FOR = { Clothing: ["wear"], Accessories: ["wear"], Home: ["home", "paper"], Stationery: ["paper", "home"], Food: ["food"], Skincare: ["body"], "Hair and body": ["body", "home"], "Toys and kids": ["play"], "Art and culture": ["art", "home"], "Experiences and services": ["trip"], Wellness: ["care"], Pets: ["pet"], Garden: ["grow"], "Music and sport": ["play2"], Cleaning: ["clean"] };
  function kindOf(it) {
    const sets = SETS_FOR[it.category] || Object.keys(KIND_SETS);
    for (const text of [it.name, it.price_note]) {
      const n = norm(text);
      if (!n) continue;
      for (const k of sets) for (const [kind, re] of KIND_SETS[k]) if (re.test(n)) return kind;
    }
    return "";
  }
  function kindWord(it) { if (it.__kw === undefined) Object.defineProperty(it, "__kw", { value: stem(kindOf(it).split(" ")[0]), enumerable: false }); return it.__kw; }
  // Tags every item has say nothing about likeness.
  const COMMON = new Set(["made-in-india", "for-me"]);

  function likeness(a, b) {
    if (a.category !== b.category) return 0;
    const ka = kindOf(a), kb = kindOf(b);
    let s = ka && ka === kb ? 5 : 0;
    const ta = new Set(tokens(a.name)), shared = tokens(b.name).filter((w) => ta.has(w));
    s += Math.min(new Set(shared).size, 3) * 1.5;
    s += (a.tags || []).filter((t) => !COMMON.has(t) && (b.tags || []).includes(t)).length * 0.5;
    return s;
  }
  const same = (a, b) => a === b || (a.url && a.url === b.url);

  // Similar picks from other brands (one per brand first), and cheaper things of a similar kind.
  // Honest wording lives with the caller: "similar kind", never "the same product".
  function similar(item, catalog, { others = 4, cheaper = 3 } = {}) {
    const scored = catalog.filter((c) => !c.gone && !same(c, item)).map((c) => ({ c, s: likeness(item, c) })).filter((x) => x.s >= 1.5)
      .sort((x, y) => y.s - x.s || (x.c.price ?? 1e9) - (y.c.price ?? 1e9));
    const out = [], seen = new Set();
    for (const { c } of scored) if (c.brand !== item.brand && !seen.has(c.brand)) { out.push(c); seen.add(c.brand); if (out.length >= others) break; }
    if (out.length < others) for (const { c } of scored) if (c.brand !== item.brand && !out.includes(c)) { out.push(c); if (out.length >= others) break; }
    const kind = kindOf(item);
    const low = item.price == null ? [] : scored.filter(({ c, s }) => c.price != null && c.price <= item.price * 0.9 && s >= 3 && (!kind || kindOf(c) === kind) && !out.includes(c)).map(({ c }) => c)
      .slice(0, 12).sort((a, b) => a.price - b.price).slice(0, cheaper);
    return { others: out, cheaper: low };
  }

  // A stable address for every item: brand and name, made URL-safe; repeats get -2, -3.
  const slug = (t) => norm(t).replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");
  function assignIds(catalog) {
    const used = new Map();
    for (const it of catalog) {
      const base = slug(it.brand + " " + it.name) || "item";
      const n = (used.get(base) || 0) + 1; used.set(base, n);
      Object.defineProperty(it, "gid", { value: n === 1 ? base : base + "-" + n, enumerable: false, configurable: true });
    }
    learn(catalog);
    return catalog;
  }

  // What to look for on the label or page, by category. Names follow the engine's label checklist.
  const PERISHABLE = new Set(["Food", "Skincare", "Hair and body"]);
  function labelChecklist(category) {
    if (category === "Experiences and services") return { items: [
      ["Who runs it, with an address", "The person or company you are paying, not only a brand name."], ["What the price covers", "Stay, food, travel, permits, guide and taxes, and what it leaves out."],
      ["Dates, group size and how hard it is", "So you know who it suits, and who it doesn't."], ["Cancelling and refunds", "How much comes back, and by when, if you or they cancel."],
      ["Safety on the day", "First aid, insurance, women travellers, children, altitude."], ["Someone to call", "A phone number that works on the day itself."]], licences: [], note: "Ask for the full price with taxes in writing before you pay anything." };
    const L = [
      ["Maker or marketer, with address", "Who is responsible for it, and where they are."],
      ["Country of origin", "Where it was made."],
      ["Net quantity", "How much you get: grams, millilitres, pieces or size."],
      ["MRP (inclusive of all taxes)", "The most anyone may charge for it."],
    ];
    if (PERISHABLE.has(category)) L.push(["Best before or expiry", "Things that go off must show a date."]);
    L.push(["Customer care contact", "A phone, email or grievance officer to reach if something goes wrong."]);
    L.push(category === "Food" ? ["Full ingredient list", "Every ingredient, in order."] : PERISHABLE.has(category) ? ["Full ingredient list", "Every ingredient, ideally with INCI names."] : ["Material", "What it's made of, e.g. 100% cotton."]);
    if (category === "Toys and kids") L.push(["Age it is for", "Small parts are a choking risk for a child under three."]);
    const lic = category === "Toys and kids" ? [["ISI mark", "Toys for children under 14 must carry it in India. Handicraft artisans registered with the government are exempt, so ask which applies.", "https://www.bis.gov.in/"]] : category === "Food" ? [["FSSAI licence number", "A 14-digit number you can look up.", "https://foscos.fssai.gov.in/"]]
      : PERISHABLE.has(category) ? [["Cosmetic manufacturing licence", "A licence number you can look up.", "https://cdscoonline.gov.in/"]] : [];
    return { items: L, licences: lic, note: "Marketplace listings must show the seller, maker or importer, country of origin, MRP and a grievance contact (Consumer Protection (E-Commerce) Rules, 2020, and the Legal Metrology packaging rules)." };
  }

  const rupees = (n) => "₹" + Number(n).toLocaleString("en-IN");
  function questionsFor(it) {
    const q = ["Who makes this, and where exactly is it made?"];
    if (it.mrp && it.price != null && it.mrp > it.price) q.push(`Did it actually sell at ${rupees(it.mrp)} before this discount? What was the lowest price in the last 30 days?`);
    if (it.category === "Food") q.push("What is the FSSAI licence number, and what is the best-before date of the batch you will send?");
    else if (PERISHABLE.has(it.category)) q.push("Can you share the full ingredient list and the cosmetic manufacturing licence number?");
    else if (it.category === "Toys and kids") q.push("What age is it for, and does it carry the ISI mark? If not, is the maker a registered handicraft artisan?", "What wood, paint and finish is it? Is it safe if a child chews it?");
    else if (it.category === "Experiences and services") return ["What exactly does the price cover, taxes included, and what will I pay for separately?", "If I cancel, or you do, how much comes back and by when?", "How big is the group, how hard is it, and who is it not right for?", "Who leads it, and what happens if someone is hurt or falls ill?", "Who earns from this trip locally, and how much of it?"];
    else if (it.category === "Wellness") q.push("What is each layer made of, how do I wash and dry it, and how long does it last?");
    else q.push("What exactly is it made of, and how should I care for it?");
    if ((it.tags || []).includes("handloom")) q.push("Is it woven on a handloom? Does it carry the Handloom Mark, and which weavers made it?");
    q.push("What happens if it arrives damaged or isn't what the page showed?");
    return q;
  }

  // Against the Zeroing standard: only what the catalogue already knows. Everything else is a live check.
  function standardKnown(it) {
    const tags = it.tags || [];
    const k = [];
    if (tags.includes("made-in-india") && it.category !== "Experiences and services") k.push(["Origin", "Boot's catalogue lists it as made in India, from the brand's own site. Confirm with a live check."]);
    if (it.price != null) k.push(["Price", `A price of ${rupees(it.price)}${it.mrp && it.mrp > it.price ? ` against an MRP of ${rupees(it.mrp)}` : ""} was shown on the brand's site${it.seen ? ` on ${it.seen}` : ""}.`]);
    if (tags.includes("handloom")) k.push(["Craft", "Listed as handloom on the brand's site."]);
    if (tags.includes("ingredients-listed")) k.push(["Honesty", "The brand's page listed its ingredients when Boot last looked."]);
    const unknown = ["Origin", "Honesty", "Craft", "Design", "Culture", "Sustainability", "Price"].filter((g) => !k.some(([n]) => n === g));
    return { known: k, unknown };
  }

  // The guide, as data: the same structure for every item.
  function guideModel(it, catalog) {
    const disc = it.mrp && it.price != null && it.mrp > it.price ? Math.round((1 - it.price / it.mrp) * 100) : null;
    return {
      id: it.gid, name: it.name, brand: it.brand, category: it.category, kind: kindOf(it), what: it.why || "",
      price: it.price ?? null, mrp: it.mrp ?? null, discount: disc, price_note: it.price_note || "", seen: it.seen || "",
      url: it.url, source: it.brand_source || "", label: labelChecklist(it.category), questions: questionsFor(it),
      standard: standardKnown(it), similar: similar(it, catalog), image: it.image || "", from: !!it.from, gone: it.gone || "", gold: it.gold || null,
    };
  }

  // ---------- rendering, shared by the in-app view and the static pages ----------
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dateText = (d) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ""); return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : (d || ""); };
  // One simple line icon per category, drawn in the current text colour.
  const ICON_PATHS = {
    Pets: '<ellipse cx="12" cy="15.500" rx="4.200" ry="3.500"/><circle cx="6.500" cy="10.500" r="1.600"/><circle cx="10" cy="7.500" r="1.600"/><circle cx="14" cy="7.500" r="1.600"/><circle cx="17.500" cy="10.500" r="1.600"/>',
    Garden: '<path d="M12 20v-8"/><path d="M12 12c0-4 2.500-6 6.500-6 0 4-2.500 6-6.500 6z"/><path d="M12 14.500c0-3-2-4.800-5.500-4.800 0 3 2 4.800 5.500 4.800z"/>',
    "Music and sport": '<circle cx="8" cy="17" r="2.600"/><path d="M10.600 17V5l7 2.200v3"/>',
    Cleaning: '<path d="M9 9h6l1.500 11h-9z"/><path d="M10.500 9V5.500h4.500L17.500 4"/>',
    Skincare: '<path d="M9 3h6v3H9zM7 6h10v13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M10 12h4"/>',
    "Hair and body": '<path d="M10 3h4v4h-4zM8 7h8l1 4v9a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-9z"/>',
    Clothing: '<path d="M8 3l-5 4 3 3 2-1v12h8V9l2 1 3-3-5-4a4 4 0 0 1-8 0z"/>',
    Accessories: '<path d="M6 8h12l-1 13H7zM9 8V6a3 3 0 0 1 6 0v2"/>',
    Food: '<path d="M4 11h16a8 8 0 0 1-16 0zM8 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4"/>',
    Home: '<path d="M3 11l9-7 9 7M6 9v11h12V9"/><path d="M10 20v-5h4v5"/>',
    Stationery: '<path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6zM9 3v18M12 8h4"/>',
    "Toys and kids": '<circle cx="8" cy="17" r="2.6"/><circle cx="16.5" cy="17" r="2.6"/><path d="M5.4 14.4H19V11h-5V7H8.500v4h-3z"/>',
    "Art and culture": '<path d="M4 20l9.500-9.500"/><path d="M12.500 6.500l5 5"/><path d="M14.500 8.500l3.700-3.700a1.700 1.700 0 0 1 2.400 2.400L17 11"/><path d="M4 20c0-3 1.300-4.600 3.300-4.600 1.500 0 2.200 1 2.200 2.200C9.500 19.300 7.500 20 4 20z"/>',
    "Experiences and services": '<path d="M12 21c4-4.700 6-8 6-10.700a6 6 0 0 0-12 0C6 13 8 16.300 12 21z"/><circle cx="12" cy="10.300" r="2.200"/>',
    Wellness: '<path d="M12 20c-4.600-3-7.200-5.800-7.200-9.200A4 4 0 0 1 12 8.300a4 4 0 0 1 7.200 2.500C19.200 14.200 16.600 17 12 20z"/>',
  };
  const icon = (cat, size = 22) => `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[cat] || '<circle cx="12" cy="12" r="8"/>'}</svg>`;

  // the shop's own link-preview picture, asked for small where its server allows
  const small = (u, w = 500) => !/^https:\/\//.test(u || "") ? "" : /\/cdn\/shop\/|cdn\.shopify\.com/.test(u) ? (() => { const x = u.replace(/([?&])(width|height)=\d+&?/g, "$1").replace(/[?&]$/, ""); return x + (x.includes("?") ? "&" : "?") + "width=" + w; })() : u;
  const pic = (u, w, cls = "", alt = "") => (small(u, w) ? `<img${cls ? ` class="${cls}"` : ""} src="${esc(small(u, w))}" alt="${esc(alt)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-ph>` : "");
  // One grade everywhere: how many of the things a page should tell a shopper does it tell? Two in three or more, half or more, or less.
  // The same rule is used on cards, guides, checks, the shop's front page and inside Claude and ChatGPT. It is about the page, never the product.
  const level = (met, of) => { const s = of ? met / of : 0; return s >= 2 / 3 ? { n: 3, key: "lot", says: "Tells you a lot" } : s >= .5 ? { n: 2, key: "some", says: "Tells you some" } : { n: 1, key: "little", says: "Leaves a lot out" }; };
  const bars = (n) => `<i class="lv lv${n}" aria-hidden="true"><b></b><b></b><b></b></i>`;
  const LACK = { maker: "maker's address", origin: "country of origin", town: "the place or people behind it", contact: "customer care contact", full_list: "full list of contents", amounts: "amounts or measurements", quantity: "net quantity", making: "how it is made", how: "how to use or care for it", suits: "who it suits", caution: "cautions", date: "shelf life", bold: "proof for a bold claim", green: "the practice behind a green claim", licence: "licence number", checked: "who tested it", price: "a clear price", mrp: "MRP with taxes", pressure: "no pressure lines", lowest30: "30-day lowest price", delivery: "delivery time or cost", returns: "returns", pay: "ways to pay", voices: "buyer reviews", credit: "a maker credited by name", grievance: "where a complaint goes", source: "where the material comes from", last: "how to store or repair it", pack: "what the packaging is", veg: "vegetarian or vegan", unit: "price per 100 g or piece", cancel: "how to cancel", refund: "when a refund arrives", who_pays: "who pays for a return", where: "where it is delivered", faq: "common questions" };
  const medal = (q) => { if (!q || q[0] / q[1] < .5) return ""; const l = level(q[0], q[1]); return `<span class="md ${l.key}">${bars(l.n)}<span>${l.says}</span></span>`; }; // no mark on a card is not a bad mark: the page may be hard to read
  function miniCard(c, link) {
    return `<li><a class="mini wp" href="${esc(link(c))}">${c.image ? pic(c.image, 400) : `<span class="noph" aria-hidden="true">${icon(c.category, 52)}</span>`}<span class="mb">${esc(c.brand)}</span><span class="mn">${esc(c.name)}</span>${c.price != null ? `<span class="mp">${c.from ? "from " : ""}${rupees(c.price)}</span>` : ""}${medal(c.gold)}</a></li>`;
  }
  // mode: { link(item) -> href of that item's guide, live -> html for the "check this page now" control }
  function guideHtml(m, mode) {
    const yes = (v) => (v ? esc(v) : '<span class="ns">Not shown</span>');
    const priceRows = [
      ["Price", m.price != null ? (m.from ? "from " : "") + rupees(m.price) : m.price_note || null], ...(m.price == null || m.category === "Experiences and services" ? [] : [["MRP", m.mrp != null ? rupees(m.mrp) : null]]),
      ...(m.price != null && m.price_note ? [["Pack or size", m.price_note]] : []), ["Seen on", m.seen ? dateText(m.seen) + ", on the brand's own site" : null],
    ];
    const std = m.standard;
    const go = `<div class="act"><a class="btn" href="${esc(m.url)}" target="_blank" rel="noopener">${m.gone ? "See" : "Buy from"} ${esc(m.brand)} ↗</a>${mode.live}</div>${mode.app && !m.gone ? `<p class="inapp"><a href="${esc(mode.app)}">Open it in the Zeroing app</a> <span>to save it, compare it or send it to someone.</span></p><p class="inapp"><a href="../bought.html#${esc(new URLSearchParams({ n: m.name, s: m.brand, u: m.url, ...(m.price ? { p: Math.round(m.price) } : {}) }).toString())}">Bought it?</a> <span>Keep the last day to send it back.</span></p>` : ""}`;
    return `<article class="guide">
<p class="crumb">${icon(m.category, 16)} <span>${esc(m.category)}</span></p>
${pic(m.image, 900, "gpic", `${m.name} by ${m.brand}`)}<h1>${esc(m.name)}</h1>
<p class="by">by <b>${esc(m.brand)}</b>${ownerNote(m.brand) ? ` · ${esc(ownerNote(m.brand))}` : ""}</p>
${m.gone ? `<p class="goneb">This page was not on the brand's shop when Boot looked on ${dateText(m.gone)}. See what's similar below.</p>` : m.price != null ? `<p class="gtop">${m.from ? "from " : ""}${rupees(m.price)}${m.mrp ? ` <span>MRP ${rupees(m.mrp)}</span>` : ""}${m.price_note ? ` <span>${esc(m.price_note)}</span>` : ""}</p>` : m.price_note ? `<p class="gtop"><span>${esc(m.price_note)}</span></p>` : ""}${go}
${m.gold && !m.gone && m.gold[0] / m.gold[1] < .4 ? `<section class="gs1"><h2>How much the page tells you</h2><p>Boot could read only part of this page, so it isn't rated. Look at the brand's own page for the details.</p></section>` : m.gold && !m.gone ? `<section class="gs1"><h2>How much the page tells you</h2><p class="gbig">${bars(level(m.gold[0], m.gold[1]).n)}<b>${level(m.gold[0], m.gold[1]).says}</b></p><p>${m.gold[0]} of ${m.gold[1]} questions answered${m.seen ? `. Read on ${dateText(m.seen)}` : ""}.</p>${m.gold[3] ? `<p>Not on the page: ${esc(m.gold[3].split(" ").map((k) => LACK[k] || k).slice(0, 6).join(", "))}${m.gold[3].split(" ").length > 6 ? ", and more" : ""}.</p>` : ""}<p class="note">The same questions for every brand. It is about the page, not how good the product is. <a href="../how.html#gold">How it works</a></p></section>` : ""}
${m.what ? `<section><h2>What it is</h2><p>${esc(m.what)}</p></section>` : ""}
<section><h2>The basics</h2><dl class="kv">${[["Brand", m.brand], [m.category === "Experiences and services" ? "Where" : "Made in", m.gold ? (/\borigin\b/.test(m.gold[3]) || m.gold[0] / m.gold[1] < .4 ? null : "India") : std.known.some(([n]) => n === "Origin") ? "India" : null], ...(m.gone ? [] : priceRows)].map(([k, v]) => `<dt>${k}</dt><dd>${yes(v)}</dd>`).join("")}</dl>${m.discount != null ? `<p class="note">From 1 January 2027, online shops in India must show the lowest price of the last 30 days next to any discount.</p>` : ""}${m.source ? `<p class="note">Where this comes from: <a href="${esc(m.source)}" target="_blank" rel="noopener">${esc((/^https?:\/\/(?:www\.)?([^/]+)/.exec(m.source) || [0, "source"])[1])} ↗</a></p>` : ""}</section>
${m.similar.others.length ? `<section><h2>Similar, from other makers</h2><ul class="minis">${m.similar.others.map((c) => miniCard(c, mode.link)).join("")}</ul></section>` : ""}
${m.similar.cheaper.length ? `<section><h2>Lower price, similar kind</h2><p class="note">Compare the size, material and label before you choose.</p><ul class="minis">${m.similar.cheaper.map((c) => miniCard(c, mode.link)).join("")}</ul></section>` : ""}
<details class="fold"><summary>Questions to ask the seller</summary><ol class="qs">${m.questions.map((q) => `<li>${esc(q)}</li>`).join("")}</ol></details>
<details class="fold"><summary>What to check on the label</summary><ul class="chk">${m.label.items.map(([n, w]) => `<li><b>${esc(n)}</b><span>${esc(w)}</span></li>`).join("")}${m.label.licences.map(([n, w, u]) => `<li><b>${esc(n)}</b><span>${esc(w)} <a href="${esc(u)}" target="_blank" rel="noopener">Look it up ↗</a></span></li>`).join("")}</ul><p class="note">${esc(m.label.note)}</p></details>
<details class="fold"><summary>Against the Zeroing standard</summary>${std.known.length ? `<ul class="known">${std.known.map(([n, t]) => `<li><b>${esc(n)}</b><span>${esc(t)}</span></li>`).join("")}</ul>` : ""}<p>Not known yet: ${std.unknown.map(esc).join(", ")}. Boot reads the brand's page live and quotes what it finds.</p></details>
<p class="note">Prices as shown on the brand's own website on the date given. Boot earns nothing from any sale.</p>
</article>`;
  }

  // Who owns a brand now, when it is not independent. Plain fact with a public source; shown wherever the brand is.
  const OWNERS = {
    "SoulTree": ["Owned by Lotus Herbals", "https://beautymatter.com/articles/lotus-herbals-acquires-100-stake-in-soultree"],
    "Ellementry": ["Part of Dileep Industries", "https://yourstory.com/smbstory/indian-handicrafts-products-kitchenware-online-ellementry"],
    "Manam Chocolate": ["Parent company: Almond House", "https://yourstory.com/ys-life/manam-indian-craft-chocolate-distinct-origins-almond-house"],
    "Bombay Sweet Shop": ["Part of Hunger Inc", "https://www.dsgcp.com/brands/hunger-inc"],
    "Okhai": ["A Tata Group initiative", "https://www.tata.com/newsroom/community/building-the-business-of-craft"],
    "Nicobar": ["Founded under Eicher Goodearth", "https://www.nicobar.com/blogs/press-story/where-culture-meets-commerce"],
    "Forest Essentials": ["Part of Estée Lauder (USA)", "https://www.businesswire.com/news/home/20260304943103/en"],
    "Kama Ayurveda": ["Majority owned by Puig (Spain)", "https://www.cosmeticsdesign-asia.com/Article/2022/09/15/puig-acquires-majority-stake-in-kama-ayurveda-to-drive-india-presence-and-global-wellness-offerings"],
    "Earth Rhythm": ["Majority owned by Nykaa (India)", "https://yourstory.com/2026/09/nykaa-completes-acquisition-additional-stake-earth-rhythm"],
    "Chumbak": ["Owned by G.O.A.T Brand Labs (India)", "https://apparelresources.com/business-news/retail/g-o-t-brand-labs-acquires-chumbak-along-four-d2c-brands/"],
    "Paul and Mike": ["Owned by Synthite (India)", "https://zeezest.com/food/paul-and-mike-founder-vikas-temani-in-an-interview-724"],
  };
  const LINKED = { "Indso": "Run by Zeroing's founder", "Ampor": "Works with Zeroing", "Vedi Kade": "Works with Zeroing", "Syzygy Living": "Works with Zeroing" };
  // a number that looks random but is the same all day: used only to order equal matches fairly
  // no picture from the shop: a quiet card with the shelf's own small sign. We never show a made-up picture of a thing.
  const art = (cat) => { const g = icon(cat, 24).replace(/^<svg[^>]*>|<\/svg>$/g, ""), dark = typeof matchMedia === "function" && matchMedia("(prefers-color-scheme:dark)").matches; return "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="${dark ? "#2a2724" : "#ece6da"}"/><g transform="translate(43.2 43.2) scale(1.4)" fill="none" stroke="${dark ? "#8f877a" : "#857c6e"}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${g}</g></svg>`).replace(/'/g, "%27"); };
  // real photographs for the big shelves: free to use (Pexels), listed in docs/PHOTOS.md
  const PHOTO = { Clothing: "clothes", Accessories: "carry", Home: "home", Food: "food", Skincare: "skin", "Hair and body": "body", "Art and culture": "art", Garden: "garden", "Music and sport": "play", "Experiences and services": "go" }, photo = (cat) => (PHOTO[cat] ? `ph/${PHOTO[cat]}.webp` : art(cat));
  const mix = (t, day = 0) => { let h = (2166136261 ^ day) >>> 0; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
  const ownerNote = (brand) => (OWNERS[brand] ? OWNERS[brand][0] : ""); // product cards say who owns a brand only when a bigger company does; our own links are on the brand's page
  const api = { synonyms: [...SYN_OF.keys()], ask, OWNERS, LINKED, ownerNote, mix, art, norm, tokens, expandQuery, matchScore, kindOf, likeness, similar, slug, assignIds, labelChecklist, questionsFor, standardKnown, guideModel, rupees, within, esc, dateText, icon, guideHtml, miniCard, learn, forWhom, small, pic, level, bars, LACK, medal, photo };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BootCore = api;
})(typeof self !== "undefined" ? self : this);
