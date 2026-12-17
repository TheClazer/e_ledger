"""Plant-level CBAM numbers on the 255 CCTS gazette steel units (G.S.R. 517(E)).
Parameters mirror lib/cbam.mjs (same sources). Output: results/cbam_plants.json.
Read with: python3 -I analysis/cbam_plants.py"""
import json, statistics as st
P = json.load(open('data/plants.json'))
DEF = {'7208': 4.28, '7210': 4.28}; BM = {'7208': 1.370, '7210': 1.491}
FREE = {2026: .975, 2027: .95, 2028: .90, 2029: .775, 2030: .515, 2031: .39, 2032: .265, 2033: .14, 2034: 0}
mk = lambda y: .10 if y <= 2026 else .20 if y == 2027 else .30
PRICE, FX, YIELD = 75.32, 100.75, 1.05
def cost(e, cn, y): return PRICE * max(0.0, e - BM[cn] * FREE[y])
out = {'params': dict(price=PRICE, inr_per_eur=FX, coil_yield=YIELD, default_7208_7210=4.28,
       benchmark_7208=1.370, benchmark_7210=1.491, note='direct share swept 0.8/0.9/1.0; HR coil (7208) used as the reference product for iron-making plants')}
# 1. Iron-making plants: what their own proven value is worth against India's default
mills = [p for p in P if p['role'] == 'makes_own_iron_or_unclassified']
res = {}
for share in (0.8, 0.9, 1.0):
    for y in (2026, 2030, 2034):
        d = cost(DEF['7208'] * (1 + mk(y)), '7208', y)
        rows = [(d - cost(share * p['baseline_gei_tco2e_per_t'], '7208', y), p['baseline_output_t']) for p in mills]
        worse = sum(1 for s, _ in rows if s <= 0)
        tw = sum(s * t for s, t in rows) / sum(t for _, t in rows)
        res[f's{share}_y{y}'] = dict(default_eur_t=round(d, 1), plants=len(rows), proof_beats_default=len(rows) - worse,
            default_beats_proof=worse, median_save_eur_t=round(st.median(s for s, _ in rows), 1), output_weighted_save_eur_t=round(tw, 1),
            min_save=round(min(s for s, _ in rows), 1), max_save=round(max(s for s, _ in rows), 1))
out['mills'] = res
g = sorted(p['baseline_gei_tco2e_per_t'] for p in mills)
out['mills_gei'] = dict(n=len(g), min=g[0], median=st.median(g), max=g[-1], above_4_28=sum(1 for x in g if 0.9 * x > 4.28 * 1.1),
                        total_output_mt=round(sum(p['baseline_output_t'] for p in mills) / 1e6, 1))
# Break-even tonnes for a EUR 15,000 accredited verification (ASSUMPTION) at the output-weighted 2026 saving
out['break_even_t_at_15k_eur'] = round(15000 / res['s0.9_y2026']['output_weighted_save_eur_t'])
# 2. Coaters that buy HR coil: four ways to declare GI coil (7210)
reg = {p['registration']: p for p in P}
co = []
for p in P:
    if p['role'] != 'flat_processor': continue
    sup = [reg[s.strip()] for s in p['known_supplier_regs'].split(';')]
    sg = min(s['baseline_gei_tco2e_per_t'] for s in sup); own = p['baseline_gei_tco2e_per_t']
    for y in (2026, 2030):
        m = 1 + mk(y)
        E = dict(own_only=0.9 * own, carried=0.9 * (own + YIELD * sg), whole_default=4.28 * m, precursor_default=0.9 * own + YIELD * 4.28 * m)
        C = {k: round(cost(v, '7210', y), 1) for k, v in E.items()}
        co.append(dict(unit=p['name'], output_t=p['baseline_output_t'], own_gei=own, supplier_gei=sg, year=y,
                       E={k: round(v, 3) for k, v in E.items()}, eur_t=C,
                       understated_eur_t=round(C['carried'] - C['own_only'], 1), carried_saves_vs_default_eur_t=round(C['whole_default'] - C['carried'], 1)))
out['coaters'] = co
json.dump(out, open('results/cbam_plants.json', 'w'), indent=1)
print(json.dumps(out['mills'], indent=0)[:1500]); print(out['mills_gei'], out['break_even_t_at_15k_eur'])
for c in co: print(c['year'], c['unit'][:38].ljust(38), c['own_gei'], c['supplier_gei'], c['eur_t'], 'under', c['understated_eur_t'], 'save', c['carried_saves_vs_default_eur_t'])
