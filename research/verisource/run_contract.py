"""Experiment 6: myopic vs horizon-aware multi-year sourcing. python run_contract.py"""
import numpy as np, pandas as pd
import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
from verisource.data import load_plants
from verisource.contract import evaluate
from verisource.experiment import make_instance

plants = load_plants()
rows = []
for share in (0.3, 0.5, 0.7):
    for rate in (0.0, 0.08, 0.15):
        for s in range(200):
            pool, train, caps, Q = make_instance(plants, np.random.default_rng(s), N=30, q_frac=share)
            r = evaluate(pool, caps, Q, rate=rate)
            rows.append(dict(seed=s, demand_share=share, rate=rate, **r))
d = pd.DataFrame(rows)
d["myopic_extra_pct"] = 100 * (d.myopic - d.horizon) / d.horizon
d["myopic_extra_MEUR"] = (d.myopic - d.horizon) / 1e6
d.to_csv("results/contract.csv", index=False)
s = d.groupby(["demand_share", "rate"]).agg(myopic_extra_pct=("myopic_extra_pct", "mean"),
        p90_extra_pct=("myopic_extra_pct", lambda x: np.percentile(x, 90)),
        share_hit=("myopic_extra_pct", lambda x: (x > 0.01).mean()),
        extra_MEUR=("myopic_extra_MEUR", "mean"), overlap=("overlap", "mean")).reset_index()
s.to_csv("results/contract_summary.csv", index=False)
print(s.round(3).to_string(index=False))
fig, ax = plt.subplots(figsize=(6, 3.6))
for share in (0.3, 0.5, 0.7):
    x = d[(d.demand_share == share) & (d.rate == 0.08)].myopic_extra_pct
    ax.hist(x, bins=30, alpha=.5, label=f"demand = {int(share*100)}% of capacity")
ax.set_xlabel("Extra 2026-2034 CBAM cost of a myopic contract (%)"); ax.set_ylabel("Supplier pools")
ax.set_title("Choosing suppliers on 2026 costs alone (discount 8%)"); ax.legend(fontsize=7)
fig.tight_layout(); fig.savefig("figures/fig_contract.png", dpi=200)
