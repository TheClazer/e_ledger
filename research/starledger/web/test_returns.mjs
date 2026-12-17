// Returns and IRN cancellations on the unchanged ledger (core/returns.js).
// Illustrative plants and tonnes; the rules are GST's: cancel within 24 h, whole invoice; later, a credit note.
import { Ledger } from './core/ledger.js';
import { creditNote, cancelIrn, returnedT } from './core/returns.js';
import { acceptBatch } from './core/acceptance.js';
const fail = [], ok = (c, m) => { if (!c) fail.push(m); };
const throws = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const L = new Ledger();
L.addPlant({ reg: 'MILL', name: 'Certified mill (demo)', gei: 1.5, annualOutput: 5000, pool: true, cert: true, validFrom: '2026-04-01', validTo: '2027-03-31', stcd: '29', gstin: '29-DEMO-MILL', role: 'certified' });
L.addPlant({ reg: 'COAT', name: 'Coater (demo)', gei: 0.12, annualOutput: 0, pool: false, stcd: '29', gstin: '29-DEMO-COAT', role: 'processor' });
for (const k of [1, 2, 3]) L.addPlant({ reg: `P${k}`, name: `Project ${k} (demo)`, gei: 0, annualOutput: 0, pool: false, stcd: '29', gstin: `29-DEMO-P${k}`, role: 'buyer' });
const lot = L.makeFromPool('MILL', 'TMT bar', 3000);
const s1 = L.invoice(lot.id, 'P1', 1000, { hsn: '72142090', date: '2026-11-02' });

// 1. Honest credit note: 400 t rejected by project 1, resold to project 2.
const cn = creditNote(L, s1.inv.Irn, 400, { date: '2026-11-20' });
ok(L.verifyInvoice(cn.doc).ok, 'credit note should verify');
ok(Math.abs(cn.lot.I - 1.5) < 1e-12 && cn.lot.owner === 'MILL', 'returned lot keeps the intensity and goes back to the seller');
const s2 = L.invoice(cn.lot.id, 'P2', 400, { hsn: '72142090', date: '2026-11-25' });
ok(L.verifyInvoice(s2.inv).ok && L.verifyInvoice(s1.inv).ok, 'original invoice and resale both verify');
ok(L.audit().length === 0, 'audit clean after an honest return and resale: ' + JSON.stringify(L.audit()));
const a1 = acceptBatch(L, [s1.inv], { gstin: '29-DEMO-P1', share: 0 }), a2 = acceptBatch(L, [s2.inv], { gstin: '29-DEMO-P2', share: 0 });
ok(Math.abs(a1.greenT - 600) < 1e-6 && Math.abs(a2.greenT - 400) < 1e-6, `projects count 600 + 400, got ${a1.greenT} + ${a2.greenT}`);
const naive = +s1.inv.ItemList[0].Qty + +s2.inv.ItemList[0].Qty;   // counting invoice quantities alone
ok(naive === 1400, 'invoice quantities alone would count 1,400 green tonnes out of 1,000 delivered');
ok(acceptBatch(L, [cn.doc], { gstin: '29-DEMO-P1', share: 0 }).rows[0].verdict === 'reject', 'a credit note is not a delivery');
// the pool is not credited: the mill's next lot is still drawn from 2,000 t
ok(throws(() => L.makeFromPool('MILL', 'TMT bar', 2100), /exhausted/), 'a return must not free pool tonnes');

