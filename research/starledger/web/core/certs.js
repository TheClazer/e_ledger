// Real Green Steel Certificates (NISST list, FY 2026-27, as on 30.11.2026) as
// capped pools on the ledger: each certificate covers Q tonnes of one product at
// one intensity. Greenness % = (2.2 - I) / 2.2 x 100, so I = 2.2 x (1 - g/100).
import { starOf } from './ledger.js';

export const STNAME = { 'Tamil Nadu': '33', Punjab: '03', Gujarat: '24', Telangana: '36', Maharashtra: '27', Karnataka: '29',
  'Madhya Pradesh': '23', Haryana: '06', 'Andhra Pradesh': '37', 'Uttar Pradesh': '09', Silvassa: '26', 'West Bengal': '19',
  Kerala: '32', Rajasthan: '08', 'Himachal Pradesh': '02', Goa: '30', Chhattisgarh: '22', Uttarakhand: '05' };

export function family(product) {
  const p = product.toLowerCase();
  if (p.includes('tmt')) return 'TMT bars';
  if (/(hr coil|cr coil|plate|strip|sheet)/.test(p)) return 'Flat steel';
  if (/(pipe|structural|structure|angle|channel)/.test(p)) return 'Pipes and sections';
  return 'Bars, rods, forgings';
}

export function loadCerts(rows) {
  const out = [], k = {};
  for (const r of rows) {
    if (!r.qty_mt) continue;
    k[r.sno] = (k[r.sno] || 0) + 1;
    const g = +r.greenness_pct, I = 2.2 * (1 - g / 100);
    out.push({ id: `GSC26-${String(r.sno).padStart(3, '0')}-${k[r.sno]}`, unit: r.unit.replace(/\s+/g, ' ').trim(), state: r.state,
      product: r.product, family: family(r.product), qty: +r.qty_mt, greenness: g, I, star: +r.star, starCalc: starOf(I),
      issued: r.issue_date, valid: r.validity });
  }
  return out;
}

const MON = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };
export function isoDate(s) {   // '25-Apr-26' or '17-Dec-2025' -> '2026-04-25'
  const m = /^(\d{1,2})-([A-Za-z]{3})-(\d{2,4})$/.exec((s || '').trim());
  if (!m || !MON[m[2]]) return null;
  return `${m[3].length === 2 ? '20' + m[3] : m[3]}-${MON[m[2]]}-${m[1].padStart(2, '0')}`;
}
export function addCertPools(L, certs) {
  for (const c of certs) L.addPlant({ validFrom: isoDate(c.issued), validTo: isoDate(c.valid), reg: c.id, name: `${c.unit} (${c.product})`, gei: c.I, annualOutput: c.qty, pool: true, cert: true,
    state: c.state, stcd: STNAME[c.state] || '99', gstin: `${STNAME[c.state] || '99'}-DEMO-${c.id}`, role: 'certified' });
}

export function remaining(L, id) { const q = L.poolOf(id); return q.tonnes - q.usedT; }

// A green-procurement order: fill `tonnes` of a product family at `minStar` or
// better, from certificates with tonnes left. Same-state suppliers first (less
// freight), then the lowest intensity. Every tonne is a ledger lot drawn from a
// certificate and invoiced to the buyer, so the cap can never be sold twice.
export function placeOrder(L, certs, { family: fam, minStar, tonnes, state = null, buyer, maxPerSupplier = Infinity }) {
  const ok = certs.filter(c => c.family === fam && c.starCalc >= minStar && remaining(L, c.id) > 1e-6);
  ok.sort((a, b) => ((b.state === state) - (a.state === state)) || (a.I - b.I));
  const lines = []; let left = tonnes;
  for (const c of ok) {
    if (left <= 1e-6) break;
    const t = Math.min(left, remaining(L, c.id), maxPerSupplier);
    if (t <= 1e-6) continue;
    const lot = L.makeFromPool(c.id, c.product, t);
    const s = L.invoice(lot.id, buyer, t, { hsn: fam === 'TMT bars' ? '72142090' : '72085100' });
    lines.push({ cert: c, t, lot: lot.id, inv: s.inv, irn: s.inv.Irn });
    left -= t;
  }
  const C = lines.reduce((s, l) => s + l.t * l.cert.I, 0), T = tonnes - left;
  return { lines, filled: T, short: Math.max(0, left), I: T ? C / T : null };
}
