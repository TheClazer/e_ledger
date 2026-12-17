# E-Ledger: the programs in detail

Back to the [README](../README.md).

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
- The registry and nodes trust localhost: no TLS or request authentication between programs yet.
- The IRN is computed as the IRP describes it; a live setup would take the IRN the IRP returns.
