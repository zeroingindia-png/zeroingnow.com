# The Other Details: how an issue is made

Published by Zeroing, run by Zero India. Every second Friday. Free. English for now. Studies from the lab, journal articles, films and photographs all come in under this one name.

**Its own address** (25 December 2026): theotherdetails.com, from the repository of the same name. Never edit there: `tools/tod_site.py` makes it from the pages here, and `scripts/publish.sh` sends it when that repository is cloned beside this one.

**Where it lives**: words in `zeroingnow.com/src/magazine/issue-N.html`, look in `src/magazine/mag.css`, pictures in `public/magazine/img/`, the list of issues at `ISSUES` in `build.py` (newest first; the first one is on the front). Doors: front page `#magazine`, Boot's front page, the app's front page (`few.js`), the menu. Change the title, the link and `img/door-<issue>.webp` (560 x 728) in all of them when a new issue is out.

**Doors follow the issue by themselves (from 28 December 2026).** The front page, Boot and the app show the newest issue in `ISSUES`, with its own cover. Never copy a cover by hand.
1. New issue, new title or new cover: write its two lines (English and Hindi) in `src/magazine/doors.json`, run `python3 tools/doors.py`, and add the Hindi of the title and lines to `public/hi-words.js` and Boot's `i18n.js`. If you forget the second step, the build stops.
2. The same command makes the picture people see when an issue is sent on WhatsApp.
3. theotherdetails.com rebuilds itself once every three days (just after midnight in India on days 2, 5, 8, 11, 14 and so on), and whenever `scripts/publish.sh` runs. If a new issue falls on another day, publish that morning. Until the issue answers there, the doors stay on the one before it.
4. After each publish `tools/live_same.py` compares the live site with what was sent, and the doors with each other. A red mark means people see something old: fix it before anything else.

## The calendar (IST)
| Issue | Out | About |
|---|---|---|
| 1 | 25 December 2026 | Few hands left |
| 2 | 25 December 2026 | The year in six numbers |
| 3 | 25 December 2026 | What changes on 1 January (on the front) |
| 4 | 25 December 2026 | Turn the packet over |
| 5 | 25 December 2026 | Before you go |
| 6 | Friday 15 January | **Rebuilt on 27 December, the first with the six pages.** What is it cooked in? It shows itself that morning (an issue in `ISSUES` stays hidden until its date; `ALL_ISSUES=1 python3 build.py` shows it early on your machine). Still to do on Wednesday 13 January: add readers' packets if any came, recheck the six prices, then the doors: front page, Boot, app, menu, `img/door-<issue>.webp` |
| 7 | Friday 29 January | **Written and checked on 31 December.** What is it written on? Yellow newspaper, a sign painter in Ahmedabad, the school bench, family papers. Opens by itself. On Wednesday 27 January: readers' photographs of painted signs, recheck six prices |
| 8 | Friday 12 February | **Written and checked on 31 December.** Where does the colour go? Indigo, Ajrakhpur's water, wall colours and light, lead in paint, Holi first aid. Opens by itself. On Wednesday 10 February: ask Khamir or a printer whether the shared water plant has improved, look for a newer lead-in-paint test, recheck six prices |
| 9 | Friday 26 February | Wool: shepherds, the scarf from raw fleece to shoulder |
| 10 | Friday 12 March | Water: wells, stepwells, the lab's groundwater study |
| 11 | Friday 26 March | Keeping cool: clay pots, khus, white roofs. On /next once issue 6 is out |
| 12 | Friday 9 April | Salt: the pan workers of the Little Rann. Research started (PARI, May 2026). Still needed: an official figure for Gujarat's share, iodised salt in homes, and a photograph of our own or free to use |

The Wednesday before each date, the Wednesday run makes it. If the facts aren't ready, it comes out a week late. A thin issue is worse than a late one.

