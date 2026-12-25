# The Wednesday letter

One email a week, Wednesday morning, two minutes to read. It brings people back when they have no reason to open an app.

**Where it lives**: `zeroingnow.com/src/letter/<date>.json` holds the words. `letter.py` makes the email, the web copy and `letter/next.json`. The engine (`worker/src/letter.js`) reads that file every hour and sends it.

## Always four things, in this order
1. **One number**, drawn with bars made of table cells, so it shows even where pictures are off. True to size.
2. **One useful thing** for this week. Something to do, not to think about.
3. **One thing made here**, with who makes it and the price on their page that morning. A different maker each week, not our own brands more than once a month, and then we say so.
4. **One question** people can answer in a line. The best answers go in the next letter, with a first name only if they say yes.

No pictures of products, no "last chance", no countdown, no discount as the subject. The subject is under 45 letters and says what is inside.

## When it goes
- Tuesday or early Wednesday: write next week's file with `"approved": false`, judge it (research, marketing, founder), show the founder.
- **Only the founder's yes makes it true.** Then build and publish the site. The engine sends from 9 in the morning, Indian time, 30 an hour and 80 a day, until Friday. If there are more than 200 readers, the free mail plan is too small: tell the founder before it matters.
- To stop a letter: set `approved` to false and publish.

## People
- They ask on the site, get one email, and are on the list only after pressing yes. We keep the address scrambled. When they stop, the row is deleted.
- People who asked before 25 December agreed to "new issues and episodes" only, and their addresses are in the inbox, not on this list. Don't add them. the founder can write to them once and invite them.
- We don't measure opens. We count visits that come from the letter (`utm_source=letter`), answers, new readers and people who stop.

## The learning table (fill in the week after)
| Letter | Readers | Visits from it | Answers | Stopped | What we learned | What changes next week |
|---|---|---|---|---|---|---|
| 30 December 2026 | | | | | | |

After four letters: keep the part people pressed most, change the one they pressed least.
