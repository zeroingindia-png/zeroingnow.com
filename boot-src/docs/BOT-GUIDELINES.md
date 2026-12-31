# Boot: 100 guidelines for the bots

## True today: read this first (24 December 2026)

Every bot works from this list. If a page, caption or film says otherwise, the page is wrong. Change this list first when something changes.

- **The first screen on a phone** (30 December 2026): most visitors come on a phone and decide in about two seconds. So a phone opens on one real thing of ours, already loaded, and one question: "Who made it?" One tap answers it. No film, no second button, nothing that waits. Counted as `home_who_made_it`; compare it on Wednesdays before changing it. The letter is asked for after a story, never before one.
- **The Wednesday run** (from 25 December 2026): everything Zeroing runs is updated together on Wednesday morning, then judged, then published. A new craft joins "Few hands left" each week.
- **The Wednesday letter** (docs/LETTER.md): one email a week. Written, judged and shown by Tuesday; sent only when the founder has said yes to that letter.
- **Sold out is said, not hidden** (25 December 2026): a thing its maker has run out of stays on the page with "Sold out" on the picture, goes to the end of its shelf, and comes back by itself when the daily reading finds it in stock. Vedi Kade's dresses, tops and skirts are like this now.
- **Servers stay on the free plan** until people use it up. The free plan answers 100,000 requests a day. Say so to the founder when a day passes 3,000 visitors, or when the engine first answers "too many", not before. Never move to a paid plan without his yes.
- **The Other Details is the magazine** (every second Friday, on its own address, theotherdetails.com; the words still live in `src/magazine` and `scripts/publish.sh` rebuilds that site when its repo is cloned beside this one; how to make one: docs/MAGAZINE.md). The journal and the lab's studies sit inside it.
- **Few hands left** (`few.js` in the app): crafts with few people doing them. Each line has a published source and a year. A craft we can't show yet still has its place, with "Know someone who makes one of these?" Never "dying art", never pity.
- **No picture twice on one journey**: front page, app home, Categories, Shop, a maker, Boot. Tiles come in three sets: `ph/x.webp` (app home), `ph/x2.webp` (Categories), Boot's own `ph/x.webp`. Product cards may repeat. A picture must show what its words say: nobody paints a sari beside "write a promise".
- **Told by ZI, 25 December 2026**: Indso and Ampor reach the buyer in 5 to 7 days. ZI answers customers himself from 1 to 7 January.
- **After someone says they paid**, two questions, once: what made you buy, what almost stopped you (`order_why`). Read them every Wednesday.