**Coming next (30 December 2026):** theotherdetails.com/next and the strip on the front page show the next five issues from `zeroingnow.com/tools/tod_plan.py` (words, one drawn number, somebody to meet, something to try, what is still being checked). An issue leaves by itself on its day. When one leaves, add a new fifth one, with facts we opened ourselves. If two sources disagree, show both. An estimate is never the headline (wool: "80 in 100 thrown away" is one organisation's estimate, so it sits under "Still being checked").

## The six pages (fixed from issue 6, the same in every issue)
A reader should know where they are without a map. Each page has one job and one question. File a story by its question, not by its subject.

| Page | It asks | It must have | It is not |
|---|---|---|---|
| **The Thing** | How does this object work? | One object, one idea, one drawing at true size | A shopping list |
| **The Hands** | Who does this, and what has changed for them? | The long read, 500 to 800 words, a named person, the steps shown one by one, and what isn't settled | A brand profile, or a farewell |
| **The Room** | Who was this place made for? | Heights, distances, light, who sits and who stands. One drawing you can put your own numbers into. A walk through ZI's own photographs | Decoration tips |
| **The Number** | How much, really? | One number drawn as dots, with its survey and year, and one easy change | A page of statistics |
| **To Keep** | What do I do? | The page people send to family. Safety first | Our opinion |
| **From You** | What do you have? | A question anybody can answer with a photograph. Letters printed with a yes | Praise for us |

Around them: the cover (a photograph with a person or a thing doing something, never a texture), a letter of about 100 words that starts by looking at the cover, six things from the shelf, one labelled advert, and the sources with **a line on what we left out and why**.

## How The Room is thought through (ZI's method, from his thesis and his writing on shelter)
1. Start with what a person has a right to expect from the place.
2. List everybody it touches, also the ones who weren't asked.
3. Go there. Measure. Count who sits, who stands, who bends.
4. Find the gap between what was drawn and what is done.
5. End on something that can be built or changed. What exists isn't wrong. It is only not enough yet.

## Pictures made of numbers (mag.py)
`{V:name}` puts a drawn picture on the page, `{FIND}` puts the six things there from the catalogue (`PICK` holds the names; a sold-out or missing thing is reported when the site is built). Each picture is true to its number. Pick by the job: one dot for one person or thing; two bars for "this costs so much more"; a grid of 100 for a share; one line for a price over time; filled dots for what is, empty ones for what is hoped for. One accent colour. Labels at least 19 units on a 520-wide drawing, or nobody can read them on a phone. Let people do something once an issue: guess first, move a slider, tick a page.

## The desks (bots), in this order
Each desk is a separate helper with its own brief. The one who writes never checks its own facts, and the one who builds never judges its own page.

| Desk | Does | Hands over | Stops the issue if |
|---|---|---|---|
| 1. **Research** | Opens the source for every idea. Notes who published it, when, how many people were counted | Facts, each marked sure, likely or drop, and a "do not use" list | The main fact has no first-hand source |
| 2. **Organising** | Puts each story on one of the six pages. Throws out what fits none | A one-page plan with the cover question | Two pages say the same thing |
| 3. **Pictures** | Looks at every photograph at full size before a word is written about it. One daylight grade, the photographer's own sleeve cropped out, no text on faces | Pictures, captions, alt text | A caption says more than the eye can see |
| 4. **Detailing** | The drawing at true scale, the thing you can touch, the 3D model. A model is called a model on the page | Drawings that work with a finger, a mouse and a keyboard | A length on the page isn't the length in the source |
| 5. **Writing and editing** | Plain words, one idea a sentence, read aloud | The page | A reader needs a dictionary |
| 6. **Fact desk** | Opens every source again, reads the tables and not only the summary | Print, change to, or cut | A number isn't in the source. In issue 6 a study's own table didn't match its summary. We left the number out and said so |
| 7. **Marketing** | The cover line, the caption, the first two lines of the letter. Never promises more than the page gives | Words for each place, ready to paste | Nobody would send it to family |
| 8. **Judge** | Hasn't seen any of it before. Uses the whole page on a phone and a laptop, scores nine things, ranks the faults | Publish, fix first, or don't | Any score under 6, any unsafe advice |
| 9. **Founder** | ZI. Is it fair, is it useful, does it sound like us? | Yes or no | He says no |

## What we learned
- Ask who was measured. "50 women in one village" is a stronger sentence than "Indian women".
- One thing a reader can put their own body into (their height, their counter) is worth five charts.
- A cover that is only a texture is shallow. A person at work asks the question for you.
- Safety pages go first, say who is at risk, what to do now, and when to go to a doctor. "Be careful" is not advice.
- If a rule has a deadline, the deadline is the headline of that line.
- Don't promise a link between things that have none. Say what the six things are for.
- Before an advert for our own brand makes a claim, run Boot on its page.
- Before choosing a cover, look at every cover already out. On 31 December the first choice for issue 7 was the same photograph as issue 3.
- "They moved the village" and "a part of the village moved" are different stories. Read the second source before writing the headline.
- A label that says "lead free" is a claim, not a test. Never tell readers to trust one.
- A reported age belongs to the day of the reporting. Write "was 71 then".
- If a tip is ours, say "our own advice".

## Rules
- Every number has a source and a year on the page. If counts differ, say so. No number, no guess: write "nobody has a firm count".
- No pity, no "dying art", no "save". People buy good things.
- Paid pages: none today. If that ever changes, the word "Advertisement" goes first, and the brand never sees the rest of the issue early.
- No media credits on pages, no web addresses on pictures, no names of advertising people.
- One grade on every picture (see "The picture and colour judge" in BOT-GUIDELINES).
- Read it aloud once. Then the judges. Then publish.

## The monthly check (first Wednesday)
Count for each issue: people who opened it, how far they got, taps to a thing, to Boot and to the app, letters received. Then answer in five lines: what they read, what they skipped, one thing to stop, one to repeat, and whether every second week is still right. Recheck every price, every dead link and one old number in past issues. Correct mistakes on the page, with the date.

## Pictures for the next issues
From ZI's own photographs. The codes are in the photo index (0_Zeroing/_library/photo-index).
- Issue 9, Wool: ZI-005 (old timber houses, Malana) for The Room; ZI-006 (stone slope).
- Issue 10, Water: ZI-001 (a boat pulled ashore, Mangalore) for the cover; ZI-016 (hanging fishing net); ZI-026 (cormorant).
- Issue 11, Keeping cool: ZI-015 (courtyard with benches round trees) for The Room; ZI-030 (light through a bottle).
- Issue 12, Salt: ZI-004 (foam line, Auroville) for the cover; ZI-003 (two boats, Pondicherry).
Portfolio copies are small (600 to 1,400 px): ask ZI for the originals before using one large. Never publish the pictures of children.
