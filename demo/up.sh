#!/usr/bin/env bash
# Start the whole chain on one machine: registry, three firm nodes, their bridges, the EU checker.
#   bash demo/up.sh --fresh     wipe var/ and start a new ledger (new keys, new genesis), then seed the mills
#   bash demo/up.sh             restart everything on the existing ledger
set -euo pipefail
cd "$(dirname "$0")/.."
command -v node >/dev/null || { echo "Needs Node.js 18+"; exit 1; }
[ -d node_modules/snarkjs ] || npm install --no-audit --no-fund
# the planner needs Python with highspy; on Windows "python3" is often a Store stub, so try both names
if [ -z "${PYTHON:-}" ]; then
  for c in python3 python; do
    if command -v "$c" >/dev/null && "$c" -c "import highspy" 2>/dev/null; then PYTHON=$c; break; fi
  done
fi
if [ -z "${PYTHON:-}" ]; then
  for c in python3 python; do "$c" -c "import sys" 2>/dev/null && { PYTHON=$c; break; }; done
  "${PYTHON:?Needs Python 3}" -m pip install highspy >/dev/null
fi
export PYTHON
FIRMS="mill mill2 coater"
if [ "${1:-}" = "--fresh" ]; then bash demo/down.sh >/dev/null 2>&1 || true; rm -rf var; fi
mkdir -p var/logs var/pids
# 1. each firm makes its own key on its own machine; only the public key goes to the regulator
for f in $FIRMS; do node node/server.mjs --firm "$f" --init > "var/firms_$f.pk"; done
node -e "const fs=require('fs');const c=require('./demo/firms.json');const o={};for(const k of '$FIRMS'.split(' '))o[c.firms[k].ref]=fs.readFileSync('var/firms_'+k+'.pk','utf8').trim();fs.writeFileSync('var/enrolment.json',JSON.stringify(o,null,1))"
rm -f var/firms_*.pk
start() { # name, command...
  local n=$1; shift
  if [ -f "var/pids/$n" ] && kill -0 "$(cat "var/pids/$n")" 2>/dev/null; then return; fi
  nohup "$@" >> "var/logs/$n.log" 2>&1 & echo $! > "var/pids/$n"
}
start registry node registry/server.mjs --enrol var/enrolment.json
for i in $(seq 1 50); do curl -sf localhost:7000/api/state >/dev/null && break; sleep 0.2; done
for f in $FIRMS; do start "node-$f" node node/server.mjs --firm "$f"; start "bridge-$f" node bridge/bridge.mjs --firm "$f"; done
start eu-checker node eu-checker/server.mjs
for u in 7101/api/status 7102/api/status 7103/api/status 7200/api/config; do for i in $(seq 1 100); do curl -sf "localhost:$u" >/dev/null && break; sleep 0.2; done; done
if [ "${1:-}" = "--fresh" ]; then node demo/seed.mjs; fi
cat <<MSG

E-Ledger is running.
  Registry (public)   http://localhost:7000
  Mill: AM/NS Hazira  http://localhost:7101
  Mill: JSW Vijayanagar http://localhost:7102
  Coater: Uttam Galva http://localhost:7103
  EU importer checker http://localhost:7200
Logs in var/logs. Stop with: bash demo/down.sh   Kill one part: bash demo/kill.sh registry|node-coater|...
MSG
