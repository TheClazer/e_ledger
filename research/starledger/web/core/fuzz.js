// Random supply networks built on real gazette plants (GEIs real; tonnages scaled
// down so a whole year can be issued), honest runs vs one injected attack each.
import { Ledger } from './ledger.js';
import { ATTACKS } from './attacks.js';
import { plantFrom, STCD } from './scenario.js';

export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }
const pick = (r, a) => a[Math.floor(r() * a.length)];

export function buildNetwork(rows, seed, { mills = 3, procs = 4, traders = 3, buyers = 4, scale = 1e-3, steps = 120, close = true } = {}) {
  const r = rng(seed), L = new Ledger();
  const millRows = rows.filter(x => x.role === 'makes_own_iron_or_unclassified' && x.baseline_output_t > 1e6);
  const procRows = rows.filter(x => x.role && x.role !== 'makes_own_iron_or_unclassified');
  const M = [], P = [], T = [], B = [];
  for (let i = 0; i < mills; i++) { const row = pick(r, millRows); if (L.plants.has(row.registration)) continue;
    M.push(L.addPlant(plantFrom(row, { annualOutput: Math.round(row.baseline_output_t * scale) }))); }
  for (let i = 0; i < procs; i++) { const row = pick(r, procRows); if (L.plants.has(row.registration)) continue;
    P.push(L.addPlant(plantFrom(row, { pool: false }))); }
  for (let i = 0; i < traders; i++) T.push(L.addPlant({ reg: `TRD${i}`, name: `Stockist ${i}`, gei: 0, annualOutput: 0, stcd: '27', gstin: `27-DEMO-TRD${i}`, role: 'trader', pool: false }));
  for (let i = 0; i < buyers; i++) B.push(L.addPlant({ reg: `BUY${i}`, name: `Buyer ${i}`, gei: 0, annualOutput: 0, stcd: '29', gstin: `29-DEMO-BUY${i}`, role: 'buyer', pool: false }));
  const avail = reg => [...L.lots.values()].filter(x => x.owner === reg && x.t - x.spent > 1);
  const prods = ['HR coil', 'CR coil', 'GI coil', 'Plate', 'TMT bar'];
  for (let k = 0; k < steps; k++) {
    const op = r();
    try {
      if (op < 0.25) {                                   // mill issues a lot, sometimes a green allocation
        const m = pick(r, M), q = L.poolOf(m), left = q.tonnes - q.usedT; if (left < 50) continue;
        const t = Math.min(left, 50 + Math.floor(r() * 400));
        const claim = r() < 0.35 ? 1.3 + r() * 0.7 : null;
        const lot = L.makeFromPool(m, pick(r, prods.slice(0, 2)), t, claim);
        L.invoice(lot.id, pick(r, r() < 0.6 ? P : T), t * (0.5 + 0.5 * r()));
      } else if (op < 0.5) {                             // processor makes product from what it owns
        const p = pick(r, P), ins = avail(p).slice(0, 1 + Math.floor(r() * 3)); if (!ins.length) continue;
        const inputs = ins.map(x => ({ lot: x.id, t: (x.t - x.spent) * (0.4 + 0.6 * r()) }));
        const tin = inputs.reduce((s, x) => s + x.t, 0), y = 0.9 + 0.09 * r();
        const outs = r() < 0.5 ? [{ product: pick(r, prods.slice(1)), t: tin * y }]
          : [{ product: pick(r, prods.slice(1)), t: tin * y * 0.5 }, { product: pick(r, prods.slice(1)), t: tin * y * 0.5 }];
        L.process(p, inputs, outs);
      } else {                                           // someone sells on
        const s = pick(r, [...P, ...T]), lots = avail(s); if (!lots.length) continue;
        const x = pick(r, lots);
        L.invoice(x.id, pick(r, r() < 0.5 ? B : [...P, ...T].filter(z => z !== s)), (x.t - x.spent) * (0.3 + 0.7 * r()));
      }
    } catch (e) { /* honest API refused an impossible step; skip it */ }
  }
  const net = { L, M, P, T, B, r };
  if (close) closeYear(net);
  return net;
}
export function closeYear({ L, M, T, r }, except = null) {   // every mill issues what is left, at the shadow
  for (const m of M) { if (m === except) continue; const q = L.poolOf(m), left = q.tonnes - q.usedT;
    if (left > 1e-6) { const lot = L.makeFromPool(m, 'HR coil', left); L.invoice(lot.id, pick(r, T), left); } }
}

export function descendants(L, id) {
  const out = new Set([id]), q = [id];
  while (q.length) for (const c of L.lots.get(q.shift())?.children || []) if (!out.has(c)) { out.add(c); q.push(c); }
  return out;
}
export function closeIssues(L) {
  const X = L.index(), out = [];
  for (const [reg, p] of L.plants) if (p.pool) { const y = L.yearClose(reg, X);
    if (y.leftT > 1e-6) out.push({ code: 'YEAR', msg: `${p.name}: ${y.leftT.toFixed(0)} t never entered the record, carrying ${y.leftI.toFixed(2)} t/t` }); }
  return out;
}
