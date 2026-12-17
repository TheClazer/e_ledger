# StarLedger ZK: green steel claims anyone can check, without seeing the supply chain

**One line:** every firm in a steel chain proves its own step with a zero-knowledge proof on its own machine; the public registry only checks proofs, so a cheat cannot produce a valid proof in the first place.

## Run it

```
bash run.sh          # installs, builds, starts. Needs Node 18+
```
- Open **http://localhost:8080**: the firm screens (mill, coater, certificate holder, buyer, test pools) and the cheat console.
- Open **http://localhost:8080/registry** on a second screen or projector: what the public sees. It updates live.
- `bash test.sh` rechecks everything (about 1 minute). `bash test.sh bench` also re-measures (about 5 minutes).

Proofs are made in the browser, in a background worker, on the firm's own machine. The Node server keeps the public trees and spent tags and only verifies.

## Five-minute demo

| Step | Click | What the judges see |
|---|---|---|
| 1 | Next story step (x4) | Hazira draws 1,000 t HR coil from its gazette pool, sells it on an e-invoice; Khopoli galvanises 800 t into 761.9 t GI coil at 2.2423 t CO2/t and sells 500 t to the buyer. Each step: about 1 s proof on the firm's machine, 256 bytes leave, the registry checks it in about 10 ms. |
| 2 | Next (step 5) | The buyer tries a 3-star claim on the GI coil. **No proof can exist**: 2.2423 is above the 2.2 line. |
| 3 | Next (steps 6, 7) | A real 5-star certificate (0.5830) sells 200 t of TMT; the buyer proves "at least 200 t below 1.6". The checker learns only that sentence. |
| 4 | Next (steps 8 to 10) | Hazira tries to close its year early (stopped), puts the rest of its output on the ledger at the intensity that balances, then closes. |
| 5 | Try it (any of 16 cheats) | Understate, wrong GEI, fake input, mass, oversell, double sale, replay, cheap year close, certificate oversell, steal, edit invoice, redirect buyer, forged proof, false star claim. Each is stopped, and the screen says where: on the cheater's own machine, at the spent-tag check, or at proof check. |

## What is real

- Plants: 255 units from India's CCTS gazette (G.S.R. 517(E)) with their notified baseline intensity and output; 92 green steel certificates as capped pools.
- Circuits (Circom 2.2.3, Groth16 on BN254 via snarkjs 0.8, Poseidon commitments, Merkle depth 20):

| Circuit | Proves | Constraints | Median prove | Median check |
|---|---|---|---|---|
| issue | a mill draws a lot from its own gazette pool, within its tonnes and carbon | 20,451 | 886 ms | 9 ms |
| step | a processor's output carries all input carbon plus its own registered intensity | 33,538 | 1,582 ms | 11 ms |
| transfer | a sale on an e-invoice, bound to one buyer and one invoice hash | 14,092 | 605 ms | 11 ms |
| claim | "at least t tonnes below threshold X", nothing else | 11,844 | 532 ms | 10 ms |
| close | year end: tonnes equal verified output and carbon covers verified emissions | 18,413 | 857 ms | 7 ms |

- Attack benchmark: **102 attempts across 18 kinds, 0 got through** (`results/bench.json`). Proof size 256 bytes for every action.
- Benchmark machine: 4 vCPU cloud container, Node 22, 16 Dec 2026.

## Limits (say these before a judge does)

- The trusted setup is a single-party local ceremony for the demo; a deployment would use a public multi-party ceremony.
- One output lot per processing batch, two inputs per batch.
- Year close checks against the gazette baseline as the verified figures; a real deployment would use the verifier-audited figures for that year.
- The proof can only be as honest as the registered plant data: it stops cheating on the ledger, not a false gazette entry. (SatProof is the layer that checks plant activity from satellite heat.)
- Test pools A and B exist only to run cheats without disturbing the story; they are labelled on screen.

## Rebuild from source

`bash scripts/setup_circuits.sh` recompiles all five circuits and runs a fresh local ceremony.
