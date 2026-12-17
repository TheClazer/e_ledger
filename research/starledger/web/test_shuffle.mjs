// Moving carbon between buyers: the residual rule cannot stop a mill pushing carbon onto buyers
// who don't check, but every tonne of it is on a signed invoice and the year close reports it.
import { Ledger, starText, starOf } from './core/ledger.js';
import fs from 'node:fs';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
const L = new Ledger();
L.addPlant({ reg: 'MILL', name: 'Mill', gei: 2.27, annualOutput: 1e6, pool: true, stcd: '24', gstin: '24AAAAA0001A1Z5' });
L.addPlant({ reg: 'EXP', name: 'Buyer that checks', gei: 0, annualOutput: 0, stcd: '29', gstin: '29AAAAA0003A1Z5' });
L.addPlant({ reg: 'DOM', name: 'Buyer that does not', gei: 0, annualOutput: 0, stcd: '27', gstin: '27AAAAA0004A1Z5' });
// The mill wants 300,000 t rated 4-star (1.95) for a buyer who checks.
const green = L.makeFromPool('MILL', 'HR coil', 300000, 1.95); L.invoice(green.id, 'EXP', 300000);
const plainI = L.shadow('MILL');
for (let i = 0; i < 7; i++) { const lot = L.makeFromPool('MILL', 'HR coil', 100000); L.invoice(lot.id, 'DOM', 100000); }
const yc = L.yearClose('MILL');
ok(L.audit().length === 0, 'legal under mass balance: audit clean');
ok(Math.abs(yc.shiftedC - (2.27 - 1.95) * 300000) < 1e-3, 'carbon pushed onto other buyers equals the green lot\'s reduction');
ok(Math.abs(plainI - (2.27e6 - 1.95 * 3e5) / 7e5) < 1e-9, 'plain coil carries the residual');
const res = { gei: 2.27, greenT: 300000, greenI: 1.95, greenStar: starText(starOf(1.95)), plainT: 700000, plainI: +plainI.toFixed(4),
  shiftedC: Math.round(yc.shiftedC), aboveAvgT: yc.aboveAvgT, maxI: +yc.maxI.toFixed(4), minI: yc.minI, auditClean: L.audit().length === 0, fail };
fs.writeFileSync('../results/shuffle.json', JSON.stringify(res, null, 1));
console.log(JSON.stringify(res));
if (fail) process.exit(1);
