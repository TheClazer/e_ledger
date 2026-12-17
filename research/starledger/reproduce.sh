#!/usr/bin/env bash
# Reruns every analysis and test, then checks the headline numbers against the docs.
#   bash reproduce.sh        analyses + tests + checks (about 1 minute)
#   bash reproduce.sh full   also reruns the 300-network simulations (about 8 more minutes)
# Needs python3 with pandas and matplotlib, and Node 18 or later. No network.
set -euo pipefail
cd "$(dirname "$0")"
step() { printf '\n== %s\n' "$*"; }

step "Python analyses (results/)"
python3 rerate.py >/dev/null
python3 robustness.py >/dev/null
for y in 1.00 1.05 1.08 1.118; do python3 coater_supply.py "$y" >/dev/null; done
python3 melt_breakeven.py >/dev/null
python3 cement_rerate.py data/cement/ccts_cement_rows120_186.csv results/cement_rerate.json >/dev/null
python3 aluminium_rerate.py data/aluminium/ccts_aluminium.csv results/aluminium_rerate.json >/dev/null
python3 chain_order.py >/dev/null
python3 renewal.py >/dev/null
python3 gap_tonnes.py >/dev/null
python3 gate_coverage.py >/dev/null
python3 cbam_precursor.py >/dev/null
python3 shadow_table.py >/dev/null
python3 make_figures.py >/dev/null
echo "done"

step "Ledger tests (web/)"
cd web
for t in test_core test_certs test_cement test_acceptance test_schema_limits test_extension test_batch test_gate test_returns test_schema_full test_aluminium test_mixing test_imports test_scrap test_credits test_yearend test_shuffle; do
  node "$t.mjs" >/tmp/starledger_$t.log 2>&1 && echo "pass  $t" || { echo "FAIL  $t (see /tmp/starledger_$t.log)"; exit 1; }
done
node bench_depth.mjs >/tmp/starledger_depth.log 2>&1 && echo "pass  chain length (3-way mixed batches, 1 to 64 tiers)" || { echo "FAIL  depth"; exit 1; }
node smoke.cjs >/tmp/starledger_smoke.log 2>&1 && echo "pass  smoke (page loads and every button works)" || { echo "FAIL  smoke"; exit 1; }
node buyer_cli.mjs make samples >/dev/null
node buyer_cli.mjs check samples/bundle.json samples/root.txt samples/gazette.json >/dev/null && echo "pass  buyer check accepts the honest bundle"
for f in samples/tampered_*.json; do
  if node buyer_cli.mjs check "$f" samples/root.txt samples/gazette.json >/dev/null 2>&1; then echo "FAIL  buyer check accepted $f"; exit 1; fi
done
echo "pass  buyer check refuses every tampered bundle"

if [ "${1:-}" = "full" ]; then
  step "Simulations (300 networks each)"
  node run_fuzz.mjs 300 >/dev/null && echo "fuzz done"
  node run_certs.mjs 200 >/dev/null && echo "certificates done"
  node fuzz_acceptance.mjs >/dev/null && echo "acceptance done"
  node run_disclose.mjs 300 >/dev/null && echo "disclosure done"
  node run_gate.mjs 300 >/dev/null && echo "IRP rule done"
  node run_returns.mjs 300 >/dev/null && echo "returns done"
  node bench.mjs >/dev/null && echo "bench done (timings vary by machine)"
fi
cd ..

step "Headline numbers vs result files and docs"
python3 check_numbers.py | tail -1
python3 check_numbers.py >/dev/null