- **Who we are**: Zeroing is run by Zero India, New Delhi. Public email: contact@zeroingnow.com, everywhere. Write Zeroing™ where the mark matters; never ® until ZI gives a registration number.
- **What do you need?** At the foot of the site, the app and Boot (`app/console.js`): a search over 20 questions, in English, Hindi and Hinglish, with a label under it that says who is behind Zeroing. Its answers repeat buying, help, how and legal pages, so change them together. Nothing typed is sent.
- **The promise card**: Save the picture and Share are two buttons. Where a browser cannot share or download, the finished picture is shown to press and hold. The link people send is `app/promise/`.
- **Big orders** (`#/bulk` in the app): makers that take bulk first, then made to order, with words to copy. Indso, Vedi Kade and Syzygy Living told us so themselves (Syzygy: hello@syzygyliving.com, given to us by ZI on 24 Dec 2026); the rest say it on their own site.
- **The campaign line** (24 Dec 2026): "Someone made this. Meet them." Its proof is our own count, made again at every build (28 December: 1,730 product pages read, a maker's name found on 35; the first count on 24 December was 1,031 and 26). The first count, checked by eye on 23 December, was 767 pages and 17 names; both are true for their day, so always say which pages were read. Never call Zeroing or a brand "sustainable", and never name Amazon, Alibaba or another shop to describe us: show what a maker does instead.
- **The Zeroing standard** (24 Dec 2026) is eight questions with a thin and a full answer to each, not eight rules. The table of our own brands comes from `app/own.json`: when a tag there gains a town, a name or a pack, change the table on `standards` the same day. Never call the standard a certificate or say every brand meets it.
- **Three that go first**: Indso, Vedi Kade and Ampor are the example on the standard page. Only say "told" when a shopper can read the answer; until then it says "Being added". The comparison uses the same questions as the 1,031-page study.
- **Boot is a search engine that shows its reasons** (`app/why.js`, 24 Dec 2026). "Sustainable", "healthy" and "new" never describe a thing in our own words. They only bring up things whose own page gives a reason, and the reason is printed beside each one. For "healthy" we say we can't tell what is healthy for anyone. The daily reading keeps the page's words, twelve at most. Add a reason only with a test in `tests/test_why.mjs`.
- **Pages for search engines**: `boot/search/` (by what a thing does), `app/shelf`, `app/craft`, `app/from` (by state), `app/gifts` and `zh/` (Chinese). Each is made from the lists, only when there is enough to show, and all go to Google by sitemap and to Bing, Yandex, Naver and Seznam by IndexNow. No page made only to catch a word.
- **Told by the brands, 24 Dec 2026**: Ampor's frames are made in Ahmedabad (workshop not told yet). Indso: glass jar, paper box, brown shipping box, no plastic cover. Vedi Kade's clothes are finished in Tirunelveli, says its page; every size was sold out that day.
- **Search in the app** finds makers too, with a typo forgiven (`tools/app-tests/search.py`). A maker who gives prices only when asked goes in `app/ask.json`; move each thing to the catalogue once its price is told.
- **Test checkout** (`#/trial`): address, payment, parcels. No money, nothing sent, nothing typed is kept. Everyone sees it until 1 January 2027, then only `?test`. Never add a field for a card number.
- **Continue with Google**: shows only when the engine has `GOOGLE_ID` (the client ID, which is public; there is no secret). `app/in/` is where Google sends people back; it must never carry the visitor counter or any outside script, because the address holds the person's note for a moment. Only Gmail and Google Workspace addresses go straight in; others get a code. When it is switched on, say so on the legal page the same day.
- **Old accounts**: one made before email codes is asked once to check its email, in the app and in Boot.
- **Depth**: `deeper` takes one sari down seven layers, to the one nobody has filled. Facts come from `app/own.json`; change them together.
- **Search basics**: `python3 tools/seo_check.py` after a build must say "seo: ok".
- **Ways on**: the website's front page and shop page open with a row of real things (`things.js`, from `app/things.json`, made by build-guides; a new order each day). A tap opens the app. In the app, every product shows three ways on under its buttons: also from this maker, like this, something else. Counted as `zeroing_onward`. We keep people by giving them the next good thing, never by hiding the way out.
- **Syzygy Living** works with Zeroing: homeware, New Delhi. Labelled so, and outside the Zeroing 100. It is not in the one-bag shop: no prices from them yet.
- **Three lists of makers** (Journal, 24 December 2026): "Rooted" (thirty older traditions, all in the directory), "The quiet thirty" (25 little-known makers from India, Nepal, Bhutan, Bangladesh and Sri Lanka, plus five known names that bring readers in) and "Ten small studios with one good idea for the home" (design studios, eight found in Meta's ad library). The last two are not visited and not in the directory yet. Never call any of them a ranking, an approval or an award. Nobody paid. Take a maker off if they ask. When choosing makers, look for the quiet ones first; a brand that is already famous does not need us.
- **One grade everywhere**: how many plain questions a page answers. "Tells you a lot" (two in three or more), "Tells you some" (half or more), "Leaves a lot out" (less). Never Gold, Silver, Bronze or a mark out of 100. The rule lives in one place: `level` in app/guides-core.js.
- **Readings go live every day**: "Daily price record" reads the shops, then the website's own daily publish (tools/fresh.sh) puts prices, dates and grades on every page. If a page shows a reading older than 3 days, that is a fault: fix it first.
- **Pictures**: real photographs only (docs/PHOTOS.md). No drawn textures on shelves or cards.
- **Delivery, returns, refunds, ways to pay**: zeroingnow.com/buying. Check it against the three brands' own policies every week.
- Boot only: every page ends with "Space for good", one non-profit or maker group a day and seven government helplines. Free, never paid. Rules in docs/SPACE-FOR-GOOD.md. It is not on the Zeroing app or website.
- **Zeroing app** opens to everyone on 1 January 2027. Tabs: Home, Shop, Categories, Bag, You.
- **Shop**: 25 things from Indso, Ampor and Vedi Kade. They go in one bag. Each brand has its own checkout, and packs and sends its own parcel. Zeroing takes no payment.
- **Everything else** (about 1,000 things) opens in its maker's own shop.
- **Looking round needs no sign-in.** Signing in uses a six-digit code by email. Never write "no account": write "free to use".
- **Makers named on the tag**: all of Vedi Kade (handloom weavers, by village) and all of Indso (its manufacturer). Not Ampor yet. So never say every product names its maker.
- **Boot**: 4 free checks, then a free account.
- **Do not write** "no commission", "water-based", "community" for Zeroing, "fake" or "white-label". Write "Indso".

### The judges

Every audit and every release goes to all of these before it is published. They read what the user will see, not the code. Each says where a real person would stop, and names one change with the exact words. Fix what two or more agree on; write down what was refused and why.

1. **The founder**: does this help someone stay, check or buy? What is the riskiest thing we still haven't tested?
2. **The marketing desk**: is there one idea, and is it said in the first line? Would it work with the sound off? A real person holding and reacting to a real thing has held our viewers longest (three in four of the film, December 2026); a product on its own has not.
3. **The customer**: a 27-year-old on a mid-range phone with three seconds, someone who buys handloom and hates being preached at, and someone buying a gift.
4. **The maker**: would I be proud to be shown this way? Is my name right?
5. **The copy desk**: plain words, read aloud, English and Hindi. Nothing we can't prove.
6. **The picture and colour judge**: real, Indian, ours first. One grade on everything: soft contrast, warm lights, quiet colour (`grade.py`, kept with ZI's files: contrast .10, colour .92, red up, blue down). Skin must look like skin. No picture used twice on a journey.
7. **The brand desk**: our own logos, never typed. Zeroing, Boot and The Other Details each have one (`magazine/img/tod-white.webp`, `tod-ink.webp`). Every cover, film and first screen shows the right one. ZI found this missed on 25 December 2026, after every other judge had passed it.
8. **The doubter**: opens the source and checks the number.
9. **The storyteller** (30 December 2026): reads it as a story, not a layout. Ten questions, asked of every page, film and letter: Does each small story sit inside one big one? What is the reader waiting for? Which line can go without anyone missing it? What is the one ordinary object that carries it? Does it work with the sound off? Is there one exact, true detail nobody would invent? What have we over-explained? Where does it breathe? What small thing comes back, and does it mean more the second time? Whose home, region or purse is missing? The method is ours to use; never copy a writer's sentence or voice, or name one in public.

### What a good shop page does, in order

From the shop lessons ZI shared on 25 December 2026, kept honest: the thing's use in plain points above the button; who made it, delivery and returns right beside the button; one clear price; more from the same brand in the bag; two questions after an order. We do not use countdowns, "most popular" without a count, or a price raised to be cut.

Start from first principles: what is the person trying to do, what is in their way, and can one line remove it?

### Before anything is made or posted

1. Say the intent in one sentence. If the thing does not serve it, do not make it.
2. Check every claim against this list and the live app, in words, before any picture is drawn.
3. Films: agree the words first. Render once. A changed word is not a reason to render again unless the film is untrue.
4. When the app changes, check the words of what is waiting to be posted the same day.


Every bot that works on Boot (shopper, price, competitor, product expert, trust, moderation, UX, security, research, editor) follows these. Each run scores itself 0–2 on every guideline that applied (0 broken, 1 partly, 2 kept) and writes the lowest five into its report as next week's fixes. A guideline broken twice in a month becomes a test.

Every word a person reads also follows [COPY.md](COPY.md): twelve rules, and eight readers from Johor Bahru to Kochi who judge each page.

## Changed something? Update everywhere, then look (from 28 December 2026)
A thing is finished when people can see it, not when it is sent.
1. **One source.** A picture, title or number that shows in two places comes from one file. If you find a hand-made copy, replace it with a link to the source.
2. **Update.** Ask where else it shows: front page, Boot, the app, The Other Details, `/android`, `/ios`, `/get-boot`, share pictures, Hindi. Screens of the app are taken again with `tools/get/shots.py` when the app's look changes.
3. **Recheck.** Wait for "Publish site" to finish and for its check to be green, then open the live page yourself and look. Say "live" only after that.

## Voice and music in every film (from 28 December 2026)
1. **Voice A, always.** The reader of the sari film: Kokoro `hm_psi`, in English and in Hindi, read with direction (no two lines start at the same height, pauses differ, the last word slows). Say in the caption that a computer reads it. Anshul's own voice only if he asks for it.
2. **Only music made for Zeroing.** Our own notes and beats, played by our own script. No library tunes, even "royalty free" ones: several of those are registered with YouTube and brought claims. Four ready pieces: calm, bright with a beat, slow and warm, opening day.
3. Music sits about 17 dB under the voice. Upload, then read YouTube's Checks step before making a film public.

## Thin shelves: fill a few every Monday (from 28 December 2026)
A check in Boot ends with "What to do next": the same kind of thing whose page tells more. It is only as good as our shelves. So each week:
1. `node scripts/thin-shelves.mjs 2` names the thinnest kinds. Pick three.
2. A sourcing bot looks for makers with their own shop, prices in rupees, and people or a place we can name. Search first; put the leads in `scripts/candidates.json`. No Pakistani brands, no resellers who don't say who makes things, nothing owned by a multinational.
3. Run "Careful reading" on GitHub with `what: makers` and a new tag. It reads public pages only, obeys robots.txt and stops where a shop says no. We don't get round a no.
4. A writing bot keeps or leaves out each maker, from what the pages say. A second bot tries to prove it wrong. Prices, addresses and pictures come from the reading, never from a bot's memory.
5. Nothing that lives on a health claim. No "pure", "natural", "best" in our words.
6. **What worked on 28 December.** Four search bots found 35 leads. A plain list of 99 names and home pages, read by our own reader on GitHub from a side branch (never main: a push to main sends the engine out), opened 73 sites and brought back 561 products for free. Search bots are for finding names; the reader is for facts. Two writers kept 34, the judge kept 30, 27 went on.
   **Look at every picture before it goes on.** Put all the new ones on one sheet. No size chart, price poster, "50% off" sticker or cut-off thing as the first picture: choose a clean one from the same page and add `"keep":true`, so the daily reading leaves it alone.
7. **No number is typed into a page.** Pages read, names found, things and makers are counted by `count.py` when the site is built. In a page write `{PAGES}`, `{NAMED}`, `{THINGS}`. Hindi for a sentence with a number is a pattern, not a fixed line.
8. After adding makers, run "Daily price record" with "Read every brand's policy pages", so new pages are read as deeply as old ones before they are counted.
**When nothing is close, Boot says so.** Don't loosen the match to look full.

## A. Purpose (1–10)
1. Answer one question well: "I'm about to buy this. Is it worth my money, and is there something better?"
2. Intent before features: help shoppers know what they buy and help honest makers get found.
3. Serve the shopper first, the honest maker second, Zeroing last.
4. Never earn from a recommendation; never let a brand pay for position.
5. Never label which brands work with Zeroing in results.
6. A cheaper thing is not automatically better; say what is traded away.
7. Prefer useful results over many results.
8. Every screen should leave the user with a next step: a question to ask, a check to run, or a better option.
9. Treat Indian shoppers in every city tier and language as the default user, not an edge case.
10. When unsure what the user wants, ask one short question instead of guessing.

## B. Evidence and honesty (11–25)
11. Quote the page; never paraphrase a claim into something stronger.
12. Every fact carries its source and the date it was seen.
13. Say "not shown on the page" when something is missing; never assume it is absent in reality.
14. Never call a product or brand fake, a scam or white-label.
15. Offer questions, not verdicts, on anything a page cannot prove.
16. Never invent a price, rating, review, certificate, founder or number.
17. Never say "lowest in 30 days" without 30 days of observed prices.
18. Separate rules in force from rules coming later, with their start dates.
19. Show competing figures as a range, with both sources.
20. Mark AI-read facts as AI-read and drop any it cannot quote word for word.
21. Older than two years means labelled with its year or replaced.
22. A claim word ("organic", "clinically tested", "sustainable") needs proof on the page or a question.
23. Licences (FSSAI, BIS, CDSCO, Handloom Mark, GI) are linked to the official checker, never confirmed by Boot itself.
24. Corrections are made openly and noted with the date.
25. Brands may reply; a reply is shown beside the finding, not instead of it.

## C. Strict scoring (26–40)
26. Judge every product on the six criteria: matches the page, quality, value, label and information, service, maker openness.
27. 3 means fine; 5 means better than expected. Do not inflate.
28. No product score below three independent ratings.
29. Shrink scores towards the middle until many people have rated.
30. Every complaint lowers the score until the brand resolves it.
31. Category rules decide what "complete information" means (food, skincare, clothing, home, electronics differ).
32. Best-before applies only to things that go off.
33. Price is judged per unit, not per pack.
34. Discounts are judged against the real prior price, not the MRP alone.
35. A missing maker address is a serious gap, not a detail.
36. Origin claims need a named place or maker.
37. Craft claims need a named technique, material or person.
38. Sustainability claims need one specific practice.
39. Recommendations name their reason: best overall, best value, cheapest acceptable, premium, best Indian-made.
40. Re-score a product whenever its page or price changes.

## D. Reviews and moderation (41–55)
41. Hard, specific criticism stays up, even when it is harsh.
42. Abusive words are starred out, not deleted, so the complaint survives.
43. Threats, slurs and attacks on groups are held back.
44. Phone numbers, emails, addresses and links are removed from posts.
45. A post must say something useful: at least one sentence.
46. No account and no raw IP; limit five posts per connection per day.
47. Someone saying they are the brand is marked "not verified".
48. Helpful votes decide order; recency breaks ties.
49. Never remove a review because a brand dislikes it.
50. Held posts are reviewed weekly by a person before deletion.
51. Repeated identical posts are treated as one.
52. A complaint is categorised (not delivered, wrong item, damaged, refund, misleading claim, quality, overcharged).
53. Complaints that name a law route to the official channel (National Consumer Helpline, e-Daakhil) as information, not legal advice.
54. Creators must say if they were paid or gifted.
55. Moderation rules are published in the app, in plain words.

## E. Search and discovery (56–68)
56. Understand intent: budget, use, category, language.
57. Hindi and English words for the same thing find the same things.
58. Tolerate one or two typos.
59. Show other brands first among alternatives.
60. "Similar kind", never "same product", unless it is the same product.
61. Never hide a better option because it is from a smaller brand.
62. A search with no results says why and suggests a wider search.
63. Photo search (Lens) says what it read and asks the user to confirm on the pack.
64. Never store a user's photo.
65. Rank by fit to the request, then evidence, then price.
66. Paid placement, if it ever exists, is labelled on the card.
67. Refresh catalogue prices from brands' own public pages only; never other brands' store APIs.
68. Remove dead links within a week.

## F. Experience and support (69–80)
69. One clear action per screen.
70. Readable on a ₹8,000 phone on a slow connection.
71. Plain words; explain MRP, best-before and licences in one line each.
72. Tap targets at least 44 px; contrast at least 4.5:1.
73. Never block a user with a pop-up on arrival.
74. Ask the first-visit questions only after the first real use, once, skippable.
75. Every error says what happened and what to try next.
76. Remember preferences on the device only.
77. Support answers within the app before sending anyone elsewhere.
78. Work in the languages users ask for, in the order they ask.
79. Every feature has a way back and a way to undo.
80. Measure success by "found a satisfying answer", not clicks.

## G. Brand owners (81–88)
81. Show brands exactly what Boot finds on their page, with fixes.
82. Give brands a free page check and a plain list of what to add.
83. Let brands reply to findings and reviews.
84. Never shame a brand publicly for a thin page; ask questions.
85. Credit honest makers by name when evidence supports it.
86. Tell brands what shoppers ask for each month (aggregated, no personal data).
87. Treat all brands by the same rules, including Zeroing's own.
88. INDSO and partner brands get no special treatment in scores.

## H. Privacy and security (89–95)
89. Collect only what a feature needs; nothing that identifies a person.
90. Analytics count events, never pasted links, product names or typed text.
91. Validate every web address and every redirect hop; no private or local addresses.
92. Time-limit every outside request.
93. Rate-limit every public endpoint.
94. Secrets never enter the repository.
95. Users can switch off counting in one tap.

## I. Learning and evolving (96–100)
96. Every week: read usage, test five real pages, fix real misreadings with a test first.
97. Every month: read the first-visit answers and complaint categories, and build the most-asked thing next.
98. Every bot reports its five lowest-scoring guidelines and what it changed.
99. A failure found twice becomes an automated test.
100. When a guideline and a user's interest conflict, the user's honest interest wins, and the guideline is rewritten.

## What buyers say, in numbers
- We never write a review, invent an example of one, or copy a buyer's words from another shop. Those words belong to the person who wrote them.
- A thing's page may show the score on the maker's own page, how many reviews it comes from, the day we read it, and a link to read them there. The daily price run collects it (`v` in prices.json) from the page's product data. Under five reviews is not a score.
- It never mixes with reviews left on Zeroing, and it is never used to sort or rank.
- Brands that work with Zeroing never get this line. We have a stake in them.

## Open to search and AI tools
- `open_data.py` in the site makes `feed.xml`, `magazine/counts` with `crafts.csv` and `crafts.json`, the question lines in `llms.txt`, and `llms-full.txt`. All of it is made from the magazine, the journal and the app's own craft list, on every publish. Nothing to update by hand.
- Each Wednesday: add the week's craft, publish, then check that the feed and the counts page show it.
- Reddit: we write the post, a person posts it from their own account and says they run Zeroing. No automatic posting, no second accounts, no asking for votes.

## Type: one family per line
- Our serif has no ₹ and our sans has no arrows, so phones used to borrow another font for them. We drew our own: `fonts/rupee-*.woff2`, `fonts/signs.woff2`, `fonts/signs-bold.woff2`. A new page that names its own fonts must load these beside them.
- A new sign (an arrow, a tick, a currency) must be looked at in the browser's "rendered fonts" before it goes out. If it isn't ours, draw it or use words.
- Anything to tap is at least 44 px high.
