// A batch certificate (6 Apr 2026 corrigendum, para 12(i): product-wise, "for batch(es) ... anytime in a year")
// is one more capped pool with its own window. No ledger change: same addPlant fields as an annual certificate.
import { Ledger } from './core/ledger.js';
const fail = [];
const L = new Ledger();
const BUY = { reg: 'BUY', name: 'Project (demo)', gei: 0, annualOutput: 0, state: 'KA', stcd: '29', gstin: '29-DEMO-BUY', role: 'buyer' };
L.addPlant(BUY);
// a mill with an annual certificate and, later, a batch certificate for one product run (illustrative numbers)
L.addPlant({ reg: 'ANN', name: 'Mill annual cert (demo)', gei: 1.9, annualOutput: 50000, pool: true, cert: true, validFrom: '2026-05-01', validTo: '2027-03-31', state: 'KA', stcd: '29', gstin: '29-DEMO-ANN', role: 'certified' });
L.addPlant({ reg: 'BAT', name: 'Same mill, batch cert for a 2,000 t run (demo)', gei: 1.45, annualOutput: 2000, pool: true, cert: true, validFrom: '2026-10-05', validTo: '2026-12-31', state: 'KA', stcd: '29', gstin: '29-DEMO-BAT', role: 'certified' });
const sell = (reg, t, date) => L.invoice(L.makeFromPool(reg, 'TMT bars', t).id, 'BUY', t, { date }).inv;
const a = L.verifyInvoice(sell('BAT', 1500, '2026-11-02'));
if (!(a.ok && a.effStar === 5)) fail.push('batch sale in window should pass as 5-star');
const early = L.verifyInvoice(sell('BAT', 200, '2026-09-30'));
if (early.ok || !early.issues.some(i => i.code === 'DATE')) fail.push('batch sale before its window should be refused');
let capped = false; try { sell('BAT', 400, '2026-11-10'); } catch (e) { capped = /exhausted/.test(e.message); }
if (!capped) fail.push('batch over its tonnes should be refused at issue');
const late = L.verifyInvoice(sell('BAT', 300, '2027-01-05'));
if (late.ok) fail.push('batch sale after its window should be refused');
const ann = L.verifyInvoice(sell('ANN', 1000, '2026-11-02'));
if (!(ann.ok && ann.effStar === 4)) fail.push('annual cert sale should pass as 4-star');
const au = L.audit();
if (au.length !== 2 || au.some(i => i.code !== 'DATE')) fail.push('audit should list exactly the two out-of-window sales: ' + JSON.stringify(au.map(i => i.code)));
// Batch inside an annual certificate: the same tonnes, so the annual pool is charged and the rest carries the residual
const M = new Ledger(); M.addPlant(BUY);
M.addPlant({ reg: 'A2', name: 'Mill, annual cert 4-star (demo)', gei: 1.98, annualOutput: 50000, pool: true, cert: true, validFrom: '2026-05-01', validTo: '2027-03-31', state: 'KA', stcd: '29', gstin: '29-DEMO-A2', role: 'certified' });
M.addPlant({ reg: 'B2', within: 'A2', name: 'Same mill, batch cert 5-star (demo)', gei: 1.5, annualOutput: 10000, pool: true, cert: true, validFrom: '2026-06-01', validTo: '2027-03-31', state: 'KA', stcd: '29', gstin: '29-DEMO-B2', role: 'certified' });
const sellM = (reg, t) => M.invoice(M.makeFromPool(reg, 'TMT bars', t).id, 'BUY', t, { date: '2026-11-02' }).inv;
const vb = M.verifyInvoice(sellM('B2', 10000));
const lotA = M.makeFromPool('A2', 'TMT bars', 1000);
const va = M.verifyInvoice(M.invoice(lotA.id, 'BUY', 1000, { date: '2026-11-02' }).inv);
if (Math.abs(lotA.I - 2.1) > 1e-9) fail.push('annual remainder should carry (99,000 - 15,000) / 40,000 = 2.1, got ' + lotA.I);
if (!(vb.ok && vb.effStar === 5 && va.ok && va.effStar === 3)) fail.push('batch 5-star and remainder 3-star expected: ' + vb.effStar + ' ' + va.effStar);
let over = false; try { sellM('A2', 39500); } catch (e) { over = /exhausted/.test(e.message); }
if (!over) fail.push('annual plus batch over the certified tonnes should be refused');
// a forged annual lot at the printed 1.98 after the batch is caught by replay
const f = M.makeFromPool('A2', 'TMT bars', 500); f.I = 1.98; f.hash = M.rehash(f);
if (!M.audit().some(i => i.code === 'POOL' && /batch certificates/.test(i.msg))) fail.push('annual lot at the printed value after a batch should be flagged');
console.log(JSON.stringify({ residual: { batchStar: vb.effStar, restI: +lotA.I.toFixed(4), restStar: va.effStar, overRefused: over } }));
console.log(JSON.stringify({ batch5star: a.effStar, earlyRefused: !early.ok, capped, lateRefused: !late.ok, annual: ann.effStar }));
if (fail.length) { console.error('FAIL', fail); process.exit(1); } else console.log('ok');
