// How does the buyer's check grow with chain length? Each tier has 3 processors, and each one runs
// one mixed batch from all 3 of the tier before it (fan-in 3), so the history is a lattice, not a line.
// Gate-to-gate numbers are illustrative (0.05 t/t per step); yield 1.02 per step.
import fs from 'node:fs';
import { performance } from 'node:perf_hooks';
import { Ledger } from './core/ledger.js';
const W = 3, rows = [];
for (const D of [1, 2, 4, 8, 16, 32, 64]) {
  const L = new Ledger(); let k = 0;
  const P = (gei, pool = false) => { const reg = `P${k++}`; L.addPlant({ reg, name: reg, gei, annualOutput: 1e8, pool, gstin: `27PLACE${String(k).padStart(6, '0')}1Z5`, stcd: '27' }); return reg; };
  const mills = [P(2.27, true), P(2.4, true), P(2.6, true)];
  let prev = mills.map(m => ({ reg: m, lot: L.makeFromPool(m, 'HR coil', 9 * W ** 0 * 1e3) }));
  for (let d = 0; d < D; d++) {
    const tier = Array.from({ length: W }, () => P(0.05));
    const got = Object.fromEntries(tier.map(r => [r, []]));
    for (const p of prev) { const each = p.lot.t / W; for (const r of tier) got[r].push(L.invoice(p.lot.id, r, each, { hsn: '72104900' }).lot); }
    prev = tier.map(r => { const ins = got[r].map(x => ({ lot: x.id, t: x.t })), tin = ins.reduce((s, x) => s + x.t, 0);
      return { reg: r, lot: L.process(r, ins, [{ product: 'GI coil', t: tin / 1.02 }])[0] }; });
  }
  L.addPlant({ reg: 'BUY', name: 'Buyer', gei: 0, annualOutput: 0, gstin: '27PLACEBUYER01Z5', stcd: '27' });
  const sale = L.invoice(prev[0].lot.id, 'BUY', 100, { hsn: '72104900' });
  const X = L.index(); let v; const t0 = performance.now(); const n = 50;
  for (let i = 0; i < n; i++) v = L.verify(sale.lot.id, X);
  const ms = (performance.now() - t0) / n;
  const t1 = performance.now(); const vi = L.verifyInvoice(sale.inv); const msInv = performance.now() - t1;
  rows.push({ tiers: D, lots: L.lots.size, recordsWalked: v.path.length, ok: v.ok && vi.ok, I: +v.I.toFixed(4), msVerify: +ms.toFixed(3), msFullInvoiceCheck: +msInv.toFixed(2) });
  console.log(JSON.stringify(rows.at(-1)));
}
fs.writeFileSync(new URL('../results/depth.json', import.meta.url), JSON.stringify({ fanIn: W, rows }, null, 1));
if (!rows.every(r => r.ok)) { console.log('FAIL'); process.exit(1); }
