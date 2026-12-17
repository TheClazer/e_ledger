"""How much of India's steel CBAM bill can the CCTS keep at home under Reg. (EU) 2026/2498?

Plant intensities and targets: CCTS gazette G.S.R. 517(E). CCTS price is unknown (no trades yet) and swept.
Outputs: results/article9_*.csv, figures/fig_article9.png
"""
import json
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from verisource.data import load_plants
from verisource.cbam import Scenario

P = load_plants()
g, T, rt, w = (P.baseline_gei_tco2e_per_t.values, P.target_2026_27_tco2e_per_t.values, P.route.values, P.baseline_output_t.values)
PRICES = [0, 4, 8, 12, 25, 50, 75.32]          # EUR/tCO2e; 4 to 12 = analyst range Rs 400 to 1,200 at 100.75 INR/EUR
STRICT = [1.0, 0.95, 0.9, 0.8, 0.7]            # target multiplier; 1.0 = draft gazette target
YEARS = [2026, 2028, 2030, 2034]


def costs(year, pc, k, gg=g, s=0.9):
    sc0 = Scenario(year=year, direct_share=s)
    sc = Scenario(year=year, direct_share=s, ccts_price=pc)
    gross = np.array([sc0.verified_cost_per_t(a, r) for a, r in zip(gg, rt)])
    net = np.array([sc.verified_cost_per_t(a, r, t * k) for a, r, t in zip(gg, rt, T)])
    ccts_paid = pc * np.maximum(0, gg - T * k)          # EUR per tonne of steel paid in India
    return gross, net, ccts_paid


rows = []
for year in YEARS:
    for k in STRICT:
        for pc in PRICES:
            gross, net, paid = costs(year, pc, k)
            ret = gross - net
            rows.append(dict(year=year, stringency=k, ccts_eur=pc,
                             retained_share=float((ret * w).sum() / (gross * w).sum()),
                             retained_eur_t=float((ret * w).sum() / w.sum()),
                             gross_eur_t=float((gross * w).sum() / w.sum()),
                             india_paid_eur_t=float((paid * w).sum() / w.sum()),
                             exporter_total_eur_t=float(((net + paid) * w).sum() / w.sum()),
                             plants_zero_net=int((net <= 1e-9).sum())))
grid = pd.DataFrame(rows)
grid.to_csv("results/article9_grid.csv", index=False)

# CCTS price India would need to keep 25/50/100% of the 2026 CBAM bill, per stringency (bisection on price)
need = []
for k in STRICT:
    for tgt in [0.25, 0.5, 1.0]:
        lo, hi = 0.0, 5000.0
        gross, net, _ = costs(2026, hi, k)
        if (gross - net).dot(w) / gross.dot(w) < tgt - 1e-6:
            need.append(dict(stringency=k, target_share=tgt, ccts_eur_needed=None)); continue
        for _ in range(60):
            mid = (lo + hi) / 2
            gross, net, _ = costs(2026, mid, k)
            (lo, hi) = (mid, hi) if (gross - net).dot(w) / gross.dot(w) < tgt else (lo, mid)
        need.append(dict(stringency=k, target_share=tgt, ccts_eur_needed=round(hi, 1)))
need = pd.DataFrame(need); need.to_csv("results/article9_price_needed.csv", index=False)

# Certification break-even: tonnes a year for the deduction to repay a carbon-price certification fee
fee = 5000.0
_, n8, _ = costs(2026, 8, 1.0); gr, _, _ = costs(2026, 0, 1.0)
ded8 = gr - n8
be = fee / np.where(ded8 > 0, ded8, np.nan)
cert = dict(fee_eur=fee, ccts_eur=8, median_deduction_eur_t=float(np.median(ded8)),
            median_breakeven_t=float(np.nanmedian(be)), share_plants_breakeven_under_10kt=float(np.nanmean(be < 10000)))

# direct-share sensitivity of the headline number
sens = {s: float(((costs(2026, 8, 1.0, s=s)[0] - costs(2026, 8, 1.0, s=s)[1]) * w).sum() / (costs(2026, 8, 1.0, s=s)[0] * w).sum()) for s in [0.8, 0.9, 1.0]}
headline = dict(plants=len(P), share_above_target=float(np.mean(g > T)), median_gap_t=float(np.median(g - T)),
                median_gap_rel=float(np.median((g - T) / g)), certification=cert, retained_2026_eur8_by_direct_share=sens)
json.dump(headline, open("results/article9_headline.json", "w"), indent=2)

# figure
fig, ax = plt.subplots(1, 2, figsize=(11, 4.2), sharey=True)
for a, year in zip(ax, [2026, 2030]):
    for k in STRICT:
        d = grid[(grid.year == year) & (grid.stringency == k)]
        a.plot(d.ccts_eur, 100 * d.retained_share, marker="o", ms=3, label="draft targets" if k == 1.0 else f"targets x {k}")
    a.axvspan(4, 12, color="#B8460E", alpha=0.12, lw=0)
    a.text(8, 92, "expected CCTS\nprice range", ha="center", fontsize=8, color="#B8460E")
    a.set_title(f"{year}: share of CBAM bill kept in India")
    a.set_xlabel("CCTS certificate price (EUR per tCO2e)"); a.grid(alpha=.3)
ax[0].set_ylabel("% of verified CBAM cost deducted"); ax[0].set_ylim(0, 100); ax[1].legend(fontsize=8)
fig.tight_layout(); fig.savefig("figures/fig_article9.png", dpi=160)

print(json.dumps(headline, indent=2))
print(grid[(grid.year == 2026) & (grid.ccts_eur.isin([8, 25, 75.32]))].round(3).to_string(index=False))
print(need.to_string(index=False))
