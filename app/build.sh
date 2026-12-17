#!/usr/bin/env bash
# Bundle the browser app and the proving worker.
set -e
cd "$(dirname "$0")/.."
npx esbuild app/src/main.js --bundle --format=esm --platform=browser --minify --outfile=app/public/app.js --log-level=warning
npx esbuild app/src/prover.worker.js --bundle --format=iife --platform=browser --minify --outfile=app/public/prover.worker.js --log-level=warning
ls -la app/public/*.js
