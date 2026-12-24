# Brand record format (one JSON array per file)
Each record:
{"name","url" (brand's own site),"category" (Skincare|Hair and body|Clothing|Accessories|Food|Home|Stationery|Toys and kids|Wellness|Art and culture|Experiences and services),
 "city","state","founded" (year int or null),"founders" ([names] or []),
 "makes" (max 90 chars, plain),"story" (max 200 chars, own words, one human fact),
 "craft" (named craft/material/region or ""),
 "sources":[{"fact":"founded|founders|city|story|craft","title","href"}],
 "flags":[] }
Rules
- Homegrown means made in India and run from India. If a brand began elsewhere, its page says so. If a large company now owns it, say so in flags ("owned by X") with a source.
- Every founded, founders, city and story needs a source you actually opened or saw in search results. Unknown = null, [] or "". Never guess.
- Public web pages and press only. Never use a brand's Shopify endpoints (products.json, admin, API), logins or paid databases.
- Paraphrase. No copied sentences, no superlatives, no health claims, no "best", "first", "only".
- At least one source per brand should be independent press, not the brand. If none, add flag "brand source only".
- Closed, inactive or badly disputed brands: leave out, and list them with the reason in the final report.
- The Zeroing 100 leaves out brands owned by a bigger company and brands Zeroing runs or works with (Indso, Ampor, Syzygy Living, Vedi Kade). They stay in the directory, labelled.
- Niche first: one named craft, art form, language, instrument, ingredient or place, done by people we can name.
- "url" must be the brand's own site, seen in a search result or opened. Not a marketplace, press or social link.

Names: write every brand the same way, as a normal name ("Indso", not "INDSO"). Keep capitals only for initials (P-TAL, RAS) or a capital inside the name (MittiCool). Our own brands get no special styling, place or colour.
