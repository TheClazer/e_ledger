"""Paper figures for StarLedger. Static PNGs, light mode, palette validated
with the dataviz validator (categorical slots 1-3 all-pairs; blue ordinal ramp).
Run: python3 make_figures.py  (writes figures/*.png)"""
import csv, json, os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "figures")
os.makedirs(OUT, exist_ok=True)

BLUE, ORANGE, AQUA = "#257de0", "#f47230", "#00b894"
INK, INK2, GRID, AXIS = "#191919", "#666666", "#e7e7e7", "#c2c2c2"
RAMP = {"5": "#1757ac", "4": "#338ced", "3": "#84b9f3"}

plt.rcParams.update({
    "font.family": "DejaVu Sans", "font.size": 10, "axes.edgecolor": AXIS,
    "axes.labelcolor": INK2, "xtick.color": INK2, "ytick.color": INK2,
    "axes.spines.top": False, "axes.spines.right": False, "figure.dpi": 200,
})


def bands(ax, xmax):
    """Green Steel Taxonomy bands as quiet background spans."""
    for lo, hi, lab in [(0, 1.6, "5-star"), (1.6, 2.0, "4-star"), (2.0, 2.2, "3-star"), (2.2, xmax, "not green")]:
        ax.axvspan(lo, hi, color="#f4f4f4" if lab in ("5-star", "3-star") else "#ffffff", zorder=0)
        ax.text((lo + hi) / 2, 1.0, lab, transform=ax.get_xaxis_transform(), ha="center", va="bottom", color=INK2, fontsize=8)
    for x in (1.6, 2.0, 2.2):
        ax.axvline(x, color=AXIS, lw=0.8, zorder=1)


# ---- Figure 1: flat processors, gazette number vs carried product number
rows = [r for r in csv.DictReader(open(os.path.join(HERE, "results/flat_processors.csv"))) if r["year"] == "baseline"]
rows.sort(key=lambda r: float(r["with_group_supplier"]))
fig, ax = plt.subplots(figsize=(7.2, 3.6))
bands(ax, 3.3)
series = [("own_gei", "Gazette (own plant only)", BLUE, "o"),
          ("with_certified_lot_1_97", "Coil from a 4-star certificate (1.97)", AQUA, "s"),
          ("with_group_supplier", "Coil from its own group's mill", ORANGE, "D")]
for i, r in enumerate(rows):
    xs = [float(r[k]) for k, *_ in series]
    ax.plot([min(xs), max(xs)], [i, i], color=AXIS, lw=1.5, zorder=2)
    for (k, lab, c, m), x in zip(series, xs):
        ax.scatter(x, i, s=46, color=c, marker=m, edgecolor="white", linewidth=1.5, zorder=3, label=lab if i == 0 else None)
ax.set_yticks(range(len(rows)))
ax.set_yticklabels([r["unit"].replace(" (", "\n(") for r in rows], fontsize=8, color=INK)
ax.set_xlim(0, 3.3)
ax.set_xlabel("t CO2e per tonne of finished steel")
ax.legend(loc="lower center", bbox_to_anchor=(0.5, -0.42), ncol=3, frameon=False, fontsize=8, labelcolor=INK)
ax.set_title("Six coaters and cold-rollers report 0.12 to 0.18; with bought coil counted they are 3-star at best",
             loc="left", fontsize=9.5, color=INK, pad=16)
fig.tight_layout()
fig.savefig(os.path.join(OUT, "fig1_flat_processors.png"), bbox_inches="tight", facecolor="white")
plt.close(fig)

# ---- Figure 2: cement grinding units, gazette vs carried
cr = json.load(open(os.path.join(HERE, "results/cement_chains.json")))["rows"]
units = {}
for r in cr:
    u = units.setdefault(r["unit"], {"gazette": r["gazette"]})
    u[r["cement"]] = r["carried"]
order = sorted(units.values(), key=lambda u: u["gazette"])
xs = range(1, len(order) + 1)
fig, ax = plt.subplots(figsize=(7.2, 3.4))
ax.grid(axis="y", color=GRID, lw=0.8)
ax.set_axisbelow(True)
for key, lab, c, m in [("PPC", "Carried, fly ash cement (65% clinker)", ORANGE, "D"),
                       ("PSC", "Carried, slag cement (35% clinker)", AQUA, "s"),
                       ("gazette", "Gazette (grinding only)", BLUE, "o")]:
    ys = [u[key] for u in order]
    ax.scatter(xs, ys, s=22, color=c, marker=m, edgecolor="white", linewidth=1, zorder=3)
    ax.text(len(order) + 1.2, ys[-1], lab, va="center", fontsize=8, color=INK)
ax.set_xlim(0, len(order) + 1)
ax.set_ylim(0, 0.75)
ax.set_xlabel("56 grinding units, sorted by gazette number")
ax.set_ylabel("t CO2e per tonne of cement")
ax.set_xticks([1, 14, 28, 42, 56])
ax.set_title("Grinding units report 0.003 to 0.15; the cement they sell carries 0.28 to 0.69",
             loc="left", fontsize=9.5, color=INK)
fig.tight_layout()
fig.savefig(os.path.join(OUT, "fig2_cement_grinding.png"), bbox_inches="tight", facecolor="white")
plt.close(fig)

# ---- Figure 3: certified tonnes by product family and star
def family(p):
    p = p.lower()
    if p.startswith("tmt"):
        return "TMT bars"
    if any(k in p for k in ("hr coil", "cr coil", "plate", "strip")):
        return "Flat steel"
    return "Other long and forged"

agg = {}
for r in csv.DictReader(open(os.path.join(HERE, "data/gsc/gsc_2026-11-30.csv"))):
    if not r["qty_mt"]:
        continue
    f = family(r["product"])
    agg.setdefault(f, {"5": 0, "4": 0, "3": 0})[r["star"]] += float(r["qty_mt"]) / 1e6
fams = sorted(agg, key=lambda f: sum(agg[f].values()))
fig, ax = plt.subplots(figsize=(7.2, 2.6))
ax.grid(axis="x", color=GRID, lw=0.8)
ax.set_axisbelow(True)
for i, f in enumerate(fams):
    left = 0
    for s in ("5", "4", "3"):
        w = agg[f][s]
        if w <= 0:
            continue
        ax.barh(i, w, left=left, height=0.55, color=RAMP[s], edgecolor="white", linewidth=2,
                label=f"{s}-star" if i == len(fams) - 1 else None)
        left += w
    ax.text(left + 0.08, i, f"{left:.2f} Mt", va="center", fontsize=8, color=INK)
ax.set_yticks(range(len(fams)))
ax.set_yticklabels(fams, color=INK)
ax.set_xlabel("Certified tonnes, FY 2026-27 (Mt)")
ax.set_xlim(0, max(sum(v.values()) for v in agg.values()) * 1.15)
h, l = ax.get_legend_handles_labels()
ax.legend(h, l, loc="lower right", frameon=False, fontsize=8, labelcolor=INK)
ax.set_title("Green Steel Certificates issued so far: 11.1 Mt, mostly TMT bars", loc="left", fontsize=9.5, color=INK)
fig.tight_layout()
fig.savefig(os.path.join(OUT, "fig3_certificates.png"), bbox_inches="tight", facecolor="white")
plt.close(fig)
print({f: {k: round(v, 3) for k, v in agg[f].items()} for f in fams})
