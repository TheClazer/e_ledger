#!/usr/bin/env python3
"""Checks every headline number against the result files, then checks that the docs quote the same values.
Run after reproduce.sh (or on the stored results). Exit 0 = all match."""
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__))
R = lambda f: json.load(open(os.path.join(H, 'results', f)))
fails, n = [], 0
def eq(name, got, want, tol=0):
    global n; n += 1
    ok = abs(got - want) <= tol if isinstance(want, (int, float)) and not isinstance(want, bool) else got == want
    print(('ok  ' if ok else 'FAIL'), name, '=', got, '' if ok else f'(docs say {want})')
    if not ok: fails.append(name)

rr = R('rerate.json')['baseline_FY23_24|naive (CCTS GEI as star)']['5-star']
eq('naive 5-star units', rr['units'], 17); eq('naive 5-star Mt', rr['Mt'], 23.84)
g = R('rerate.json')['baseline_FY23_24|yield 1.05|group']['5-star']
eq('confirmable 5-star Mt (yield 1.05, group coil)', g['Mt'], 0.18)

f = R('fuzz.json')
eq('fuzz honest lots', f['honest']['lots'], 43294); eq('fuzz honest invoices', f['honest']['invoices'], 23428)
eq('fuzz false alarms (audit)', f['honest']['falseAudit'], 0); eq('fuzz false alarms (invoice)', f['honest']['falseInvoice'], 0)
at_purchase = sum(1 for a in f['attacks'].values() if a.get('buyer', 0) == a.get('runs', -1) and a['runs'] > 0)
at_audit = sum(1 for a in f['attacks'].values() if a.get('audit', 0) == a.get('runs', -1) and a['runs'] > 0)
eq('cheat types caught at purchase every run', at_purchase, 9); eq('cheat types caught at audit every run', at_audit, 10)

c = R('certs.json')
for k, v in [('certificates', 92), ('holders', 58), ('tonnes', 11135885)]: eq('register ' + k, c['register'][k], v)
eq('order-desk orders', c['orders'], 8000); eq('order-desk invoices', c['invoices'], 15319); eq('order-desk false alarms', c['falseAlarms'], 0)
for k in ('oversell', 'underclaim', 'resold'): eq('order-desk ' + k, c[k], 200)

d = R('disclose.json')['summary']
eq('bundle false alarms', d['falseAlarms'], 0); eq('bundle median lots', d['medianLotsShown'], 4); eq('other buyers named', d['otherBuyersNamed'], 0)
eq('cheat types the buyer alone catches every run', sum(1 for v in d['caughtByBuyerAlone'].values() if v.split('/')[0] == v.split('/')[1]), 7)
eq('cheat types the registry catches every run', sum(1 for v in d['caughtByRegistryAudit'].values() if v.split('/')[0] == v.split('/')[1]), 10)

gs = R('gate_sim.json')
eq('gate honest invoices', gs['honest']['invoices'], 23428); eq('gate honest flagged', gs['honest']['flagged'], 0); eq('gate slag flagged', gs['honest']['slagFlagged'], 0)
for k in ('b2b_bare', 'b2b_pipe_full', 'b2b_borrowed', 'b2b_invented'): eq(f'gate stops {k}', gs['cheats'][k]['gate'], 265)
for k in ('b2c', 'slag_misclass', 'b2b_pipe_ch72'): eq(f'gate misses {k} at invoice', gs['cheats'][k]['gate'], 0)
eq('every gate cheat caught somewhere', all(v['either'] == 265 for v in gs['cheats'].values()), True)
gc = R('gate.json'); eq('certified tonnes outside ch 72', gc['outside_ch72_t'], 91795); eq('share outside ch 72 %', gc['outside_ch72_pct'], 0.82)

gt = R('gap_tonnes.json')['missing_MtCO2e']
eq('gap low (certified lot)', gt['with_certified_lot_1_97'], 22.13); eq('gap high (group supplier)', gt['with_group_supplier'], 28.29)

a = R('acceptance_fuzz.json'); eq('acceptance projects', a['projects'], 150); eq('acceptance honest wrongly refused', a['wronglyRefused'], 0)
eq('acceptance injected caught', all(v[0] == v[1] for v in a['injected'].values()), True)
b = R('bench.json'); eq('bytes added per invoice', b['invoice_bytes']['added'], 349)
ce = R('cement_rerate.json'); eq('cement grinding units', ce['grinding_units'], 56); eq('cement output Mt', ce['grinding_output_Mt'], 117.88)
co = R('chain_order.json'); eq('chain-order pairs', co['n'], 10); eq('chain-order pairs going the wrong way', co['negative'], 0)

