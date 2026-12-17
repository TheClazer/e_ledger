// Stock across a financial year end. The mill records its closing stock as lots it still owns,
// so the year closes with nothing missing; the stock carries its number into the next year.
import { Ledger, starText, starOf } from './core/ledger.js';
import { closeIssues } from './core/fuzz.js';
import fs from 'node:fs';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
function world() {
  const L = new Ledger();
  L.addPlant({ reg: 'MILL', name: 'Mill', gei: 2.27, annualOutput: 1e6, pool: true, stcd: '24', gstin: '24AAAAA0001A1Z5' });
  L.addPlant({ reg: 'COAT', name: 'Coater', gei: 0.15, annualOutput: 5e5, stcd: '27', gstin: '27AAAAA0002A1Z5' });
  L.addPlant({ reg: 'BUY', name: 'Buyer', gei: 0, annualOutput: 0, stcd: '29', gstin: '29AAAAA0003A1Z5' });
  return L;
}
const res = {};
{ const L = world();
  const green = L.makeFromPool('MILL', 'HR coil', 100000, 1.55);          // a green lot during the year
  for (let i = 0; i < 8; i++) { const lot = L.makeFromPool('MILL', 'HR coil', 100000); L.invoice(lot.id, 'BUY', 100000); }
  const before = closeIssues(L);                                         // 100,000 t still in the mill's yard
  ok(before.length === 1 && before[0].code === 'YEAR', 'unrecorded closing stock is flagged');
  const stock = L.makeFromPool('MILL', 'HR coil', 100000);              // closing stock, recorded, still owned by the mill
  const after = closeIssues(L);
  ok(after.length === 0, 'year closes once the closing stock is recorded');
  // next year: the stock is sold to a coater, coated and sold on
  const s1 = L.invoice(stock.id, 'COAT', 100000);
  const [gi] = L.process('COAT', [{ lot: s1.lot.id, t: 100000 }], [{ product: 'GI coil', t: 95000 }]);
  const { inv } = L.invoice(gi.id, 'BUY', 95000); const v = L.verifyInvoice(inv);
  const expectI = (2.27e6 - 1.55 * 1e5) / 9e5;                          // plain steel after the green lot, same for all 900,000 t
  ok(v.ok && Math.abs(stock.I - expectI) < 1e-9, 'stock carries the same residual as the year it was made, and the next-year sale verifies');
  ok(L.audit().length === 0, 'whole record clean');
  res.stock = { t: 100000, I: +stock.I.toFixed(4), star: starText(starOf(stock.I)), flaggedBefore: before.length, flaggedAfter: after.length,
    giI: +v.I.toFixed(4), ok: v.ok, auditIssues: L.audit().length }; }
res.fail = fail;
fs.writeFileSync('../results/yearend.json', JSON.stringify(res, null, 1));
console.log(JSON.stringify(res));
if (fail) process.exit(1);
