"""Year-to-year check of the NISST Green Steel Certificate register.

What happens to a certificate holder from FY 2025-26 (list as on 31.03.2026) in
FY 2026-27 (list as on 30.11.2026)? This matters because the Ministry of Steel
corrigendum of 6 Apr 2026 (Gazette No. 101, para 12(ii)-(v)) lets NISST extend a
certificate provisionally "until June of the contiguous FY" for units that applied
again, and if the unit then fails or "qualifies only for a lower category", the
extension "will cease to exist retrospectively on 31st March". Steel sold in
April to June on the old rating is then overstated after the fact.

Unit names differ between the lists, so units are matched by hand (MATCH below,
state checked). Intensity per unit and product family (TMT, flat, pipes and sections, bars) = tonne-weighted 2.2 x (1 - greenness/100).
Exposure assumes even monthly sales (our assumption): April to June = 3/12 of the
FY 2025-26 certified tonnes. Output: results/renewal.json
"""
import csv, json, sys
from datetime import datetime
D = 'data/gsc/'
A = list(csv.DictReader(open(D + 'gsc_2026-03-31.csv')))
B = list(csv.DictReader(open(D + 'gsc_2026-11-30.csv')))

# FY 2025-26 unit -> FY 2026-27 unit (None = not in the 30.11.2026 list). Matched by hand on name and state.
MATCH = {
 'A One Ispat Pvt Ltd, Gollapuram, Hindupur': None,   # A-One Steels (Karnataka) is a different company
 'A One Steels India Limited, Gauribidanur': 'A-One Steels India Limited',
 'ARS Steels and Alloys International Private Ltd, Gummidipoondi': 'ARS Steels and Alloys International Private Ltd, Gummidipoondi',
 'Aarti Steel International Limited, Ludhiana': 'Aarti Steel International Ltd.',
 'Agni Steels Private Limited, Erode': 'Agni Steels Private Limited, Erode',
 'Amba Shakti Steels Ltd': 'Amba Shakti Steels Ltd, Muzaffarnagar',
 'Ambashakti Industries Ltd, Sikandrabad, Bulandshahar': 'Ambashakti Industries Limited, Bulandsahar',
 'Ambashakti Udyog Limited, Banmore, Morena': 'Amba shakti Udyog, Morena',
 'ArcelorMittal Nippon Steel India Pvt Ltd, Hazira': 'ArcelorMittal Nippon Steel India Pvt Ltd, Hazira',
 'Arjas Modern Steel Private Limited, Mandi Gobindgarh, Fatehgarh Sahib': 'Royal Sandur Green Steel Private Limited (Formerly Arjas Modern Steel Private Limited)',
 'Arora Iron & Steel Rolling Mills Pvt Ltd, Ludhiana': 'Arora Iron & Steel Rolling Mills Private Limited',
 'Arun Vyapar Udyog Pvt Ltd, Gummidipoondi': 'Arun Vyapar Pvt Ltd',
 'Behari Lal Engineering Limited, Village-Salani, Mandi Gobindgarh': 'Behari Lal Engineering Limited',
 'Behari Lal Engineering Limited, Village-Turan, Mandi Gobindgarh': 'Behari Lal Engineering Limited, Turan',
 'Bhagwati Ferro Metal Private Limited, Malegaon, Nashik': 'Bhagwati Ferro Metal Private Limited',
 'Bhagwati Steelcast Private Limited, Nashik, Maharashtra': 'Bhagwati Steel Cast Pvt Ltd',
 'Bhagyalaxmi Rolling Mills Pvt. Ltd., Jalna, Maharashtra': 'Bhagyalaxmi Rolling Mills Pvt Ltd',
 'Devashree Ispat (P) Limited, Elikatta, Shadnagar, Telangana': 'Devashree Ispat Private Limited',
 'Fortune Metals Limited, Mandi Gobindgarh, Fatehgarh Sahib': 'Fortune Metals Limited',
 'Gajkesari Steel & Alloys Pvt Ltd, Jalna': 'Gajkesari Steels & Alloys Pvt Ltd',
 'Geetai Steels Pvt Ltd, Jalna': 'Geetai Steel',
 'German Green Steel and Power Limited, Kutch': 'German Green Steel and Power Limited',
 'German TMX Private Limited (German TMT Private Limited), Viramgam, Ahmedabad': 'German TMT Pvt Ltd',
 'Guardian Castings Private Limited, Palghar, Maharashtra': 'Guardian Castings Pvt. Ltd.: Palghar',
 'JR Metal Chenai Ltd, Gummidipoondi, Thiruvallur': 'JR Metal Metal Chennai Ltd',
 'Jai Raj Ispat Limited, Jeedimetla, Hyderabad': 'Jai Raj Ispat Ltd',        # FY27 row is in Telangana
 'Jaideep Metallics and Alloys Pvt. Ltd., Wada, Palghar': 'Jaideep Metallics and Alloys Pvt Ltd',
 'Jay Bharat Steel Corporation, Anjar': 'Jay Bharat Steel Corporation: Anjar',
 'Jay Jagadamba Limited, Palghar': 'Jay Jagdamba Limited',
 'Kalika Steel Alloys Pvt Ltd, Jalna, Maharashtra': 'Kalika Steel Alloys Pvt Ltd',
 'Kashi Vishwanath Steels Pvt. Limited, Kashipur': 'Kashi Vishwanath Steels Pvt. Limited',
 'Kisco Casting (India) Limited, Mandi Gobindgarh': 'Kisco Casting (India) Limited',
 'MITC Rolling Mills Private Limited, MIDC, Dindori, Nashik': 'MITC Rolling Mills Private Limited',
 'MS Metals & Steels Pvt Ltd, Ginigera, Koppal': 'MS Metals & Steels Pvt Ltd',   # FY27 row is in Karnataka
 'Matsyodari Steel & Alloy Pvt Ltd, Jalna': 'Matsyodari Steel & Alloy Pvt Ltd',
 'Metarolls Ispat Pvt Ltd, Jalna': 'Metarolls Ispat Pvt Ltd',
 'Metrolla Steels Pvt Ltd, Pezhakkappilly': 'Metrolla Steels Private Limited',
 'Prakash Ferrous Industries Pvt Ltd, Srikalahasti': 'Prakash Ferrous Industries Pvt Ltd',
 'R L Steels & Energy Ltd, Chitegaon': 'R L Steels & energy Ltd',
 'Rasik Industries, Mandi Gobindgarh, Fatehgarh Sahib': 'Rasik Industries',
 'Rathi Steel and Metal Private Limited, Jalna, Maharashtra': 'Rathi Steel & Metal Private Limited',
 'Renny Strips Limited, Ludhiana': 'Renny Strips Limited',
 'SRJ Peety Steels Private Limited, Jalna': 'SRJ Peety Steel Private Limited',
 'SRJ Strips and Pipes Pvt Ltd, Jalna': 'SRJ Strips and Steel Pvt Ltd',   # probable rename, same Jalna group
 'SRMB Srijan Private Limited, Durgapur': 'SRMB Srijan Private Limited',
 'Unit S (Industries), Angadpur': 'Unit S (Industrie), Angadpur',
 'Unit S (Industries), Bamunara': 'Unit S (Industries), Bamunara',
 'Unit S (Works), Purulia': 'Unit S (Works), Purulia',
 'Suraj Fabrics ndustries Ltd, Bilaspur': 'Suraj Fabrics Industries Ltd',
 'Vardhman Adarsh Ispat Private Limited, Mandi Gobindgarh': 'Vardhman Adarsh Ispat Private Limited, Mandi Gobindgarh',
 'Viraj Profile Private Limited': 'Viraj Profiles Private Limited',
}
def family(p):
    p = p.lower()
    if 'tmt' in p: return 'TMT bars'
    if any(k in p for k in ('hr coil', 'cr coil', 'plate', 'strip', 'sheet')): return 'Flat steel'
    if any(k in p for k in ('pipe', 'structur', 'angle', 'channel', 'beam', 'section')): return 'Pipes and sections'
    return 'Bars, rods, forgings'
