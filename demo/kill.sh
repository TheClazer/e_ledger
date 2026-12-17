#!/usr/bin/env bash
# Crash one part on purpose (SIGKILL, no clean shutdown):  bash demo/kill.sh registry | node-coater | bridge-mill | ...
cd "$(dirname "$0")/.."
n=${1:?which part}; [ -f "var/pids/$n" ] || { echo "$n is not running"; exit 1; }
kill -9 "$(cat "var/pids/$n")" && rm -f "var/pids/$n" && echo "killed $n (no clean shutdown). Bring it back with: bash demo/up.sh"
