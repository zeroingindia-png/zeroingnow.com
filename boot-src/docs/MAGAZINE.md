# The Other Details: how an issue is made

Published by Zeroing, run by Zero India. Every second Friday. Free. English for now. Studies from the lab, journal articles, films and photographs all come in under this one name.

**Its own address** (25 December 2026): theotherdetails.com, from the repository of the same name. Never edit there: `tools/tod_site.py` makes it from the pages here, and `scripts/publish.sh` sends it when that repository is cloned beside this one.

**Where it lives**: words in `zeroingnow.com/src/magazine/issue-N.html`, look in `src/magazine/mag.css`, pictures in `public/magazine/img/`, the list of issues at `ISSUES` in `build.py` (newest first; the first one is on the front). Doors: front page `#magazine`, Boot's front page, the app's front page (`few.js`), the menu. Change the title, the link and `img/door.webp` (560 x 728) in all of them when a new issue is out.

## The calendar (IST)
| Issue | Out | About |
|---|---|---|
| 1 | 25 December 2026 | Few hands left |
| 2 | 25 December 2026 | The year in six numbers |
| 3 | 25 December 2026 | What changes on 1 January (on the front) |
| 4 | 25 December 2026 | Turn the packet over |
| 5 | 25 December 2026 | Before you go |
| 6 | Friday 15 January | **Written on 25 December.** What is it cooked in? It shows itself that morning (an issue in `ISSUES` stays hidden until its date; `ALL_ISSUES=1 python3 build.py` shows it early on your machine). Still to do on Wednesday 13 January: add readers' packets if any came, recheck the six prices, then the doors: front page, Boot, app, menu, `img/door.webp` |
| 7 | Friday 29 January | Paper: khadi paper, block letters, the last sign painters |
| 8 | Friday 12 February | Colour: indigo, madder, what "natural dye" can and can't mean |
| 9 | Friday 26 February | Wool: shepherds, the scarf from raw fleece to shoulder |
| 10 | Friday 12 March | Water: wells, stepwells, the lab's groundwater study |

The Wednesday before each date, the Wednesday run makes it. If the facts aren't ready, it comes out a week late. A thin issue is worse than a late one.

## Every issue has
1. **A cover**: one photograph, one title, four plain lines. Nothing else.
2. **A picture made of numbers**: one dot is one real thing. Say what the dot is. Show the source beside it.
3. **One long read**, 400 to 700 words, about something that changed and what changed it. End on what isn't finished.
4. **A page to keep**: questions, a checklist, how to look after something.
5. **Photographs**: ZI's own first (Varanasi, Andaman, Indso shoots), then real people at work in India. Never family photographs. Never a picture that stands in for a named person.
6. **Six things worth finding**: not paid for, one line and a price each.
7. **From the brands we work with**: the label comes first, above the picture: "From Zeroing. Indso is our own brand." or "These two work with Zeroing." Say one thing against as well as one for.
8. **From the lab** and **something to play**.
9. **Room for a reader**: how to send work. Names go on what we use.

## Pictures made of numbers (mag.py)
`{V:name}` puts a drawn picture on the page, `{FIND}` puts the six things there from the catalogue (`PICK` holds the names; a sold-out or missing thing is reported when the site is built). Each picture is true to its number. Pick by the job: one dot for one person or thing; two bars for "this costs so much more"; a grid of 100 for a share; one line for a price over time; filled dots for what is, empty ones for what is hoped for. One accent colour. Labels at least 19 units on a 520-wide drawing, or nobody can read them on a phone. Let people do something once an issue: guess first, move a slider, tick a page.

## The desks, in this order
1. **Research**: open the source, write down who published it and when. A claim about law, money, health or safety needs the regulator, WHO or two good newspapers.
2. **Magazine**: story, long read, the page to keep.
3. **Picture**: look at every photograph before writing what it shows. (Issue 4 nearly went out calling jasmine "garlic".)
4. **Marketing**: title, first two lines, would someone send this to family?
5. **Founder**: is it useful today, is anything unfair or risky, do our own brands pass the test we set for others?
6. **Fact desk**: checks 4 and 5 again after the edits, and that issues don't contradict each other.

## What we learned
- Safety pages go first, say who is at risk, what to do now, and when to go to a doctor. "Be careful" is not advice.
- If a rule has a deadline, the deadline is the headline of that line.
- Don't promise a link between things that have none. Say what the six things are for.
- Before an advert for our own brand makes a claim, run Boot on its page.

## Rules
- Every number has a source and a year on the page. If counts differ, say so. No number, no guess: write "nobody has a firm count".
- No pity, no "dying art", no "save". People buy good things.
- Paid pages: none today. If that ever changes, the word "Advertisement" goes first, and the brand never sees the rest of the issue early.
- No media credits on pages, no web addresses on pictures, no names of advertising people.
- One grade on every picture (see "The picture and colour judge" in BOT-GUIDELINES).
- Read it aloud once. Then the judges. Then publish.

## The monthly check (first Wednesday)
Count for each issue: people who opened it, how far they got, taps to a thing, to Boot and to the app, letters received. Then answer in five lines: what they read, what they skipped, one thing to stop, one to repeat, and whether every second week is still right. Recheck every price, every dead link and one old number in past issues. Correct mistakes on the page, with the date.
