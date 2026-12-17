# Same invoice record, second use: CBAM precursor data for an Indian coater's
# exports of coated flat steel (CN 7210) to the EU.
# Sources: India default values, Implementing Reg. (EU) 2025/2621 Annex I (read from
# the opencbam 0.1.0 data file): CN 7208, 7209, 7210 all 4.280 t CO2e/t direct, mark-up
# +10% 2026, +20% 2027, +30% from 2028. Certificate price EUR 75.32 (2026 Q1-Q2 average).
# ASSUMPTION: direct share of the CCTS gazette GEI = 0.90 for mills and coaters alike
# (CCTS counts grid power, CBAM steel counts direct only; for a coater the true direct
# share is lower, so the "carried" case is an overestimate and the savings a lower bound).
# The benchmark deduction is the same in every case, so it cancels in the difference.
import pandas as pd, json
P = pd.read_csv('data/plants.csv').set_index('registration')
R = pd.read_csv('data/roles.csv')
DEF, PRICE, DS = 4.28, 75.32, 0.90
MARK = {2026: .10, 2027: .20, 2028: .30, 2030: .30}
out = []
for _, r in R[R.role == 'flat_processor'].iterrows():
    me = P.loc[r.registration]; sup = str(r.known_supplier_regs).split(';')
    sgei = min(P.loc[s.strip()].baseline_gei_tco2e_per_t for s in sup)   # best of its group suppliers
    for y, m in MARK.items():
        for yld in (1.05,):
            own = DS * me.baseline_gei_tco2e_per_t
            whole_default = DEF * (1 + m)                              # declare the coated good at default
            precursor_default = own + yld * DEF * (1 + m)              # own data, coil at India default
            carried = own + yld * DS * sgei                            # coil value carried on the invoice
            out.append(dict(unit=me['name'], year=y, own_direct=round(own, 3), supplier_gei=sgei,
                            E_whole_default=round(whole_default, 3), E_precursor_default=round(precursor_default, 3),
                            E_invoice_carried=round(carried, 3),
                            save_vs_whole_default_eur_t=round(PRICE * (whole_default - carried), 1),
                            save_vs_precursor_default_eur_t=round(PRICE * (precursor_default - carried), 1)))
T = pd.DataFrame(out); T.to_csv('results/cbam_precursor.csv', index=False)
print(T[T.year.isin([2026, 2027])].to_string(index=False))
