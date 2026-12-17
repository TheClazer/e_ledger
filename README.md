# E-Ledger

**Proven product carbon, from an Indian steel mill to the EU border, without any firm showing its books.**

Every firm in the chain proves its own step with a zero-knowledge proof on its own machine. A public registry checks the proofs and keeps only hashes. At export, the EU importer checks one file and sees a carbon figure it can trust.

<a href="demo/E-Ledger_demo.mp4"><img src="deck/media/video_poster.png" alt="Watch the 84-second demo" width="100%"></a>

<p align="center">
  <a href="demo/E-Ledger_demo.mp4">Demo video</a> ·
  <a href="deck/E-Ledger_PhaseIII.pdf">Slides</a> ·
  <a href="docs/E-Ledger_Final_Report.pdf">Report</a> ·
  <a href="docs/paper/E-Ledger_paper_draft.pdf">Paper</a> ·
  <a href="docs/poster/E-Ledger_Poster.pdf">Poster</a>
</p>

## Why

From 2026 the EU charges a carbon price on imported steel (CBAM). If an exporter cannot prove its figure, the EU applies a high default value. Proving it today means opening up supplier data that firms will not share. E-Ledger lets the figure travel with the goods while the data stays with each firm.

## How it works

```mermaid
flowchart LR
    M["Steel mill<br/>proves its plant figure"] -->|"coil + proof<br/>on the GST e-invoice"| C["Coater<br/>proves processing"]
    C -->|"declaration file"| E["EU checker<br/>one green tick"]
    M -. "hash only" .-> R[("Public registry")]
    C -. "hash only" .-> R
    E -. "spent once?" .-> R
```

- **Proof rules** in Circom (Groth16, BN254): issue, process, sell, green claim, year close, export declaration.
- **Registry** checks each proof and stores only hashes and spent tags, so a lot can never be sold or declared twice.
- **Firm nodes** hold their own keys and books, and keep working while the registry is down.
- **Coil planner** (HiGHS) picks the cheapest proven coil for an EU order.

## Results

| | |
|---|---|
| CBAM on 1,000 t of coated coil | **EUR 65/t** proven vs EUR 245/t at India's default |
| Saving for the coater | about **Rs 181 lakh** per 1,000 t |
| Plants where a proven figure wins | **232 of 239** CCTS iron-making units |
| Proof size / EU check time | **256 bytes** / about 0.16 s |
| System test (all programs, cheats, crashes) | **29 of 29** pass |

## The screens

| Coater | Registry | EU checker |
|---|---|---|
| <img src="deck/media/coater_plan.png" width="280"> | <img src="deck/media/registry.png" width="280"> | <img src="deck/media/eu.png" width="280"> |

Each screen has a **How this screen works** button that walks through it.

## Run it

Needs Node 18+ and Python with `highspy`.

```bash
npm install && pip install highspy
bash demo/up.sh --fresh     # registry, 3 firm nodes, bridges, EU checker
```

Then open the coater at `localhost:7103` and the EU checker at `localhost:7200`. The full run sheet is in [demo/DEMO.md](demo/DEMO.md).

```bash
node tests/system_test.mjs  # whole flow, cheats and crashes
bash demo/down.sh
```

## Repo map

| Folder | What's in it |
|---|---|
| `circuits/` | The six proof rules |
| `registry/` `node/` `bridge/` `planner/` `eu-checker/` | The chain, one program each ([details](docs/SYSTEM.md)) |
| `ui/` | React source for the three screens |
| `analysis/` `data/` `results/` | CBAM model, CCTS gazette data, measured outputs |
| `docs/` `deck/` | Report, paper, poster, slides |

## Limits

A proof shows each figure traces back to a verified plant figure. It does not show that figure is true, and it is not an EU-accredited verification. The demo keys come from a single-party setup, and the programs trust each other on localhost.

---

Rayyan Shaikh · Mohith S D Gowda · Prajwal M · Tentan M S · Sanjana
Guide: Dr. K. N. Subramanya, RV College of Engineering · [HANDOFF.md](HANDOFF.md) for maintainers
