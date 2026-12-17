"""Re-rate CCTS cement grinding units with a floor on the clinker they buy.
Floor: lowest clinker share BIS allows (PSC, 25%) x cleanest clinker unit in the same gazette.
Nothing here is invented: both factors come from the gazette and BIS."""
import csv, json, sys
rows = list(csv.DictReader(open(sys.argv[1])))
for r in rows:
    r['output_t'] = float(r['output_t']); r['gei'] = float(r['gei_2023_24'])
clk = [r for r in rows if r['subsector'] == 'Clinkerization']
gr = [r for r in rows if r['subsector'] == 'Grinding']
clk_min = min(r['gei'] for r in clk); clk_max = max(r['gei'] for r in clk)
SH_MIN = 0.25           # PSC: slag up to 70%, gypsum about 5% -> clinker at least ~25%
SH_PPC = 0.60           # PPC: fly ash up to 35%, gypsum about 5% -> clinker at least ~60%
T = sum(r['output_t'] for r in gr)
w = lambda key: sum(r['output_t'] * key(r) for r in gr) / T
out = {
  'grinding_units': len(gr), 'grinding_output_Mt': round(T / 1e6, 2),
  'gazette_gei_weighted': round(w(lambda r: r['gei']), 4),
  'gazette_gei_range': [min(r['gei'] for r in gr), max(r['gei'] for r in gr)],
  'clinker_unit_gei_range': [clk_min, clk_max],
  'floor_embodied_psc': round(SH_MIN * clk_min, 4),
  'floor_total_weighted_psc': round(w(lambda r: r['gei'] + SH_MIN * clk_min), 4),
  'ratio_floor_over_gazette_range': [round((r['gei'] + SH_MIN * clk_min) / r['gei'], 1) for r in (min(gr, key=lambda r: r['gei']), max(gr, key=lambda r: r['gei']))],
  'floor_total_weighted_ppc': round(w(lambda r: r['gei'] + SH_PPC * clk_min), 4),
  'share_of_floor_from_bought_clinker_psc': round(SH_MIN * clk_min / w(lambda r: r['gei'] + SH_MIN * clk_min), 3),
}
json.dump(out, open(sys.argv[2], 'w'), indent=1); print(json.dumps(out, indent=1))
