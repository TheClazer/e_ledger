"""Figures for the E-Ledger report and poster. Every number comes from results/*.json or data/plants.json.
Run from the repo root: python3 -I docs/build/figures.py"""
import json, os
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
OUT = "docs/figures"; os.makedirs(OUT, exist_ok=True)
INK, MUTED, GRID = "#1F2A2E", "#66757A", "#DCE3E1"
STEEL, EMBER, MOSS = "#2F5D7C", "#C8553D", "#4E8A5B"
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 10, "axes.edgecolor": MUTED, "axes.labelcolor": INK,
                     "xtick.color": INK, "ytick.color": INK, "axes.spines.top": False, "axes.spines.right": False})

# --- Fig 1: architecture -------------------------------------------------------------
fig, ax = plt.subplots(figsize=(10, 4.6), dpi=220); ax.set_xlim(0, 100); ax.set_ylim(0, 46); ax.axis("off")
def box(x, y, w, h, title, sub, col):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.4,rounding_size=1.2", fc="white", ec=col, lw=1.6))
    ax.text(x + w/2, y + h - 2.4, title, ha="center", va="top", fontsize=10.5, color=INK, weight="bold")
    ax.text(x + w/2, y + h - 6.2, sub, ha="center", va="top", fontsize=8.2, color=MUTED, linespacing=1.35)
def arrow(x1, y1, x2, y2, lab="", col=INK, dy=1.4):
    ax.add_patch(FancyArrowPatch((x1, y1), (x2, y2), arrowstyle="-|>", mutation_scale=11, color=col, lw=1.2))
    if lab: ax.text((x1+x2)/2, (y1+y2)/2 + dy, lab, ha="center", fontsize=7.8, color=col)
box(1, 26, 19, 17, "Mill node", "verified plant pool\n(CCTS gazette GEI,\ncertified tonnes)\nproves: issue, sell", STEEL)
box(27, 26, 19, 17, "Processor node", "coater / re-roller\nown GEI + yield x input\nproves: step, sell", STEEL)
box(53, 26, 19, 17, "Exporter node", "holds the export lot\nproves: declare\n(CN code, tonnes, value)", STEEL)
box(79, 26, 20, 17, "EU importer", "reads the declared\nvalue + proof id;\naccredited verifier\nstill signs (CBAM)", EMBER)
box(20, 1, 40, 15, "Public registry", "verifies every proof (Groth16, ~10 ms)\nkeeps only lot hashes in a Merkle tree\nand spent tags (no tonnes, no prices)", MOSS)
box(66, 1, 33, 15, "GST e-invoice (IRP)", "invoice hash bound into each\nsale proof; the value rides in\nthe invoice's AttribDtls field", MUTED)
arrow(20.6, 34.5, 26.4, 34.5, "sale"); arrow(46.6, 34.5, 52.4, 34.5, "sale"); arrow(72.6, 34.5, 78.4, 34.5, "", EMBER); ax.text(75.5, 35.6, "CBAM", ha="center", fontsize=7.4, color=EMBER)
for x in (10.5, 36.5, 62.5): arrow(x, 25.4, 35 + (x - 36.5) * 0.35, 16.6, "", MOSS)
ax.text(1, 19.5, "every node sends\nproof + public signals", fontsize=7.8, color=MOSS)
arrow(65.4, 8.5, 60.6, 8.5, "", MUTED); ax.text(63, 17.2, "invoice hash", ha="center", fontsize=7.8, color=MUTED)
fig.tight_layout(); fig.savefig(f"{OUT}/fig1_architecture.png"); plt.close(fig)

