---
name: fact-desk
description: Keep a brand's research archive - every figure, claim and quote with its source link, date and verdict - so nothing is published without proof. Use whenever a number or claim is collected, before publishing, or when asked to "archive", "log sources" or "check this figure".
---

# Fact desk (the archive)

Every number or claim the team uses gets one row. If the connector is installed, use `fact_desk_add` and `fact_desk_list`. They write to a CSV on the founder's own computer. Otherwise keep the same columns in a sheet.

| Column | What goes in it |
| --- | --- |
| claim | the sentence as it will be published |
| value | the number, with its unit (₹, %, people, tonnes) |
| source_url | the page that **first** published it, not a blog quoting it |
| source_name | the publisher, the report title and the table or page |
| as_of | when the data was collected (not when the article was written) |
| sample | who and how many, e.g. "3,000 internet users aged 18+" |
| verdict | `current`, `outdated`, `check` or `excluded` |
| used_in | where it is published (post, page, deck) |

## Rules

- **Trace to the first source.** If a news article quotes a report, open the report.
- **Freshness:** a figure more than about two years old is labelled with its year, or replaced.
- **Disagreement:** when sources differ, record both and publish a range.
- **Arithmetic is checked in code**, never estimated by eye.
- **Brand claims** (handmade, organic, the number of artisans) are logged with who confirmed them: the founder first-hand, a document, or an independent check.
- **Before anything is published,** every number in it has a row with the verdict `current`.
- **Archive links:** where a source may disappear, also save a copy on web.archive.org and record that link.
