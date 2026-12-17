# The 7 melt shops in the naive 5-star group buy their metallic inputs, whose carbon
# nobody publishes. Instead of guessing the mix, compute the break-even: the most
# bought virgin metallic (DRI, pig iron) or virgin chromium share at which the product
# still stays under 1.6 t CO2e/t. Scrap is taken at zero embodied carbon (assumption:
# the Taxonomy does not say; worldsteel practice). Input intensities come from the
# same gazette: gas DRI = JSW Salav 0.9234; coal-DRI route = median of our 208
# secondary DRI units (2.606, per equivalent product, a proxy); blast furnace hot metal
# proxy = median of the 17 integrated units (2.978). Ferrochrome = the gazette rows of
# units we identify as ferrochrome makers (IMFA, Balasore Alloys, FACOR, Nava Bharat
# Dhenkanal, Tata Steel FAP Keonjhar): 4.349 to 5.797. Nickel is ignored, which makes
# the stainless break-even optimistic (an upper bound on the virgin share allowed).
import pandas as pd, json
P = pd.read_csv('data/plants.csv').set_index('registration')
B = 1.6
carbon_melt = ['INSOE0243MH', 'INSOE0245MH', 'INSOE0250MH', 'INSOE0253MH', 'INSOE0249MH']
stainless = ['INSOE0239OD', 'INSOE0247HR']
I_in = {'gas DRI (JSW Salav)': 0.9234, 'coal-DRI route median': 2.606, 'BF hot metal proxy': 2.978}
out = {'carbon_steel': [], 'stainless': []}
for r in carbon_melt:
    own = P.loc[r, 'baseline_gei_tco2e_per_t']
    row = {'unit': P.loc[r, 'name'], 'own_gei': round(own, 4), 'output_t': int(P.loc[r, 'baseline_output_t'])}
    for k, v in I_in.items(): row[f'max_t_per_t_{k}'] = round((B - own) / v, 3)
    out['carbon_steel'].append(row)
FECR_CR = 0.60
for r in stainless:
    own = P.loc[r, 'baseline_gei_tco2e_per_t']
    row = {'unit': P.loc[r, 'name'], 'own_gei': round(own, 4), 'output_t': int(P.loc[r, 'baseline_output_t'])}
    for grade, c in [('409 (11% Cr)', 0.11), ('201 (16% Cr)', 0.16), ('304 (18% Cr)', 0.18)]:
        for I in (4.349, 5.797):
            row[f'max_virgin_Cr_share_{grade}_FeCr{I}'] = round(min(1, (B - own) * FECR_CR / (c * I)), 3)
    out['stainless'].append(row)
json.dump(out, open('results/melt_breakeven.json', 'w'), indent=1)
for g in out.values():
    for row in g: print(row)