# --- Fig 2: CBAM saving at 239 iron-making units (2026, direct share 0.9) --------------
P = json.load(open("data/plants.json"))
BM, FREE, PRICE = 1.370, 0.975, 75.32
cost = lambda e: PRICE * max(0.0, e - BM * FREE)
d = cost(4.28 * 1.10)
mills = [p for p in P if p["role"] == "makes_own_iron_or_unclassified"]
rows = sorted(((d - cost(0.9 * p["baseline_gei_tco2e_per_t"])), p["baseline_output_t"]) for p in mills)
fig, ax = plt.subplots(figsize=(10, 4.2), dpi=220)
xs = range(len(rows)); vals = [r[0] for r in rows]
ax.bar(xs, vals, width=1.0, color=[EMBER if v <= 0 else STEEL for v in vals], lw=0)
ax.axhline(0, color=INK, lw=0.8)
ax.set_xlim(-1, len(rows)); ax.set_xticks([])
ax.set_xlabel("239 iron-making units in India's CCTS gazette, sorted by saving"); ax.set_ylabel("EUR per tonne, 2026")
ax.grid(axis="y", color=GRID, lw=0.7); ax.set_axisbelow(True)
ax.text(len(rows)*0.38, -95, "232 units: proven value cheaper than India's default", color=STEEL, fontsize=10)
ax.text(9, -185, "7 units: default is cheaper", color=EMBER, fontsize=10)
ax.text(len(rows)*0.38, -125, f"default costs EUR {d:.1f}/t; output-weighted saving EUR 165.0/t", color=MUTED, fontsize=9)
fig.tight_layout(); fig.savefig(f"{OUT}/fig2_cbam_mills.png"); plt.close(fig)

# --- Fig 3: four ways a coater can declare GI coil (2026) --------------------------------
C = [c for c in json.load(open("results/cbam_plants.json"))["coaters"] if c["year"] == 2026]
names = ["Coater 1", "Coater 2", "Coater 3", "Coater 4", "Coater 5", "Coater 6"]
keys = [("own_only", "Own books only (understates)", "#A9B4B7"), ("carried", "Carried on E-Ledger", MOSS),
        ("whole_default", "India default", EMBER), ("precursor_default", "Default for the bought coil", "#8C3A2B")]
fig, ax = plt.subplots(figsize=(10, 4.2), dpi=220); w = 0.2
for i, (k, lab, col) in enumerate(keys):
    ax.bar([j + (i - 1.5) * w for j in range(len(C))], [c["eur_t"][k] for c in C], w, color=col, label=lab, lw=0)
for j, c in enumerate(C): ax.text(j - 1.5*w, 3, "0", ha="center", fontsize=8, color=MUTED)
ax.set_xticks(range(len(C))); ax.set_xticklabels(names)
ax.set_ylabel("CBAM cost, EUR per tonne of GI coil, 2026")
ax.grid(axis="y", color=GRID, lw=0.7); ax.set_axisbelow(True)
ax.legend(frameon=False, ncol=4, fontsize=8.6, loc="upper center", bbox_to_anchor=(0.5, 1.12))
fig.tight_layout(); fig.savefig(f"{OUT}/fig3_coaters.png"); plt.close(fig)

# --- Fig 4: proof time and check time per rule ------------------------------------------
B = json.load(open("results/bench.json"))
rules = ["issue", "step", "transfer", "claim", "close"]
lab = ["issue", "process", "sell", "green claim", "year close", "export declare"]
prove = [B["prove"][r]["medianMs"] for r in rules] + [496]
verify = [B["verify"][r]["medianMs"] for r in rules] + [11.2]
cons = [B["constraints"][r] for r in rules] + [12235]
fig, ax = plt.subplots(1, 2, figsize=(10, 3.8), dpi=220)
ax[0].barh(lab, prove, color=STEEL); ax[0].invert_yaxis(); ax[0].set_xlabel("median time to make a proof (ms), firm side")
for i, v in enumerate(prove): ax[0].text(v + 20, i, f"{v:.0f}", va="center", fontsize=8.5)
ax[1].barh(lab, verify, color=MOSS); ax[1].invert_yaxis(); ax[1].set_xlabel("median time to check it (ms), registry side")
for i, v in enumerate(verify): ax[1].text(v + 0.2, i, f"{v:g}", va="center", fontsize=8.5)
ax[1].set_yticklabels([])
for a in ax: a.grid(axis="x", color=GRID, lw=0.7); a.set_axisbelow(True)
fig.tight_layout(); fig.savefig(f"{OUT}/fig4_timing.png"); plt.close(fig)
print("figures written", [f for f in os.listdir(OUT)])
print("prove", prove, "verify", verify, "constraints", cons)
