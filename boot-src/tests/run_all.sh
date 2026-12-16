#!/usr/bin/env bash
# Runs every Boot test: the connector over MCP, the engine's logic, and 100 simulated users in a real browser.
set -euo pipefail
cd "$(dirname "$0")/.."
echo "== connector (MCP over stdio)"; python3 tests/test_stdio.py
echo "== engine logic"; mkdir -p /tmp/site && cp tests/fixtures/page.html /tmp/site/index.html && node tests/test_worker_logic.mjs
echo "== 100 simulated users"
python3 tests/mock_engine.py & ME=$!; (cd app && python3 -m http.server 8798 >/dev/null 2>&1) & HS=$!; sleep 2
trap 'kill $ME $HS 2>/dev/null || true' EXIT
python3 tests/run_personas.py
python3 tests/check_personas.py
