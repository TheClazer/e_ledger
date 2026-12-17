#!/usr/bin/env bash
# Full recheck: every circuit end to end over HTTP, then the whole UI (story + every cheat) in a headless DOM.
# Add "bench" to re-measure proof times and the attack table (takes a few minutes).
set -euo pipefail
cd "$(dirname "$0")"
[ -d node_modules/snarkjs ] || npm install --no-audit --no-fund
bash app/build.sh >/dev/null
echo "== Wallet and year-close checks"; node scripts/test_wallet.mjs 2>/dev/null | tail -6; node scripts/test_close.mjs 2>/dev/null
echo "== HTTP end to end";           node scripts/e2e_http.mjs 2>/dev/null | tail -3
echo "== UI: story and cheats";      node scripts/ui_sim.mjs / 2>/dev/null | tail -4
if [ "${1:-}" = "bench" ]; then
  echo "== Benchmark"; node scripts/bench.mjs && node scripts/bench_close.mjs 8 2>/dev/null
fi
echo "All checks passed."