// 2. Returning more than the buyer still holds.
ok(throws(() => creditNote(L, s1.inv.Irn, 700), /holds only/), 'return of 700 t when 600 t are held should be refused');
const s3 = L.invoice(lot.id, 'COAT', 1000, { date: '2026-11-03' });
L.process('COAT', [{ lot: s3.lot.id, t: 800 }], [{ product: 'GI coil', t: 780 }]);
ok(throws(() => creditNote(L, s3.inv.Irn, 300), /holds only/), 'coater used 800 of 1,000 t; return of 300 t should be refused');
// forged into the record anyway (bypassing the API): audit sees the lot used more than it held
const L2 = new Ledger(); for (const p of L.plants.values()) L2.addPlant(p);
const m2 = L2.makeFromPool('MILL', 'TMT bar', 1000), b2 = L2.invoice(m2.id, 'COAT', 1000, { date: '2026-11-03' });
L2.process('COAT', [{ lot: b2.lot.id, t: 800 }], [{ product: 'GI coil', t: 780 }]);
b2.lot.spent -= 300; creditNote(L2, b2.inv.Irn, 300); b2.lot.spent += 300;
ok(L2.audit().some(i => i.code === 'MASS'), 'forged over-return should show as MASS in the audit');

// 3. Returned lot made greener before resale.
const L3 = new Ledger(); for (const p of L.plants.values()) L3.addPlant(p);
const m3 = L3.makeFromPool('MILL', 'TMT bar', 1000), b3 = L3.invoice(m3.id, 'P1', 1000, { date: '2026-11-02' });
const c3 = creditNote(L3, b3.inv.Irn, 500); c3.lot.I = 1.2; c3.lot.hash = L3.rehash(c3.lot);
L3.invoice(c3.lot.id, 'P2', 500, { date: '2026-11-25' });
const au3 = L3.audit();
ok(au3.some(i => i.code === 'CARBON') || au3.some(i => i.code === 'HASH'), 'greener returned lot should be caught: ' + JSON.stringify(au3.map(i => i.code)));

// 4. Cancellation.
const L4 = new Ledger(); for (const p of L.plants.values()) L4.addPlant(p);
const m4 = L4.makeFromPool('MILL', 'TMT bar', 2000);
const b4 = L4.invoice(m4.id, 'P1', 1000, { date: '2026-11-02' });
ok(throws(() => cancelIrn(L4, b4.inv.Irn, { hoursSince: 30 }), /24 hours/), 'cancel after 24 h should be refused');
ok(throws(() => cancelIrn(L4, b4.inv.Irn, { hoursSince: 3, ewbActive: true }), /e-way bill/), 'cancel with an active e-way bill should be refused');
const k4 = cancelIrn(L4, b4.inv.Irn, { hoursSince: 3 });
const v4 = L4.verifyInvoice(b4.inv);
ok(!v4.ok && v4.issues.some(i => i.code === 'CNL'), 'a cancelled invoice should be refused');
const r4 = L4.invoice(k4.lot.id, 'P3', 1000, { date: '2026-11-03' });
ok(L4.verifyInvoice(r4.inv).ok, 're-invoiced steel after a cancel should verify');
const acc4 = acceptBatch(L4, [b4.inv], { gstin: '29-DEMO-P1', share: 0 });
ok(acc4.greenT === 0 && acc4.rows[0].verdict === 'reject', 'project 1 cannot count a cancelled invoice');
ok(throws(() => creditNote(L4, b4.inv.Irn, 10), /cancelled/), 'no credit note on a cancelled invoice');
const b5 = L4.invoice(m4.id, 'COAT', 500, { date: '2026-11-02' });
L4.process('COAT', [{ lot: b5.lot.id, t: 100 }], [{ product: 'GI coil', t: 98 }]);
ok(throws(() => cancelIrn(L4, b5.inv.Irn, { hoursSince: 2 }), /already used/), 'cancel after the buyer used part should be refused');
ok(L4.audit().every(i => i.code === 'CNL'), 'L4 audit should list only the cancelled invoice: ' + JSON.stringify(L4.audit().map(i => i.code)));
ok(returnedT(L4, b4.inv.Irn) === 1000, 'cancelled invoice: all 1,000 t back');

console.log(JSON.stringify({ projectCounts: [a1.greenT, a2.greenT], naiveInvoiceCount: naive, delivered: 1000 }));
if (fail.length) { console.error('FAIL\n- ' + fail.join('\n- ')); process.exit(1); }
console.log('returns: all passed');
