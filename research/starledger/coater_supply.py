"""Can today's certified flat steel keep India's coaters green?

For each flat processor (CCTS gazette, target year), the most carbon its bought coil may carry
for the coated product to stay at each star, given I_product = own_GEI + yield * I_input
(yield 1.05, as in rerate.py). Then match that against every certified flat lot on the NISST
register (FY 2026-27 as on 30.11.2026), with I = 2.2 x (1 - greenness/100).
Output: results/coater_supply.json. Decision it supports: the minimum greenness a coater must
demand on a supplier's certificate, and how much green coated steel today's register can supply.
"""
import csv, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
import sys
Y = float(sys.argv[1]) if len(sys.argv) > 1 else 1.05
BANDS = {'5-star': 1.6, '4-star': 2.0, '3-star': 2.2}

proc = [r for r in csv.DictReader(open(os.path.join(HERE, 'results/flat_processors.csv'))) if r['year'] == 'target']
lots = []
for r in csv.DictReader(open(os.path.join(HERE, 'data/gsc/gsc_2026-11-30.csv'))):
    p = r['product'].lower()
    if r['qty_mt'] and any(k in p for k in ('hr coil', 'cr coil', 'plate', 'strip')):
        lots.append({'holder': r['unit'], 'product': r['product'], 't': float(r['qty_mt']),
                     'greenness': float(r['greenness_pct']), 'I': round(2.2 * (1 - float(r['greenness_pct']) / 100), 4)})

out = {'yield': Y, 'certified_flat_t': sum(l['t'] for l in lots), 'lots': lots, 'processors': []}
tot_out = sum(float(p['output_Mt']) for p in proc) * 1e6
for p in proc:
    own = float(p['own_gei'])
    row = {'unit': p['unit'], 'output_t': float(p['output_Mt']) * 1e6, 'own_gei': own, 'by_star': {}}
    for s, cap in BANDS.items():
        imax = (cap - own) / Y
        g_min = (1 - imax / 2.2) * 100
        ok = [l for l in lots if l['I'] < imax]
        row['by_star'][s] = {'max_input_I': round(imax, 4), 'min_supplier_greenness_pct': round(g_min, 1),
                             'certified_lots_that_qualify': [f"{l['holder']} {l['product']}" for l in ok],
                             'qualifying_certified_t': sum(l['t'] for l in ok)}
    out['processors'].append(row)

# National view: all certified flat lots that keep at least one coater at 3-star or better,
# turned into coated tonnes (input / yield). Upper bound: assumes every such lot is usable coil.
best_cap = max((2.2 - float(p['own_gei'])) / Y for p in proc)
usable = [l for l in lots if l['I'] < best_cap]
out['national'] = {
    'coater_output_t': tot_out,
    'certified_flat_lots_usable_for_any_green_coated_t': sum(l['t'] for l in usable),
    'max_green_coated_t_upper_bound': round(sum(l['t'] for l in usable) / Y),
    'share_of_coater_output_pct': round(100 * sum(l['t'] for l in usable) / Y / tot_out, 3),
    'usable_lots': [f"{l['holder']} {l['product']} {l['I']}" for l in usable],
}
json.dump(out, open(os.path.join(HERE, f'results/coater_supply_y{Y:.2f}.json'), 'w'), indent=1)
for p in out['processors']:
    print(p['unit'], {s: (v['max_input_I'], v['min_supplier_greenness_pct'], len(v['certified_lots_that_qualify'])) for s, v in p['by_star'].items()})
print(json.dumps(out['national'], indent=1))
