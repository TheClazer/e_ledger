#!/usr/bin/env bash
# Rebuild every circuit and its proving key from source. Only needed if build/ is missing.
# Demo setup: one local powers-of-tau ceremony (2^16) plus one phase-2 contribution per circuit.
# A real deployment would use a public multi-party ceremony instead.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p build setup
if [ ! -f setup/pot16_final.ptau ]; then
  npx snarkjs powersoftau new bn128 16 setup/pot16_0.ptau
  npx snarkjs powersoftau contribute setup/pot16_0.ptau setup/pot16_1.ptau --name=demo -e="$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')"
  npx snarkjs powersoftau prepare phase2 setup/pot16_1.ptau setup/pot16_final.ptau
fi
for c in issue step transfer claim close declare; do
  npx circom2 circuits/$c.circom --r1cs --wasm --sym -o build -l node_modules
  npx snarkjs groth16 setup build/$c.r1cs setup/pot16_final.ptau build/${c}_0.zkey
  npx snarkjs zkey contribute build/${c}_0.zkey build/$c.zkey --name=demo -e="$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')"
  npx snarkjs zkey export verificationkey build/$c.zkey build/$c.vkey.json
  rm -f build/${c}_0.zkey
done
