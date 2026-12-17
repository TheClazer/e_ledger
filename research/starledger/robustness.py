"""How much error in the gazette GEIs would change the headline counts?

Every unit's FY 2023-24 GEI is multiplied by its own random factor, uniform in
[1-e, 1+e], drawn independently (seed fixed), 10,000 times for e = 5, 10, 20%.
Flat processors carry own + 1.05 x their group mill (cleanest integrated mill
if none known), as in rerate.py. Melt shops on bought metallics and other
input-dependent roles stay undecided, as in rerate.py.
Also reports the carbon left out of the flat processors' product claims
(output x carried bought-coil carbon) as a ratio to its no-error value.
Also reports, for each flat processor, the uniform scale-down of both its own
and its supplier's GEI needed to reach 3-star (below 2.2).
Usage: python3 robustness.py
"""
import json, numpy as np, pandas as pd
from pathlib import Path
H = Path(__file__).parent
P = pd.read_csv(H/'data/plants.csv').merge(pd.read_csv(H/'data/roles.csv'), on='registration', how='left')
P['role'] = P['role'].fillna('makes_own_iron_or_unclassified')
regs = list(P.registration); idx = {r: i for i, r in enumerate(regs)}
g0 = P.baseline_gei_tco2e_per_t.to_numpy(float); out = P.baseline_output_t.to_numpy(float) / 1e6
integrated_flat = ['INSOE0001GJ','INSOE0006JH','INSOE0008KA','INSOE0011MH','INSOE0013OD','INSOE0016OD','INSOE0003OD','INSOE0004JH','INSOE0005CG','INSOE0002AP']
flat = [i for i, r in enumerate(P.role) if r == 'flat_processor']
sup = {}
for i in flat:
    s = [x for x in str(P.known_supplier_regs[i]).split(';') if x.startswith('INSOE')]
    sup[i] = [idx[x] for x in s] if s else None
own_iron = np.array([r == 'makes_own_iron_or_unclassified' for r in P.role])
best_0 = min(g0[idx[r]] for r in integrated_flat)
gap0 = sum(out[i] * 1.05 * (np.mean(g0[sup[i]]) if sup[i] else best_0) for i in flat)
rng = np.random.default_rng(20261216); res = {'draws': 10000}
for e in (0.05, 0.10, 0.20):
    naive, conf, flat5, flat3, gap = [], [], [], [], []
    for _ in range(10000):
        g = g0 * rng.uniform(1 - e, 1 + e, len(g0))
        naive.append(out[g < 1.6].sum()); conf.append(out[(g < 1.6) & own_iron].sum())
        best = min(g[idx[r]] for r in integrated_flat)
        carried = [g[i] + 1.05 * (np.mean(g[sup[i]]) if sup[i] else best) for i in flat]
        gap.append(sum(out[i] * (c - g[i]) for i, c in zip(flat, carried)) / gap0)
        flat5.append(sum(c < 1.6 for c in carried)); flat3.append(sum(c < 2.2 for c in carried))
    q = lambda a: [round(float(np.percentile(a, 5)), 2), round(float(np.percentile(a, 95)), 2)]
    res[f'e={e}'] = {'naive_5star_Mt_p5_p95': q(naive), 'confirmable_5star_Mt_p5_p95': q(conf),
                     'confirmable_5star_Mt_max': round(float(max(conf)), 2),
                     'flat_processors_5star_max': int(max(flat5)), 'flat_processors_3star_or_better_max': int(max(flat3)),
                     'draws_with_any_flat_3star': int(sum(f > 0 for f in flat3)),
                     'missing_carbon_vs_baseline_p5_p95': [round(float(np.percentile(gap, 5)), 3), round(float(np.percentile(gap, 95)), 3)]}
best0 = min(g0[idx[r]] for r in integrated_flat)
res['scale_down_needed_for_3star'] = {P.name[i]: round(1 - 2.2 / (g0[i] + 1.05 * (np.mean(g0[sup[i]]) if sup[i] else best0)), 3) for i in flat}
res['baseline'] = {'naive_5star_Mt': round(float(out[g0 < 1.6].sum()), 2), 'confirmable_5star_Mt': round(float(out[(g0 < 1.6) & own_iron].sum()), 2)}
(H/'results/robustness.json').write_text(json.dumps(res, indent=1)); print(json.dumps(res, indent=1))