def star(I): return 5 if I < 1.6 else 4 if I < 2.0 else 3 if I < 2.2 else 0
def units(rows):
    u = {}
    for r in rows:
        x = u.setdefault(r['unit'], {'t': 0.0, 'C': 0.0, 'stars': [], 'issue': None, 'state': r['state'], 'rows': 0, 'fam': {}})
        x['rows'] += 1
        if r['issue_date'] and not x['issue']: x['issue'] = r['issue_date']
        if r['qty_mt']:
            I = 2.2 * (1 - float(r['greenness_pct']) / 100)
            x['t'] += float(r['qty_mt']); x['C'] += float(r['qty_mt']) * I; x['stars'].append(int(r['star']))
            f = x['fam'].setdefault(family(r['product']), [0.0, 0.0, 0.0, 0]); f[0] += float(r['qty_mt']); f[1] += float(r['qty_mt']) * I
            if float(r['qty_mt']) > f[2]: f[2] = float(r['qty_mt']); f[3] = int(r['star'])   # printed star of the largest row
    for x in u.values(): x['I'] = x['C'] / x['t'] if x['t'] else None
    return u
UA, UB = units(A), units(B)
for k, v in MATCH.items():
    assert k in UA, k
    assert v is None or v in UB, v
def pdate(s):
    for f in ('%d-%b-%y', '%d-%b-%Y'):
        try: return datetime.strptime(s, f)
        except Exception: pass
    return None

