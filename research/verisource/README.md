# VeriSource

A planner for steel exporters facing the EU Carbon Border Adjustment Mechanism (CBAM). For each Indian
supplier plant it decides whether to pay for an emissions audit (verify) or declare the EU default value,
which plants to audit first when audit slots are limited, and how many tonnes to buy from each plant.

Everything is tested on real data: plant intensities for 255 Indian steel plants from the CCTS gazette
(G.S.R. 517(E), June 2026) and the final EU CBAM parameters (Regulations (EU) 2025/2620 and 2025/2621).

## Run it on Windows

1. Install Python 3.10 or newer from python.org (tick "Add Python to PATH").
2. Open a terminal in this folder and run:
   ```
   python -m pip install -r requirements.txt
   ```
3. Start the demo:
   ```
   python server.py
   ```
   Your browser opens http://127.0.0.1:8000 (open it yourself if it doesn't). Set the year and supplier pool on the left, then press **Run planner**.
   Views: Plan (audit order and sourcing), Plant map (all 226 plants), India's share (how much of the CBAM bill India's CCTS can keep under Reg. (EU) 2026/2498), Evidence, Sources.
4. Command line version:
   ```
   python plan_cli.py --year 2026 --K 5 --n 30 --seed 7
   ```
5. Reproduce every number in the paper (about 10 to 20 minutes on a laptop):
   ```
   python run_experiments.py          (add --quick for a 2-minute check)
   ```
   Results go to `results/`, figures to `figures/`.

## Folders

| Path | What it holds |
|---|---|
| `data/raw/ccts_steel_plants.csv` | 255 plants: registration, state, output, intensity, 2026-27 target, our plant-type label |
| `data/raw/SOURCE.md` | Where the data came from and how it was checked |
| `verisource/cbam.py` | CBAM cost model, every parameter with its legal source |
| `verisource/belief.py` | Bayesian model that predicts a plant's intensity from public facts and learns from each audit |
| `verisource/planner.py` | Sourcing optimiser and the 7 audit policies |
| `run_experiments.py` | All experiments in the paper |
| `run_article9.py` | India's share analysis: CCTS price deducted from CBAM (results/article9_*.csv, figures/fig_article9.png) |
| `server.py`, `web/` | Web app: FastAPI backend running the real planner, custom HTML/JS frontend |

## How the evaluation avoids made-up data

The planner never sees a plant's real intensity until it "audits" that plant. Its beliefs come only from
public facts (state, size, plant type), fitted on plants outside the candidate pool. Each policy's
choices are then scored against the real gazette intensities. No intensity is generated.

## Known limits

- CCTS intensity includes grid electricity emissions, while CBAM steel counts direct emissions only.
  We scale by a direct share (0.9 by default) and test 0.8 and 1.0.
- Which benchmark applies to default-value declarations is set by EU rules we could only read in
  secondary sources; both options are tested.
- Audit fee (EUR 15,000) and export capacity (5% of plant output, at most 30,000 t) are assumptions,
  swept in the experiments.
