# E-Ledger: proven product carbon from an Indian mill to the EU border

E-Ledger lets every firm in a steel supply chain pass on the carbon in each lot it sells, on the GST e-invoice, without showing its books to anyone. A public registry checks every step with a zero-knowledge proof (a short cryptographic proof that a hidden number follows the rules). At export, the exporter proves the lot's carbon figure for the EU Carbon Border Adjustment Mechanism (CBAM) declaration.

## What runs today

| Part | Where | Status |
|---|---|---|
| 6 proof rules: issue from a certified pool, process, sell, green claim, year close, CBAM export declaration | `circuits/` (Circom 2, Groth16 on BN254) | Built, tested |
| Public registry: checks proofs, keeps lot hashes and spent tags | `lib/registry.mjs`, `app/server.mjs` | Built |
| Firm wallets that prove locally | `lib/wallet.mjs`, browser worker in `app/` | Built |
| CBAM cost of a lot at proven value vs India's default | `lib/cbam.mjs` | Built |
| Plant-level CBAM numbers on 255 CCTS gazette units | `analysis/cbam_plants.py` -> `results/cbam_plants.json` | Built |
| Separate node per firm, e-invoice bridge, sourcing planner, EU checker | planned | Not built yet |

## Run

```
npm install
bash test.sh          # full check, about 1 minute
bash run.sh           # demo at http://localhost:8080
node scripts/test_declare.mjs
python3 -I analysis/cbam_plants.py
```

The proving keys in `build/` come from a local, single-party setup. That is fine for a demo, not for production. `bash scripts/setup_circuits.sh` regenerates them (needs the powers-of-tau file, not committed).

## Layout

```
circuits/   Circom proof rules
lib/        registry, wallet, CBAM model, shared crypto
app/        web demo (server + browser prover)
scripts/    tests, benchmarks, setup
analysis/   plant-level CBAM numbers
data/       CCTS gazette plants (G.S.R. 517(E)), green steel certificates
results/    measured outputs
research/   earlier analysis: StarLedger (green-steel ratings) and VeriSource (CBAM cost model)
```

## Limits

- A proof shows that every figure traces back to a verified plant figure. It does not show the verified figure is true, and it is not an EU-accredited CBAM verification.
- EU CBAM default values and benchmarks were read from secondary sources (EUR-Lex was unreachable from the build environment). Check them against Implementing Regulations (EU) 2025/2620 and 2025/2621 before citing.
- Direct share of the CCTS intensity (0.90) is an assumption, swept 0.80 to 1.00.

Team: Rayyan Shaikh, Mohith S D Gowda, Prajwal M, Tentan M S, Sanjana. Guide: Dr. K. N. Subramanya, Principal, RVCE.