rows, cnt = [], {'renewed_same_or_better': 0, 'renewed_lower_star': 0, 'renewed_lower_green_same_star': 0, 'not_in_nov_list': 0, 'no_tonnes': 0}
exp = {'lower_star_t': 0.0, 'absent_t': 0.0, 'lower_green_t': 0.0, 'all_t': 0.0, 'excessC_lower': 0.0}
gaps = []
for a, xa in UA.items():
    if not xa['t']: cnt['no_tonnes'] += 1; continue
    b = MATCH.get(a); xb = UB.get(b) if b else None
    q3 = xa['t'] * 3 / 12; exp['all_t'] += q3
    r = {'unit': a, 'state': xa['state'], 'fy26_t': round(xa['t']), 'fy26_I': round(xa['I'], 4), 'fy26_star': star(xa['I']), 'note': 'unit-level stars mix products; outcome uses product families present in both years',
         'fy27_unit': b, 'fy27_I': None, 'fy27_star': None, 'aprjun_t': round(q3)}
    if xb is not None and not xb['t']:
        cnt.setdefault('listed_without_tonnes', 0); cnt['listed_without_tonnes'] += 1; r['outcome'] = 'renewed, tonnes not printed'
    elif xb is None:
        cnt['not_in_nov_list'] += 1; exp['absent_t'] += q3; r['outcome'] = 'not in 30.11.2026 list'
    else:
        common = [f for f in xa['fam'] if f in xb['fam']]
        fr = []
        for f in common:
            Ia = xa['fam'][f][1] / xa['fam'][f][0]; Ib = xb['fam'][f][1] / xb['fam'][f][0]
            fr.append({'family': f, 'fy26_t': round(xa['fam'][f][0]), 'fy26_I': round(Ia, 4), 'fy27_I': round(Ib, 4), 'fy26_star': star(Ia), 'fy27_star': star(Ib), 'fy26_printed': xa['fam'][f][3], 'fy27_printed': xb['fam'][f][3]})
        r['families'] = fr
        fdrop = [x for x in fr if x['fy27_star'] < x['fy26_star']]
        cnt.setdefault('no_common_family', 0); cnt['no_common_family'] += not common
        cnt.setdefault('lower_printed_star', 0); cnt['lower_printed_star'] += any(x['fy27_printed'] < x['fy26_printed'] for x in fr)
        r['fy27_I'] = round(xb['I'], 4); r['fy27_star'] = star(xb['I'])
        d = pdate(xb['issue'] or '')
        if d:
            g = (d - datetime(2026, 6, 30)).days; gaps.append(g); r['fy27_issued'] = d.strftime('%Y-%m-%d'); r['days_after_30_jun'] = g
            if g > 0: exp['gap_window_t'] = exp.get('gap_window_t', 0) + xa['t'] * g / 365
        if fdrop:
            cnt['renewed_lower_star'] += 1; exp['lower_star_t'] += sum(x['fy26_t'] for x in fdrop) * 3 / 12
            exp['excessC_lower'] += sum(x['fy26_t'] * 3 / 12 * (x['fy27_I'] - x['fy26_I']) for x in fdrop)
            r['outcome'] = 'lower star, same product family'
        elif any(x['fy27_I'] > x['fy26_I'] + 1e-9 for x in fr):
            cnt['renewed_lower_green_same_star'] += 1
            exp['lower_green_t'] += sum(x['fy26_t'] for x in fr if x['fy27_I'] > x['fy26_I'] + 1e-9) * 3 / 12
            r['outcome'] = 'same star, less green'
        else:
            cnt['renewed_same_or_better'] += 1; r['outcome'] = 'same or better'
    rows.append(r)
# Band edge: rows whose greenness rounds to intensity 2.0 (9.09%) and the star the register prints for them.
edge = [{'list': lst, 'unit': r['unit'], 'greenness': r['greenness_pct'], 'printed_star': r['star']}
        for lst, R in (('31.03.2026', A), ('30.11.2026', B)) for r in R if r['greenness_pct'] and abs(float(r['greenness_pct']) - 9.09) < 0.005]
new_units = [b for b in UB if b not in set(MATCH.values())]
gaps.sort()
out = {
  'source': 'NISST certificate lists as on 31.03.2026 (FY 2025-26) and 30.11.2026 (FY 2026-27); rule: MoS corrigendum, Gazette No. 101, 6 Apr 2026, para 12(ii)-(v)',
  'fy26_units_with_tonnes': len(rows), 'counts': cnt,
  'aprjun_exposure_t': {k: round(v) for k, v in exp.items()},
  'renewals_issued_after_30_jun': sum(1 for g in gaps if g > 0), 'renewals_with_dates': len(gaps),
  'days_after_30_jun_median': gaps[len(gaps) // 2] if gaps else None, 'days_after_30_jun_max': gaps[-1] if gaps else None,
  'fy27_new_units': len(new_units),
  'band_edge_rows': edge,
  'assumption': 'even monthly sales: April to June = 3/12 of FY 2025-26 certified tonnes; name matching by hand',
  'units': sorted(rows, key=lambda r: r['outcome']),
}
json.dump(out, open('results/renewal.json', 'w'), indent=1)
print(json.dumps({k: v for k, v in out.items() if k != 'units'}, indent=1))
for r in out['units']:
    if r['outcome'] not in ('same or better', 'not in 30.11.2026 list'): print(r['outcome'], '|', r['unit'][:45], r['fy26_star'], '->', r['fy27_star'], r['fy26_I'], r['fy27_I'], r['aprjun_t'], [(x['family'][:6], x['fy26_star'], x['fy27_star'], x['fy26_I'], x['fy27_I']) for x in r.get('families', [])])
