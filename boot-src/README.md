# Boot by Zeroing

**The core team a small Indian brand can't afford yet. Free and open source.**

Boot gives a founder the work of a seven-person team:
- researcher
- standards editor
- search lead
- design lead
- marketing and rules lead
- archivist
- a chief of staff who turns it all into the three best next moves

It is built for India: rupees, city tiers, Indian platforms, ASCI and CCPA rules, and official Indian data sources.

Use it four ways, all free:

| Way | For | What you need |
| --- | --- | --- |
| **The app** | Anyone. Open it on a phone and install it, or download the Android APK from zeroingnow.com | Nothing |
| **Skills for Claude** | Founders who use Claude | A Claude account |
| **Instructions for ChatGPT** | Founders who use ChatGPT | A ChatGPT account |
| **The connector** | Founders comfortable installing a small program | Python 3.10+ |

## The app

`app/` is a small installable web app. It runs the quick check (website basics, claims that need proof, what shoppers type), then opens the full brief in Claude or ChatGPT with one tap. The heavy thinking runs on the founder's own free AI account, so Boot costs nothing to run.

The checks run on the **Boot engine** (`worker/`), a Cloudflare Worker that fits the free tier. It reads only public pages, as text, at most 2 MB each, and caches them for a day.

## Skills for Claude

`skills/` holds seven skills in the open SKILL.md format: `brand-core-team` (start here), `india-market-research`, `brand-standard-check`, `india-seo-keywords`, `brand-design-audit`, `honest-marketing-india` and `fact-desk`. Download the zip from Releases and add each one in Claude under Settings → Capabilities → Skills. Then ask: *"Run the Boot core team for my brand, <website>."*

## Instructions for ChatGPT

Paste [`chatgpt/INSTRUCTIONS.md`](chatgpt/INSTRUCTIONS.md) into a ChatGPT Project or a custom GPT, and turn on web search.

## The connector

`connector/boot_server.py` is an MCP server, the open standard Claude and other AI apps use for tools. It runs on your own computer and calls no paid API. Its eight tools:

| Tool | What it does |
| --- | --- |
| `read_page` | a public page as plain text |
| `audit_site` | title, description, headings, alt text, structured data, robots.txt and sitemap |
| `claim_scan` | claims that need proof under Indian rules |
| `keyword_ideas` | free autocomplete from Google India and DuckDuckGo |
| `compare_competitors` | up to five public pages, with the rupee prices shown on them |
| `research_links` | direct links to official Indian sources |
| `fact_desk_add` / `fact_desk_list` | a sourced archive saved as a CSV on your computer |

```bash
pip install -r connector/requirements.txt
```

**Claude Desktop:** Settings → Developer → Edit config, then add:

```json
{
  "mcpServers": {
    "boot": { "command": "python3", "args": ["/full/path/to/zeroingnow.com/boot-src/connector/boot_server.py"] }
  }
}
```

**Apps that connect over the internet:** run `python3 connector/boot_server.py --http`. It serves `http://127.0.0.1:8000/mcp` on your own computer. To use it from a web app, expose that address with a tunnel you trust, and remember that anyone with the link can use it.

**Safety:** the connector and the engine refuse local and private network addresses, download only text pages, and never log in anywhere. Competitors are studied from their public pages only.

## Run it on your own computer

```bash
git clone https://github.com/zeroingindia-png/zeroingnow.com && cd zeroingnow.com/boot-src
python3 serve.py        # opens http://127.0.0.1:8080
```

The shopper side works offline. Brand checks use the engine in `app/config.js`: the public Boot engine by default, or your own (see below). A self-hosted Boot sends nothing back to Zeroing unless the founder ticks *Share an anonymous summary*. That is the only way data comes back, and it always asks first.

## The learning database (opt-in)

When a founder ticks *Share an anonymous summary*, the engine stores:
- the site's domain, category, city tier and goal
- how many findings came up at each level
- the types of claims flagged
- the search word

It never stores names, emails or phone numbers. Each entry comes with a delete code, and `/api/insights` shows only totals for groups of five or more brands. It is designed around the notice-and-consent duties of India's Digital Personal Data Protection Act, 2023 and the DPDP Rules, 2025.

## Run your own engine

```bash
cd worker && npm install
npx wrangler d1 create boot-learning          # paste the id into wrangler.toml
npx wrangler d1 execute boot-learning --remote --file=schema.sql
npx wrangler deploy
```

Then put the Worker's address in `app/config.js`.

## Tests

`bash tests/run_all.sh` runs the connector over MCP, the engine's checks, and 100 simulated users (shoppers from across India, overseas buyers, founders) in a real browser. It fails if anyone hits a dead end. GitHub runs it on every change. What the tests taught us is in [LEARNINGS.md](LEARNINGS.md).

## Licence

MIT. Use it, change it, share it. Not legal or financial advice: Boot links the official texts so you can check them.

Made in New Delhi by [Zeroing](https://zeroingnow.com).
