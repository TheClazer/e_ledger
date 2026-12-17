// A coater keeps coil from two mills in one yard and runs mixed batches. Which number goes on which coil?
// The coater records which input lots went into each batch (its ERP already does, for yield and stock).
// Inside a batch it may put a lower number on part of the output; the rest of the batch takes the
// remainder, never below zero, and carbon is conserved. A coil lot is spent once across batches.
import fs from 'fs';
import { Ledger } from './core/ledger.js';
const mk = (opt) => {
  const L = new Ledger(opt);
  L.addPlant({ reg: 'MILLA', name: 'Mill A', gei: 1.37, annualOutput: 1e7, pool: true, gstin: '24PLACEMILLA1Z5', stcd: '24' });
  L.addPlant({ reg: 'MILLB', name: 'Mill B', gei: 2.62, annualOutput: 1e7, pool: true, gstin: '29PLACEMILLB1Z5', stcd: '29' });
  L.addPlant({ reg: 'COAT', name: 'Coater', gei: 0.15, annualOutput: 1e6, gstin: '27PLACECOAT01Z5', stcd: '27' });
  L.addPlant({ reg: 'BUY', name: 'Buyer', gei: 0, annualOutput: 0, gstin: '27PLACEBUY001Z5', stcd: '27' });
  return L;
};
const buy = (L, mill, t) => L.invoice(L.makeFromPool(mill, 'HR coil', t).id, 'COAT', t, { hsn: '72083990' }).lot.id;
const refused = f => { try { f(); return false; } catch { return true; } };
let rng = 7; const r = () => (rng = (rng * 1103515245 + 12345) % 2147483648) / 2147483648;
const out = { batches: 0, conservedMaxErr: 0, verifiedSales: 0, salesTried: 0, overclaimRefused: 0, negativeRefused: 0, reuseRefused: 0, tries: 0 };
for (let k = 0; k < 500; k++) {
  const L = mk(), a = buy(L, 'MILLA', 400 + Math.floor(r() * 600)), b = buy(L, 'MILLB', 400 + Math.floor(r() * 600));
  const ta = L.lots.get(a).t, tb = L.lots.get(b).t, ua = Math.round(ta * (0.3 + 0.7 * r())), ub = Math.round(tb * (0.3 + 0.7 * r()));
  const tout = ua + ub, inC = ua * 1.37 + ub * 2.62 + 0.15 * tout;
  // honest: part of the batch gets a lower number (at least the batch's own step), the rest takes the remainder
  const g = Math.round(tout * (0.1 + 0.5 * r())), lowest = 0.15 + 1.37, claim = +(lowest + r() * (inC / tout - lowest)).toFixed(4);
  const [x, y] = L.process('COAT', [{ lot: a, t: ua }, { lot: b, t: ub }], [{ product: 'GI coil (allocated)', t: g, claim }, { product: 'GI coil', t: tout - g }]);
  out.batches++; out.conservedMaxErr = Math.max(out.conservedMaxErr, Math.abs(x.I * x.t + y.I * y.t - inC) / inC);
  for (const lot of [x, y]) { out.salesTried++; const s = L.invoice(lot.id, 'BUY', lot.t / 2, { hsn: '72104900' }); if (L.verifyInvoice(s.inv).ok) out.verifiedSales++; }
  // cheats on what is left of the two coil lots
  const left = [{ lot: a, t: ta - ua }, { lot: b, t: tb - ub }].filter(z => z.t > 1), lt = left.reduce((s, z) => s + z.t, 0);
  if (!left.length) continue;
  out.tries++;
  if (refused(() => L.process('COAT', left, [{ product: 'GI coil', t: lt, claim: 1.0 }]))) out.overclaimRefused++;
  if (refused(() => L.process('COAT', left, [{ product: 'GI coil', t: lt / 2, claim: 9.0 }, { product: 'GI coil', t: lt / 2 }]))) out.negativeRefused++;
  if (refused(() => L.process('COAT', [{ lot: a, t: ta }], [{ product: 'GI coil', t: ta }]))) out.reuseRefused++;
}
// Optional stricter rule: the allocated part may not go below own step + cleanest coil used.
out.floor = { belowRefused: 0, atFloorAccepted: 0, offAllowsBelow: 0, tries: 200 };
for (let k = 0; k < 200; k++) {
  const below = 1.52 * (0.2 + 0.79 * r());
  for (const on of [true, false]) {
    const L = mk({ processorFloor: on }), a = buy(L, 'MILLA', 500), b = buy(L, 'MILLB', 500);
    const ins = [{ lot: a, t: 500 }, { lot: b, t: 500 }];
    const lowOk = !refused(() => L.process('COAT', ins, [{ product: 'GI coil', t: 300, claim: below }, { product: 'GI coil', t: 700 }]));
    if (on && !lowOk) out.floor.belowRefused++;
    if (!on && lowOk) out.floor.offAllowsBelow++;
    if (on) { const L2 = mk({ processorFloor: true }), a2 = buy(L2, 'MILLA', 500), b2 = buy(L2, 'MILLB', 500);
      if (!refused(() => L2.process('COAT', [{ lot: a2, t: 500 }, { lot: b2, t: 500 }], [{ product: 'GI coil', t: 300, claim: 1.52 }, { product: 'GI coil', t: 700 }]))) out.floor.atFloorAccepted++; }
  }
}
fs.writeFileSync(new URL('../results/mixing.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out));
const ok = out.verifiedSales === out.salesTried && out.conservedMaxErr < 1e-9 && out.overclaimRefused === out.tries && out.negativeRefused === out.tries && out.reuseRefused === out.tries && out.floor.belowRefused === 200 && out.floor.atFloorAccepted === 200 && out.floor.offAllowsBelow === 200;
if (!ok) { console.error('mixing test failed'); process.exit(1); }
