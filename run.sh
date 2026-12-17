#!/usr/bin/env bash
# One command: install, build, start. Then open http://localhost:8080 (and /registry on a second screen).
set -euo pipefail
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Needs Node.js 18 or newer: https://nodejs.org"; exit 1; }
[ -d node_modules/snarkjs ] || npm install --no-audit --no-fund
[ -f build/close.zkey ] || bash scripts/setup_circuits.sh
bash app/build.sh >/dev/null
export PORT="${PORT:-8080}"
echo "Firm screens:     http://localhost:$PORT"
echo "Public registry:  http://localhost:$PORT/registry"
exec node app/server.mjs
