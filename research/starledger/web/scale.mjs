// One month of India's B2B steel e-invoices on one machine: about 550,000 invoices
// (6.6 M a year at an assumed 25 t each, FEASIBILITY.md). Mills -> processors -> buyers,
// built with the honest API. Measures time to record, time to index, time to check a random
// sample the way a buyer would, a full audit, and memory. Usage: node scale.mjs [invoices]
import fs from 'fs';
import { Ledger } from './core/ledger.js';
const target = +(process.argv[2] || 550000);
const L = new Ledger(); const M = [], P = [], B = [];
for (let i = 0; i < 20; i++) { const o = { reg: 'M' + i, name: 'Mill ' + i, gei: 1.9 + 0.05 * i, annualOutput: 1e9, gstin: '24PLACEM' + String(i).padStart(5, '0') + '1Z5', stcd: '24', pool: true }; L.addPlant(o); M.push(o.reg); }
for (let i = 0; i < 200; i++) { const o = { reg: 'P' + i, name: 'Processor ' + i, gei: 0.1 + 0.0005 * i, annualOutput: 0, gstin: '27PLACEP' + String(i).padStart(5, '0') + '1Z5', stcd: '27', pool: false }; L.addPlant(o); P.push(o.reg); }
for (let i = 0; i < 500; i++) { const o = { reg: 'B' + i, name: 'Buyer ' + i, gei: 0, annualOutput: 0, gstin: '29PLACEB' + String(i).padStart(5, '0') + '1Z5', stcd: '29', pool: false }; L.addPlant(o); B.push(o.reg); }
let seed = 11; const r = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const t0 = performance.now(); let k = 0;
while (L.invoices.size < target) {
  const m = M[k % 20], p = P[(k * 7) % 200], b = B[(k * 13) % 500];
  if (r() < 0.5) {   // mill sells direct to a buyer (25 t)
    const a = L.makeFromPool(m, 'TMT bars', 25); L.invoice(a.id, b, 25);
  } else {           // mill -> processor -> buyer
    const a = L.makeFromPool(m, 'HR coil', 25); const s = L.invoice(a.id, p, 25);
    const [o] = L.process(p, [{ lot: s.lot.id, t: 25 }], [{ product: 'GI coil', t: 24 }]); L.invoice(o.id, b, 24);
  }
  k++;
}
const tRecord = performance.now() - t0;
const t1 = performance.now(); const X = L.index(); const tIndex = performance.now() - t1;
const irns = [...L.invoices.keys()]; let ok = 0; const n = 10000;
const t2 = performance.now();
for (let i = 0; i < n; i++) { const rec = L.invoices.get(irns[Math.floor(r() * irns.length)]); if (L.verifyInvoice(rec.inv, X).ok) ok++; }
const tCheck = performance.now() - t2;
const t3 = performance.now(); const audit = L.audit(); const tAudit = performance.now() - t3;
const mem = process.memoryUsage().heapUsed / 2 ** 20;
const res = { invoices: L.invoices.size, lots: L.lots.size, recordSeconds: +(tRecord / 1000).toFixed(1), indexSeconds: +(tIndex / 1000).toFixed(2),
  sampleChecked: n, sampleOk: ok, msPerCheck: +(tCheck / n).toFixed(3), fullAuditSeconds: +(tAudit / 1000).toFixed(1), auditIssues: audit.length,
  heapMB: Math.round(mem), node: process.version, note: 'one core, this container; timings vary by machine' };
fs.writeFileSync(new URL(`../results/scale_${target}.json`, import.meta.url), JSON.stringify(res, null, 1));
console.log(JSON.stringify(res));
