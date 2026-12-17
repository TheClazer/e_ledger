# For each large iron-making mill: if it certifies a share f of its verified
# output as green at intensity x, what must every other tonne carry so the
# plant's verified total still adds up?  shadow = (GEI - f*x)/(1-f)
import json, pandas as pd
P = pd.read_csv('data/plants.csv')
R = pd.read_csv('data/roles.csv')
P = P.merge(R[['registration','role']], on='registration', how='left')
M = P[(P.role.isna()) & (P.baseline_output_t > 2e6)].sort_values('baseline_output_t', ascending=False)
rows = []
for _, m in M.iterrows():
    g = m.baseline_gei_tco2e_per_t
    r = {'name': m['name'], 'district': m.district, 'output_Mt': round(m.baseline_output_t/1e6, 2), 'gei': g}
    for x, lab in [(1.97, '4star_lot'), (1.6, '5star_edge'), (1.2, '5star_low')]:
        for f in (0.1, 0.25, 0.5):
            r[f'rest_if_{int(f*100)}pct_at_{x}'] = round((g - f*x)/(1-f), 3)
    rows.append(r)
T = pd.DataFrame(rows)
T.to_csv('results/shadow_table.csv', index=False)
print(T[['name','district','output_Mt','gei','rest_if_10pct_at_1.97','rest_if_25pct_at_1.6','rest_if_50pct_at_1.6','rest_if_25pct_at_1.2']].to_string(index=False))