rt = R('returns.json')
eq('returns: credit notes', rt['honest']['creditNotes'], 1500); eq('returns: cancellations', rt['honest']['cancels'], 600)
eq('returns: false alarms', rt['honest']['falseAlarms'], 0); eq('returns: buyer over-count if invoices alone (t)', rt['honest']['overCountIfInvoicesAlone'], 53828)
eq('returns: every cheat caught or refused', all(max(v.get('caught', 0), v.get('caughtAtPurchase', 0), v.get('refused', 0)) == v['runs'] == 300 for v in rt['cheats'].values()), True)

sf = R('schema_full.json')
eq('full schema: documents checked', sf['documents'], 2652); eq('full schema: problems besides placeholder GSTINs', sf['otherIssues'], 0)
eq('full schema: broken invoices caught', (sf['brokenCaught'], sf['brokenTried']), (10, 10))

al = R('aluminium_rerate.json')
eq('aluminium floor ratio range', al['floor_ratio_range'], [10.4, 12.6]); eq('aluminium missing MtCO2e floor', al['missing_MtCO2e_floor'], 2.39)
rb = R('robustness.json')
eq('robustness 10%: missing carbon ratio p5 p95', rb['e=0.1']['missing_carbon_vs_baseline_p5_p95'], [0.947, 1.052])
eq('robustness 10%: naive range, coaters reaching 3-star, confirmable max', (rb['e=0.1']['naive_5star_Mt_p5_p95'], rb['e=0.1']['flat_processors_3star_or_better_max'], rb['e=0.1']['confirmable_5star_Mt_max']), ([23.66, 24.41], 0, 1.22))
sc = R('scale_550000.json')
eq('national month: invoices, sample passed, audit issues', (sc['invoices'], sc['sampleOk'], sc['auditIssues']), (550000, 10000, 0))
mx = R('mixing.json')
eq('mixed batches: verified sales, cheats refused, floor', (mx['batches'], mx['verifiedSales'], mx['overclaimRefused'], mx['negativeRefused'], mx['reuseRefused'], mx['floor']['belowRefused']), (500, 1000, 500, 500, 500, 200))
ac = R('aluminium_chains.json')
eq('aluminium chains honest/claim/double', (ac['chains'], ac['honestPass'], ac['claimCaught'], ac['doubleCaught']), (12, 12, 12, 12))
dp = R('depth.json')
eq('chain length: 64 tiers records walked, all pass', (dp['rows'][-1]['tiers'], dp['rows'][-1]['recordsWalked'], all(r['ok'] for r in dp['rows'])), (64, 764, True))
sp = R('scrap.json')
eq('scrap: melt-shop I, virgin share, bundles, cheats', (sp['melt']['I'], sp['melt']['virginShareOfCharge'], sp['melt']['bundleOk'] and sp['bundleDeclaredImport'], sp['cheatsCaught'], sp['cheatsTried']), (1.283, 0.273, True, 7, 7))
cr = R('credits.json')
eq('credits: credits, shadow all sold, rest after green lot, late claim caught', (cr['credits'], cr['allSold']['shadow'], cr['allSold']['restI'], cr['lateClaim']['caught']), (119500, 2.1695, 2.2369, True))
ye = R('yearend.json')
eq('year end: stock I, flagged before/after, next-year sale ok', (ye['stock']['I'], ye['stock']['flaggedBefore'], ye['stock']['flaggedAfter'], ye['stock']['ok']), (2.35, 1, 0, True))
sh = R('shuffle.json')
eq('shuffle: plain I, carbon shifted, audit clean', (sh['plainI'], sh['shiftedC'], sh['auditClean']), (2.4071, 96000, True))
im = R('imports.json')
eq('imports: verified I, declared star field, cheats caught', (im['verified']['I'], im['declared']['starField'].split(':')[0], im['cheatsCaught'], im['cheatsTried']), (2.145, 'undecided', 8, 8))

# the docs must quote the same headline values
docs = {p: open(os.path.join(H, p)).read() for p in ('README.md', 'NUMBERS.md', 'START_HERE.md', 'JUDGE_QA.md')}
for p, needle in [('NUMBERS.md', '23.84 Mt, 17 units'), ('NUMBERS.md', '43,294 lots, 23,428 invoices, 0 false alarms'),
                  ('NUMBERS.md', '92 certificates, 58 holders, 11.14 Mt'), ('NUMBERS.md', '22.1 to 28.3 Mt CO2e'),
                  ('NUMBERS.md', '91,795 t, 0.82%'), ('NUMBERS.md', '349 bytes added'), ('README.md', '23.84'), ('NUMBERS.md', '1,500 credit notes and 600 IRN cancellations'), ('README.md', '53,828 t'), ('NUMBERS.md', '2,652 invoices and credit notes')]:
    n += 1; ok = needle in docs[p]; print(('ok  ' if ok else 'FAIL'), f'{p} quotes "{needle}"')
    if not ok: fails.append(p + ':' + needle)
print(f'\n{n - len(fails)} of {n} checks match' + ('' if not fails else ': ' + ', '.join(fails)))
sys.exit(1 if fails else 0)
