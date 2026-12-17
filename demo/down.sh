#!/usr/bin/env bash
# Stop every E-Ledger program started by demo/up.sh (only those, by their saved process ids).
cd "$(dirname "$0")/.."
for f in var/pids/*; do [ -f "$f" ] || continue; kill "$(cat "$f")" 2>/dev/null && echo "stopped $(basename "$f")"; rm -f "$f"; done
