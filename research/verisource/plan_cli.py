"""Command line planner. Example: python plan_cli.py --year 2026 --K 5 --n 30 --seed 7"""
import argparse
import numpy as np
from verisource.data import load_plants
from verisource.cbam import Scenario
from verisource.session import plan

ap = argparse.ArgumentParser()
ap.add_argument("--year", type=int, default=2026); ap.add_argument("--K", type=int, default=5)
ap.add_argument("--n", type=int, default=30); ap.add_argument("--seed", type=int, default=7)
ap.add_argument("--default", type=float, default=4.28); ap.add_argument("--fee", type=float, default=15000)
a = ap.parse_args()
plants = load_plants()
cand = plants[plants.segment_ours != "integrated_major"]
idx = np.random.default_rng(a.seed).choice(cand.index.values, size=a.n, replace=False)
r = plan(idx, Scenario(year=a.year, default_direct=a.default, audit_fee=a.fee), a.K, seed=a.seed)
print(f"Demand {r['Q']:.0f} t, default cost EUR {r['default_eur_t']:.1f}/t\n")
print(r["log"].to_string(index=False)); print()
p = r["plan"]; print(p[p.buy_t > 0].sort_values("cbam_eur_per_t").to_string(index=False)); print()
for k, v in sorted(r["compare"].items(), key=lambda x: x[1]):
    print(f"{k:12s} EUR {v/1e6:8.3f} M")
