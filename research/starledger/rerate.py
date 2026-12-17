"""Re-rate CCTS steel plants under the Green Steel Taxonomy boundary.

The CCTS gazette GEI is gate to gate (scope 1 + 2 inside the plant). The Green
Steel Taxonomy also counts embodied emissions of purchased intermediates. For a
unit that only rolls or coats bought steel, its taxonomy intensity is
    I_tax = own_GEI + yield_factor * I_input
where I_input is the embodied intensity of what it buys. This script shows how
the star tally changes when that term is added, under supplier scenarios.
Usage: python3 rerate.py
"""
import json, pandas as pd, numpy as np
from pathlib import Path
H = Path(__file__).parent
P = pd.read_csv(H/'data/plants.csv')
R = pd.read_csv(H/'data/roles.csv')
P = P.merge(R, on='registration', how='left')
P['role'] = P['role'].fillna('makes_own_iron_or_unclassified')
gei = dict(zip(P.registration, P.baseline_gei_tco2e_per_t))
tgt = dict(zip(P.registration, P.target_2026_27_tco2e_per_t))

def star(x):
    if x < 1.6: return '5-star'
    if x < 2.0: return '4-star'
    if x < 2.2: return '3-star'
    return 'not eligible'

def tally(df, col):
    out = {}
    for s in ['5-star', '4-star', '3-star', 'not eligible', 'undecided']:
        sub = df[df[col] == s]
        out[s] = {'units': int(len(sub)), 'Mt': round(sub.baseline_output_t.sum()/1e6, 2)}
    return out

FLAT = ['flat_processor']
integrated_flat = ['INSOE0001GJ','INSOE0006JH','INSOE0008KA','INSOE0011MH','INSOE0013OD','INSOE0016OD','INSOE0003OD','INSOE0004JH','INSOE0005CG','INSOE0002AP']
res = {}
for yr, G in [('baseline_FY23_24', gei), ('target_FY26_27', tgt)]:
    best_dom = min(G[r] for r in integrated_flat)   # cleanest domestic integrated mill
    best_name = P.set_index('registration').loc[min(integrated_flat, key=lambda r: G[r]), 'name']
    for yf in [1.00, 1.05, 1.08]:
        col_naive = f'naive_{yr}'
        P[col_naive] = [star(G[r]) for r in P.registration]
        rows = []
        for _, p in P.iterrows():
            own = G[p.registration]
            if p.role in FLAT:
                sups = [s for s in str(p.known_supplier_regs).split(';') if s.startswith('INSOE')]
                grp = np.mean([G[s] for s in sups]) if sups else best_dom
                rows.append(dict(
                    group=own + yf*grp, best_domestic=own + yf*best_dom,
                    lot_197=own + yf*1.97, lot_160=own + yf*1.60))
            else:
                rows.append({})
        for sc in ['group', 'best_domestic', 'lot_197', 'lot_160']:
            c = f'{sc}_{yr}_{yf}'
            vals = []
            for (_, p), rr in zip(P.iterrows(), rows):
                if p.role in FLAT: vals.append(star(rr[sc]))
                elif p.role in ('melt_bought_inputs', 'flat_processor_stainless', 'rolling_processor'): vals.append('undecided')
                elif p.role == 'intermediate_dri': vals.append('undecided')
                else: vals.append(star(G[p.registration]))
                if p.role in FLAT and yf == 1.05 and sc == 'group':
                    pass
            P[c] = vals
            res[f'{yr}|yield {yf}|{sc}'] = tally(P, c)
        res[f'{yr}|naive (CCTS GEI as star)'] = tally(P, col_naive)
        res[f'{yr}|best domestic mill'] = f'{best_name} at {best_dom:.3f}'

# detail table for the flat processors (yield 1.05)
det = []
for _, p in P[P.role.isin(FLAT)].iterrows():
    sups = [s for s in str(p.known_supplier_regs).split(';') if s.startswith('INSOE')]
    for yr, G in [('baseline', gei), ('target', tgt)]:
        grp = np.mean([G[s] for s in sups])
        best = min(G[r] for r in integrated_flat)
        det.append(dict(unit=p['name'], year=yr, output_Mt=round(p.baseline_output_t/1e6, 2),
            own_gei=G[p.registration], naive_star=star(G[p.registration]),
            with_group_supplier=round(G[p.registration]+1.05*grp, 3),
            with_best_domestic=round(G[p.registration]+1.05*best, 3),
            with_certified_lot_1_97=round(G[p.registration]+1.05*1.97, 3),
            max_input_for_3star=round((2.2-G[p.registration])/1.05, 3),
            max_input_for_5star=round((1.6-G[p.registration])/1.05, 3)))
D = pd.DataFrame(det); D.to_csv(H/'results/flat_processors.csv', index=False)

# naive 5-star composition
nv = P[P.target_2026_27_tco2e_per_t < 1.6]
comp = nv.groupby('role').baseline_output_t.agg(['size', 'sum']).reset_index()
comp['sum'] = (comp['sum']/1e6).round(2)
res['naive_5star_target_composition'] = comp.to_dict('records')
res['min_gei_units_that_make_own_iron'] = {
  'baseline': float(P[P.role=='makes_own_iron_or_unclassified'].baseline_gei_tco2e_per_t.min()),
  'target': float(P[P.role=='makes_own_iron_or_unclassified'].target_2026_27_tco2e_per_t.min())}
res['total_output_Mt'] = round(P.baseline_output_t.sum()/1e6, 2)
res['flat_processor_output_Mt'] = round(P[P.role.isin(FLAT)].baseline_output_t.sum()/1e6, 2)
json.dump(res, open(H/'results/rerate.json', 'w'), indent=1)
P.to_csv(H/'results/plants_rerated.csv', index=False)
print(json.dumps({k: v for k, v in res.items() if 'yield 1.05' in k or 'naive' in k or 'min_gei' in k or 'Mt' in k}, indent=1))
print(D[D.year=='target'].to_string())
