"""How much certified steel a chapter-72-only IRP rule would miss.
Maps each product name on the NISST register (data/gsc/gsc_2026-11-30.csv) to the HSN
heading it most likely falls under. The mapping is ours, by product name, not from the register."""
import csv, json, re
OUT = {  # product name pattern -> heading outside chapter 72
    r'seamless pipe': '7304', r'^pipes$': '7305/7306',
    r'flange': '7307 (or 7326)', r'rolling mill rolls': '8455 30 (rolls) / 7325 (castings)',
}
rows = list(csv.DictReader(open('data/gsc/gsc_2026-11-30.csv')))
tot = sum(float(r['qty_mt'] or 0) for r in rows)
hits = []
for r in rows:
    for pat, h in OUT.items():
        if re.search(pat, r['product'].strip(), re.I):
            hits.append({'unit': r['unit'], 'product': r['product'], 'qty_t': float(r['qty_mt']), 'heading': h})
miss = sum(h['qty_t'] for h in hits)
res = {'register_rows': len(rows), 'certified_t': tot, 'outside_ch72_t': miss,
       'outside_ch72_pct': round(100 * miss / tot, 2), 'rows_outside': len(hits), 'detail': hits,
       'note': 'Forged bars, bright bars, sections and heat-treated bars are taken as chapter 72 (7214, 7215, 7216, 7228); "Forged" alone is ambiguous and left in chapter 72.'}
json.dump(res, open('results/gate.json', 'w'), indent=1)
print(json.dumps({k: v for k, v in res.items() if k != 'detail'}, indent=1))
for h in hits: print(h['qty_t'], h['product'], '->', h['heading'])
