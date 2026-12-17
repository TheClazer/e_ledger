# E-Ledger handoff

State on 17 Dec 2026 (Sustain X day 1). Read this first when picking the project up in Claude Code.

## 1. What the project is

E-Ledger carries the carbon of each steel lot from the mill to the EU border on the GST e-invoice. Every step (draw from a certified plant pool, process, sell, declare for export) is proven with a zero-knowledge proof (Groth16, Circom), so the next firm and the EU importer can trust the carbon figure without seeing the supplier's name, price or volumes. A public registry only checks proofs and stores hashes and spent tags.

Chain in the demo: AM/NS Hazira and JSW Vijayanagar (mills, HR coil) sell to Uttam Galva Khopoli (coater, GI coil), who exports to an EU importer under CBAM. Plants and their intensities are real CCTS gazette rows (G.S.R. 517(E)). GSTINs are synthetic but pass the GSTIN check. Prices are demo assumptions.

## 2. What exists and works

| Part | Folder | State |
|---|---|---|
| 6 proof rules: issue, step (process), transfer (sell), claim, close (year end), declare (CBAM export) | `circuits/`, keys in `build/` | Built, tested |
| Registry library, wallet library, CBAM cost model | `lib/registry.mjs`, `lib/wallet.mjs`, `lib/cbam.mjs`, `lib/core.mjs` | Built |
| Registry server (port 7000) | `registry/server.mjs` | Built, tested |
| Firm node, one process per firm (7101 mill, 7102 mill2, 7103 coater) | `node/server.mjs` | Built, tested |
| E-invoice bridge, one per firm | `bridge/bridge.mjs` | Built, tested |
| Coil purchase planner (HiGHS MILP) | `planner/plan.py` | Built, tested |
| EU importer checker (port 7200) | `eu-checker/server.mjs` | Built, tested |
| Start, seed, crash and stop scripts, ERP invoice stand-in | `demo/` | Built |
| System test across all programs | `tests/system_test.mjs` -> `results/system_test.json` | 29 of 29 pass |
| Older single-page demo (one server, browser prover) | `app/`, `run.sh` | Works, superseded by the separate programs for the demo |
| Report, paper, poster | `docs/` | Written; updated with the system test numbers (commit 3de358e) |
| Web screens for registry, firm nodes, EU checker (React, built with esbuild; source in `ui/src`) | `registry/public`, `node/public`, `eu-checker/public` | Built, checked in the browser; demo clicks in `demo/DEMO.md` |

## 3. Run it

Needs Node 18+ (tested on 22), Python 3 with `highspy`, bash, curl. On Windows use Git Bash or WSL for the `.sh` scripts.

```
npm install
pip install highspy
bash demo/up.sh --fresh      # wipes var/, makes firm keys, enrols public keys, starts 8 processes, mills draw 1,000 t and 2,000 t
node tests/system_test.mjs   # full flow, cheats, crashes; about 2 minutes; writes results/system_test.json
bash demo/down.sh            # stops everything started by up.sh
```

`bash demo/up.sh` (no flag) restarts only what is down. `bash demo/kill.sh <part>` kills one part with SIGKILL: `registry`, `node-mill`, `node-mill2`, `node-coater`, `bridge-mill`, `bridge-mill2`, `bridge-coater`, `eu-checker`. Logs: `var/logs/<part>.log`.

First thing to do on your machine: run `node tests/system_test.mjs` once. The wait loop in `demo/up.sh` was changed after the last test run (it now waits on `/api/status` and `/api/config` instead of `/`), and that version has only been syntax-checked.

## 4. How the programs fit

```
ERP export folder --(GST e-invoice JSON)--> bridge --HTTP--> firm node --proof--> registry
                                                              |                   ^
                                       lot details + invoice  v                   | checks the
                                                          buyer's node            | declaration
coater node --(declaration file)--> EU importer --> eu-checker -------------------+
```

- Each firm node makes its own key (`var/firms/<firm>/key.json`, never leaves that folder). `up.sh --fresh` collects only public keys into `var/enrolment.json`, and the registry binds each plant to its public key.
- Proofs are built in the node, using a local mirror of the registry tree (`mirror.json`), so a node can prove while the registry is down. Finished proofs wait in `outbox.json` and are sent in order.
- The registry decides submissions one at a time, appends each decision to `var/registry/log.jsonl` with fsync before answering, and replays the log on restart (`--audit` re-verifies every proof during replay).
- After a sale is accepted, the seller sends the lot opening (tonnes, intensity, salt) plus the invoice to the buyer's node (`deliveries.json`). The buyer checks the GSTIN, the invoice hash, and that the registry entry that created the lot is a sale bound to that invoice. If the buyer is down, the delivery waits.
- If a node crashes after the registry accepted its proof but before saving, it gets "Already spent" on resubmit, looks up its own entry by spent tag, and applies it once (`applied` list in `wallet.json`).

### Data folders (all under `var/`, ignored by git)

