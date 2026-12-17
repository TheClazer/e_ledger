# E-Ledger: proven product carbon from an Indian mill to the EU border

E-Ledger lets every firm in a steel supply chain pass on the carbon in each lot it sells, on the GST e-invoice, without showing its books to anyone. A public registry checks every step with a zero-knowledge proof (a short cryptographic proof that a hidden number follows the rules). At export, the exporter proves the lot's carbon figure for the EU Carbon Border Adjustment Mechanism (CBAM) declaration.

Picking the project up? Read [HANDOFF.md](HANDOFF.md) first: state, how to run, APIs, numbers, demo script and next steps.

## What runs today

| Part | Where | Status |
|---|---|---|
| 6 proof rules: issue from a certified pool, process, sell, green claim, year close, CBAM export declaration | `circuits/` (Circom 2, Groth16 on BN254) | Built, tested |
| Public registry: checks proofs, keeps lot hashes and spent tags | `lib/registry.mjs`, `app/server.mjs` | Built |
| Firm wallets that prove locally | `lib/wallet.mjs`, browser worker in `app/` | Built |
| CBAM cost of a lot at proven value vs India's default | `lib/cbam.mjs` | Built |
| Plant-level CBAM numbers on 255 CCTS gazette units | `analysis/cbam_plants.py` -> `results/cbam_plants.json` | Built |
| Separate programs for the chain: registry server, one node per firm, e-invoice bridge, coil planner, EU checker | `registry/`, `node/`, `bridge/`, `planner/`, `eu-checker/`, `demo/` | Built, system test passes (APIs; screens not written yet) |

## Run

```
npm install
bash test.sh          # full check, about 1 minute
bash run.sh           # demo at http://localhost:8080
node scripts/test_declare.mjs
python3 -I analysis/cbam_plants.py
```

The proving keys in `build/` come from a local, single-party setup. That is fine for a demo, not for production. `bash scripts/setup_circuits.sh` regenerates them (needs the powers-of-tau file, not committed).

## The chain as separate programs

Each part runs as its own process with its own data folder and talks to the others only over HTTP or a folder, the way it would across firms.

| Program | What it does |
|---|---|
| `registry/server.mjs` (port 7000) | The public registry. Checks each proof, keeps only hashes and spent tags, writes every decision to an append-only log (fsync) before answering, and replays the log on restart. Decides submissions one at a time. |
| `node/server.mjs --firm <key>` (7101, 7102, 7103) | One per firm. Holds the firm's own key (made on that machine; only the public key is enrolled), its private book of lots, a mirror of the registry tree so it can prove offline, an outbox of finished proofs that waits while the registry is down, and a delivery queue that waits while the buyer is down. After a crash it finds its own accepted entries at the registry and applies each once. |
| `bridge/bridge.mjs --firm <key>` | Watches the firm's ERP export folder for GST e-invoice JSON (INV-01 v1.1), checks GSTINs, HSN and units, computes the IRN hash, and asks the node to put the sale on the ledger bound to that invoice. Writes an acknowledgement or a reason file. |
| `planner/plan.py` | Coil purchase planner run inside a processor's node: a mixed-integer model (HiGHS) that picks which mills' coil to buy for an EU order, using only offers whose carbon was proven with a claim proof checked at the registry, against a cheaper coil that has no ledger and would put the whole export on the EU default value. Written for this build; the Phase 2 CarbonShift optimiser code was not available to reuse. |
| `eu-checker/server.mjs` (7200) | The EU importer's check of a declaration file: verifies the proof, checks the readable figures match it, the shipping bill hash, and that the registry recorded that declaration once. Shows the CBAM cost at the proven value against India's default. |
| `demo/` | `firms.json` (three firms: AM/NS Hazira and JSW Vijayanagar mills, Uttam Galva coater; GSTINs synthetic, prices are demo assumptions), `up.sh`, `down.sh`, `kill.sh` (crash a part on purpose), `seed.mjs`, `make-invoice.mjs` (stand-in for a firm's ERP export). |

```
pip install highspy
bash demo/up.sh --fresh          # new ledger: keys, enrolment, registry, 3 nodes, 3 bridges, EU checker; mills draw lots
node demo/make-invoice.mjs mill coater 1000     # ERP drops an e-invoice; the bridge puts the sale on the ledger
curl -X POST localhost:7103/api/plan -H 'content-type: application/json' -d '{"tonnesOut":1000,"year":2026}'
bash demo/kill.sh registry       # crash the registry; nodes keep proving and queue
bash demo/up.sh                  # bring back whatever is down
node tests/system_test.mjs       # whole flow, cheats and crashes; writes results/system_test.json
bash demo/down.sh
```

Node endpoints: `GET /api/status`; `POST /api/issue`, `/api/process`, `/api/sell`, `/api/declare`, `/api/quote`, `/api/plan`, `/api/order`, `/api/erp/invoice`; cheats for the demo: `/api/cheat/edit-book`, `/api/cheat/declare-low`, `/api/cheat/declare-again`, `/api/cheat/oversell`. EU checker: `POST /api/check` with a declaration file from `var/firms/<firm>/declarations/`.

System test, 17 Dec 2026 (`results/system_test.json`): 29 of 29 checks pass. Planner picks 1,000 t Hazira + 50 t JSW (solve 12.6 ms), proven GI coil 2.57 t CO2/t; CBAM about EUR 65/t against EUR 245/t at India's default (2026), about Rs 181 lakh saved on 1,000 t. E-invoice file to buyer's book about 1.5 s. Declaration proof about 0.8 s, EU check about 0.16 s. Registry killed: the coater still proves and queues, the log replays in under 1 s and the queue drains; a node killed right after the registry accepted its proof reconciles on restart without a double count. All four cheats are refused.

Not done yet:
- Web screens for the registry, firm nodes and EU checker (`registry/public`, `node/public`, `eu-checker/public`). Today the programs are driven by curl, the test, and the logs in `var/logs`.
- The registry and nodes trust localhost: no TLS or request authentication between programs yet.
- The IRN is computed as the IRP describes it; a live setup would take the IRN the IRP returns.

## Layout

```
circuits/   Circom proof rules
lib/        registry, wallet, CBAM model, shared crypto
app/        web demo (server + browser prover)
scripts/    tests, benchmarks, setup
analysis/   plant-level CBAM numbers
data/       CCTS gazette plants (G.S.R. 517(E)), green steel certificates
results/    measured outputs
registry/ node/ bridge/ planner/ eu-checker/   the chain as separate programs
demo/       firm config and scripts to start, seed, crash and stop the chain
tests/      system test across all programs
research/   earlier analysis: StarLedger (green-steel ratings) and VeriSource (CBAM cost model)
```

## Limits

- A proof shows that every figure traces back to a verified plant figure. It does not show the verified figure is true, and it is not an EU-accredited CBAM verification.
- EU CBAM default values and benchmarks were read from secondary sources (EUR-Lex was unreachable from the build environment). Check them against Implementing Regulations (EU) 2025/2620 and 2025/2621 before citing.
- Direct share of the CCTS intensity (0.90) is an assumption, swept 0.80 to 1.00.

Team: Rayyan Shaikh, Mohith S D Gowda, Prajwal M, Tentan M S, Sanjana. Guide: Dr. K. N. Subramanya, Principal, RVCE.
