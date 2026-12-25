# How the map of India was made (24 December 2026)
- **Outline:** Survey of India and Local Government Directory district files (CC0), as collected by India Geodata. The two agree. All of Jammu and Kashmir, Ladakh and Arunachal Pradesh is inside the line, as India's official map has it. After making it simpler for a screen, 99.8% of the official shape is kept at country size and 99.95% at state size.
- **Newer districts:** the outline is older than some of them. Mauganj, Maihar, Pandhurna (Madhya Pradesh) and Meluri (Nagaland) are on the official list with nothing yet, so search finds them and opens the district they were carved from (`IN` in `pack.py`). Never write "all districts": the line under the map says some still show inside the older one.
- **Whole names:** Konaseema is "Dr. B.R. Ambedkar Konaseema" everywhere but on the drawing (`SHORT`). Its address stays `?d=konaseema`.
- **Order in a district:** words any district could use ("Food processing", "Handicrafts") go last (`LAST`).
- **Never** swap in an outline from OpenStreetMap, Google or a chart library: they draw India differently.
- **Districts:** 776. The nine Rajasthan districts closed in December 2024 are joined back to their parents. Bichom and Keyi Panyor (Arunachal, new) show inside West Kameng and Lower Subansiri.
- **Products:** 1,243 lines from the One District One Product list, version 33, 31 December 2025, Invest India. Spelling fixed in `en_fix.json`, Hindi in `hi_products.txt`.
- Muzaffarabad and Mirpur are districts of Jammu and Kashmir with nothing on the list yet, and the map says so.
- Order: geo.py, mapshaper (interval 2600 for India, 700 for districts), alias.py, match.py, pack.py, then `node scripts/build-guides.mjs` and `node scripts/build-map.mjs`. `pack.py` writes where `BOOT_INDIA` points.
