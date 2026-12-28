#!/usr/bin/env bash
# Runs every Boot test: the connector over MCP, the engine's logic, and 100 simulated users in a real browser.
set -euo pipefail
cd "$(dirname "$0")/.."
echo "== connector (MCP over stdio)"; python3 tests/test_stdio.py
echo "== engine logic"; mkdir -p /tmp/site && cp tests/fixtures/page.html /tmp/site/index.html && node tests/test_worker_logic.mjs
echo "== product check"; node tests/test_product.mjs
echo "== reviews"; node tests/test_reviews.mjs
echo "== scores on makers own pages"; node tests/test_voices.mjs
echo "== the Wednesday letter"; node tests/test_letter.mjs
echo "== opening day"; node --no-warnings tests/test_opening.mjs
echo "== lens"; node tests/test_lens.mjs
echo "== accounts"; node --no-warnings tests/test_accounts.mjs
echo "== passwords"; node --no-warnings tests/test_password.mjs
echo "== brand pages"; node --no-warnings tests/test_pages.mjs
echo "== answers"; node --no-warnings tests/test_answers.mjs
echo "== lists"; node --no-warnings tests/test_lists.mjs
echo "== fair"; python3 tests/test_fair.py
echo "== price tag"; node tests/test_tag.mjs
echo "== gold standard"; node tests/test_gold.mjs
node --no-warnings tests/test_usp.mjs
echo "== close matches"; python3 tests/test_close.py
echo "== connector for Claude and ChatGPT"; node --no-warnings tests/test_connector.mjs
echo "== creators"; node --no-warnings tests/test_creators.mjs
echo "== workshops"; node --no-warnings tests/test_workshops.mjs
echo "== wants"; node --no-warnings tests/test_want.mjs
echo "== tell us"; node --no-warnings tests/test_tell.mjs
echo "== your things"; node --no-warnings tests/test_you.mjs
echo "== things I bought"; node --no-warnings tests/test_bought.mjs
echo "== how people type"; node --no-warnings tests/test_words.mjs
echo "== attacks"; node --no-warnings tests/test_security.mjs
echo "== copy"; node tests/test_copy.mjs
echo "== say what you need"; node tests/test_need.mjs
echo "== reasons"; node tests/test_why.mjs
echo "== test payments"; node tests/test_pay.mjs
echo "== flaws once found"; node tests/test_flaws.mjs
echo "== filters"; node --no-warnings tests/test_sift.mjs
echo "== limits"; node --no-warnings tests/test_limits.mjs
echo "== khata"; node --no-warnings tests/test_khata.mjs
echo "== comments on reviews"; node --no-warnings tests/test_talk.mjs
echo "== map of India"; node --no-warnings tests/test_map.mjs
echo "== protected names"; node --no-warnings tests/test_names.mjs
echo "== makers adding things"; node --no-warnings tests/test_listings.mjs
echo "== the team's desk"; node --no-warnings tests/test_desk.mjs
echo "== hostile words"; python3 tests/test_hostile.py
echo "== help desk"; node --no-warnings tests/test_help.mjs
echo "== 100 simulated users"
python3 tests/mock_engine.py & ME=$!; python3 tests/serve.py 8798 & HS=$!; sleep 2
trap 'kill $ME $HS 2>/dev/null || true' EXIT
python3 tests/run_personas.py
python3 tests/check_personas.py
python3 tests/test_product_ui.py
python3 tests/test_ux.py
python3 tests/test_search_never_empty.py
python3 tests/test_account_ui.py
python3 tests/test_workshops_ui.py
python3 tests/test_profile.py
python3 tests/test_khata_ui.py
python3 tests/test_inside.py
python3 tests/test_sizes.py
python3 tests/test_human.py
python3 tests/test_look.py
python3 tests/test_twelve.py
python3 tests/test_help_ui.py
python3 tests/test_bought_ui.py
python3 tests/test_desk_ui.py
python3 tests/test_page_rules.py
python3 tests/test_map_ui.py
python3 tests/test_shelf.py
python3 tests/test_guides_ui.py
python3 tests/test_weight.py
python3 tests/test_next_ui.py
python3 tests/test_extension.py
