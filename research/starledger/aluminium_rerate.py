"""Same gap in aluminium: CCTS secondary (rolling) units vs the smelter metal they roll.
Lower bound: own gazette GEI + 1.0 x the cleanest smelter in the gazette rows we have.
Linked case: Hirakud FRP + Hirakud smelter (Hindalco says FRP sources from it).
Gazette GEIs are per tonne of equivalent product; smelter GEIs per tonne of aluminium;
yield 1.0 is a floor (rolling scrap is remelted, so bought metal per tonne of product >= ~1)."""
import csv, json, sys
rows = list(csv.DictReader(open(sys.argv[1])))
for r in rows: r['gei'] = float(r['gei_2023_24']); r['output_t'] = float(r['output_t'])
sec = [r for r in rows if r['subsector'] == 'Secondary']; sm = [r for r in rows if r['subsector'] == 'Smelter']
cleanest = min(sm, key=lambda r: r['gei']); hk = next(r for r in sm if 'Hirakud' in r['name'])
out = {'secondary_units': len(sec), 'secondary_output_t': sum(r['output_t'] for r in sec),
       'gazette_gei_range': [min(r['gei'] for r in sec), max(r['gei'] for r in sec)],
       'cleanest_smelter': cleanest['name'], 'cleanest_smelter_gei': cleanest['gei'],
       'units': []}
for r in sec:
    lo = r['gei'] + cleanest['gei']
    u = {'name': r['name'], 'gazette': r['gei'], 'floor_with_cleanest_smelter': round(lo, 2), 'ratio_floor': round(lo / r['gei'], 1)}
    if 'Hirakud' in r['name']:
        u['with_linked_smelter'] = round(r['gei'] + hk['gei'], 2); u['ratio_linked'] = round((r['gei'] + hk['gei']) / r['gei'], 1)
    out['units'].append(u)
out['floor_ratio_range'] = [min(u['ratio_floor'] for u in out['units']), max(u['ratio_floor'] for u in out['units'])]
# With the LSE brief's lower range end (0.5), the ratio is larger still.
out['missing_MtCO2e_floor'] = round(sum(r['output_t'] * cleanest['gei'] for r in sec) / 1e6, 2)
json.dump(out, open(sys.argv[2], 'w'), indent=1); print(json.dumps(out, indent=1))
