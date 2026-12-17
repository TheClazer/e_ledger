"""Carbon a buyer would leave out if it read the six flat processors' gazette number as product carbon.
Per unit: output x (carried intensity - own gate-to-gate GEI), target year, yield 1.05 as in results/flat_processors.csv.
These emissions are already counted at the mills that made the coil: this is carbon missing from product
claims (a buyer's scope 3), not from India's inventory."""
import csv, json
rows = [r for r in csv.DictReader(open('results/flat_processors.csv')) if r['year'] == 'target']
out = {}
for col in ['with_best_domestic', 'with_group_supplier', 'with_certified_lot_1_97']:
    gap = sum(float(r['output_Mt']) * (float(r[col]) - float(r['own_gei'])) for r in rows)
    out[col] = round(gap, 2)
res = {'units': len(rows), 'output_Mt': round(sum(float(r['output_Mt']) for r in rows), 2),
       'own_gei_range': [min(float(r['own_gei']) for r in rows), max(float(r['own_gei']) for r in rows)],
       'missing_MtCO2e': out,
       'note': 'Mt CO2e left out of product claims if the gazette GEI is read as product carbon; not an inventory gap.'}
json.dump(res, open('results/gap_tonnes.json', 'w'), indent=1); print(json.dumps(res, indent=1))