```
var/enrolment.json                 ref -> public key
var/registry/genesis.json, log.jsonl
var/firms/<firm>/key.json          secret key (chmod 600)
var/firms/<firm>/wallet.json       the firm's private book of lots
var/firms/<firm>/outbox.json       proofs waiting for or decided by the registry
var/firms/<firm>/deliveries.json   lot details waiting for the buyer
var/firms/<firm>/mirror.json       copy of the registry's lot tree
var/firms/<firm>/erp/outbox|processed|failed   bridge folders (+ .ack.json / .reason.json)
var/firms/<firm>/declarations/<shipping bill>.json   files for the EU importer
var/firms/<firm>/last_plan.json, events.jsonl, peers/
```

## 5. APIs (what the screens will call)

All JSON. BigInts travel as strings prefixed `n:` (see `enc`/`dec` in `lib/sys.mjs`); `/api/status` already converts to plain numbers.

**Firm node (7101, 7102, 7103)**

| Method and path | Body | Does |
|---|---|---|
| GET `/api/status` | | Firm, plant, pool, registry online flag, lots, outbox (last 30), deliveries, declarations, last plan, events (last 60), suppliers, buyers. Poll every second. |
| POST `/api/issue` | `{tonnes, I?}` | Mill draws a lot from its pool (default I = plant's registered intensity) |
| POST `/api/process` | `{ins:[{at,use}], outT, product}` | Processor turns up to 2 input lots into one output lot (product 2 = GI) |
| POST `/api/sell` | `{invoice, lotAt?}` | Sale bound to an e-invoice (the bridge calls this) |
| POST `/api/erp/invoice` | `{buyer, tonnes, product?, poNo?}` | Firm's ERP raises an invoice into `erp/outbox` |
| POST `/api/po` | `{buyer, tonnes, poNo}` | Purchase order from a buyer node; raises the invoice |
| POST `/api/quote` | `{product, tonnes}` | Offer with a claim proof (below intensity X, at least T tonnes) |
| POST `/api/plan` | `{tonnesOut, year, maxI?}` | Processor collects quotes, checks claims at the registry, runs the planner |
| POST `/api/order` | `{planId}` | Sends POs for the plan's lines |
| POST `/api/declare` | `{lotAt, shippingBill, year, declaredI?}` | CBAM export declaration; writes `declarations/<sb>.json` once accepted |
| POST `/api/close` | | Year close for a pool |
| GET `/api/declarations/<file>` | | Download a declaration file |
| POST `/api/cheat/edit-book` | `{lotAt, value?}` | Edits own lot to `value` (1.5) and declares: refused, "The declarant does not hold this lot as stated" |
| POST `/api/cheat/declare-low` | `{lotAt, value?}` | Declares below the lot's carbon: refused, "Declared intensity is below the carbon the lot carries" |
| POST `/api/cheat/declare-again` | `{lotAt}` | Re-declares a spent lot on a new shipping bill: registry says "Already spent" |
| POST `/api/cheat/oversell` | `{lotAt}` | Sells more than the lot holds: refused, "Sells more tonnes than the lot holds" |

Errors: 422 = the rules refuse it (no proof can exist, `rule` names the broken rule), 409 = try again (for example no lot free yet), 400 = other.

**Registry (7000)**: GET `/api/state`, `/api/log?since=n`, `/api/events` (server-sent events: `entry`, `claim`), `/api/plants`, `/api/plant/<ref>`, `/api/leaves?from=`, `/api/path/(lots|plants)/<i>`, `/api/leaf/<i>`, `/api/root/<root>`, `/api/nullifier/<n>`, `/api/close/<id>`; POST `/api/submit`, `/api/claim`.

**EU checker (7200)**: GET `/api/config`; POST `/api/check` with a declaration file. Returns `ok`, `checks[]` (proof valid, figures match the proof, bound to the shipping bill, recorded once at the registry), `cost` (default vs proven EUR/t and totals), `sees` (the only fields the importer sees).

## 6. Measured numbers (results/system_test.json, 17 Dec, one cloud container)

| What | Number |
|---|---|
| System checks | 29 of 29 pass |
| Planner choice | 1,000 t Hazira + 50 t JSW (proven), not the cheaper unproven trader coil |
| Planner solve (HiGHS) | 12.6 ms; quotes collected and checked in 1.2 s; claim check 8 to 11 ms |
| Proven GI intensity | 2.57 t CO2/t |
| CBAM 2026 on 1,000 t GI | EUR 65.4/t proven vs EUR 245.1/t India default; about Rs 181 lakh saved |
| Planner vs buying the cheapest coil | Rs 157.6 lakh lower total (Rs 15,760/t) |
| Order to coil in the buyer's book | 1.5 s |
| E-invoice file dropped to buyer's book | 1.5 s (bridge to ledger 1.1 s) |
| Proof times | process 2.6 s, declare 0.8 s, sale about 1.0 s |
| Registry verify | mean 39.5 ms; EU check 0.16 s |
| Registry killed | coater still proves (0.67 s) and queues; restart replays 11 entries in 677 ms; queue drains |
| Buyer node down | lot details wait at the seller, delivered on restart |
| Node killed right after acceptance | reconciles on restart in 258 ms, no double count |
| Bad GSTIN in an e-invoice | refused by the bridge, nothing sent |
| Edited EU file (1.5) | red cross |
| Registry log | holds no names, GSTINs, prices or tonnes |

## 7. The 5-minute demo (4 windows: Registry, Mill, Coater, EU importer)

1. **Drop an e-invoice.** `node demo/make-invoice.mjs mill coater 1000` (the mill's ERP export). The mill's bridge picks it up, the mill node proves the sale, the registry log shows one new hash line, the coater shows a new 1,000 t HR coil lot. Needs a 1,000 t lot free at the mill: after `up.sh --fresh` Hazira has exactly 1,000 t, so either do this step or the planner order in step 3, not both, or have the mill draw more first (`POST /api/issue {"tonnes":1000}` on 7101).
2. **Galvanise.** Coater: `POST /api/process` turns the HR lots into GI at about 2.57 t CO2/t.
3. **Plan.** Coater: `POST /api/plan {"tonnesOut":1000,"year":2026}`. Shows proven offers vs the cheaper trader coil with no ledger, the pick, and the EU bill. `POST /api/order` sends the POs; the invoices flow through the bridges by themselves.
4. **Declare for export.** Coater: `POST /api/declare {"lotAt":<GI lot>,"shippingBill":"4821937","year":2026}`. Load `var/firms/coater/declarations/4821937.json` in the EU checker: green tick, EUR 65/t vs EUR 245/t, and the importer sees no mill, price or volumes.
5. **Cheat.** `edit-book` to 1.5: refused. `declare-again` on the same lot: "Already spent". Edit the file to 1.5 and check it at the EU: red cross.
6. **Crash.** `bash demo/kill.sh registry`. Coater keeps working: its proofs show as queued. `bash demo/up.sh`: registry replays and the queue goes through.

## 8. Next steps, in order

1. **Run the system test on your machine** (section 3). Fix anything Windows-specific in the `.sh` scripts if you are not on WSL.
2. ~~Write the three screens.~~ Done: React screens in `ui/src` (four colours: ink, paper, green, rust; detail in tabs and hover), built by `npm run ui` into each `public/` folder. The system test passes on Windows too (`results/system_test.windows.json`).
   - **Registry** (`registry/public/index.html`): live log from `/api/events` (entry number, kind, accepted or refused, reason, short hash, verify ms), counters from `/api/state`, an "online since" line. Shows that it holds only hashes.
   - **Firm node** (`node/public/index.html`): header with firm name, GSTIN and a registry online/offline pill; lots table; outbox with queued/accepted/refused; deliveries; activity feed from `events`. Buttons by role: mill (draw, raise invoice), coater (plan and order with the planner result, galvanise, declare), and a cheats panel. Poll `/api/status` every second.
   - **EU checker** (`eu-checker/public/index.html`): drop or pick a declaration file, big tick or cross, the 4 checks, cost default vs proven, and a "what you can see" box.
3. **Rehearse the demo** with the 4 windows and time it, following `demo/DEMO.md`.
4. **Optional hardening if time allows:** request authentication between programs (each node signs its HTTP calls with its key), TLS, a `--audit` replay run shown in the demo, a fourth firm (TMT re-roller) to show the chain is not fixed to three.

## 9. Known limits (say these if a judge asks)

- A proof shows every figure traces back to a verified plant figure under the rules. It does not show the plant's verified figure itself is true, and it is not an EU-accredited CBAM verification.
- Proving keys come from a local single-party setup: fine for a demo, not for production (needs a multi-party ceremony).
- The IRN is computed as the IRP describes it (SHA-256 of seller GSTIN, financial year, document type and number). A live system would take the IRN the IRP returns.
- Programs trust each other on localhost: no TLS or request signing yet.
- EU default values and benchmarks were read from secondary sources; check against Implementing Regulations (EU) 2025/2620 and 2025/2621 before citing. The direct share of CCTS intensity (0.90) is an assumption.
- The planner was written for this build. The Phase 2 CarbonShift optimiser code was not available to reuse.

## 10. Rules for this repo

- No Claude co-author, "Generated with" lines or Claude mentions in commits or PRs. Commit as `TheClazer <TheClazer@users.noreply.github.com>`.
- Never Streamlit.
- Keep `var/` ignored (it holds keys). No personal paths, keys or phone numbers in the repo.
- Six certified unit names in `research/` are redacted to Unit M/R/S/B/P/K. Keep them that way.
- Units in code: intensity x 1e4 (`SCALE_I`), tonnes in kg (x 1000).

## 11. Bugs already fixed (so they are not reintroduced)

- The registry used to decide two submissions in parallel: both got the same entry number and the buyer refused a lot. Now submissions are queued and decided one at a time (`decide()` in `registry/server.mjs`).
- A BigInt in the declaration file crashed the write after the registry had already accepted. Fixed, and `apply()` in the node is now idempotent so a crash at that point cannot apply a job twice.
