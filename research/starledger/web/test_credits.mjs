// CCTS credits vs green-steel claims: the same below-target reduction must not be sold twice.
// Credits = (target GEI - achieved GEI) x output (BEE Detailed Procedure v1.0, Jul 2024, Sec 8 cl 1(i)).
import { Ledger, starText, starOf } from './core/ledger.js';
import fs from 'node:fs';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
const OUT = 1e6, TARGET = 2.1695, ACH = 2.05;          // Hazira's 2026-27 target; an achieved GEI below it
const CREDITS = (TARGET - ACH) * OUT;                   // 119,500 t CO2e
function world(creditsSold = 0) {
  const L = new Ledger();
  L.addPlant({ reg: 'MILL', name: 'Mill', gei: ACH, annualOutput: OUT, pool: true, creditsSold, stcd: '24', gstin: '24AAAAA0001A1Z5' });
  L.addPlant({ reg: 'BUY', name: 'Buyer', gei: 0, annualOutput: 0, stcd: '29', gstin: '29AAAAA0003A1Z5' });
  return L;
}
const res = { target: TARGET, achieved: ACH, credits: Math.round(CREDITS) };
// 1. no credits sold: plain steel carries the achieved GEI
{ const L = world(); res.noCredits = +L.shadow('MILL').toFixed(4); ok(Math.abs(L.shadow('MILL') - ACH) < 1e-9, 'shadow = achieved'); }
// 2. all credits sold, declared up front: plain steel carries the target, so the reduction is counted once
{ const L = world(CREDITS); const s = L.shadow('MILL');
  ok(Math.abs(s - TARGET) < 1e-9, 'all credits sold -> shadow = target');
  const g = L.makeFromPool('MILL', 'HR coil', 200000, 1.9);   // a green lot still allowed
  const rest = L.shadow('MILL');
  const lot = L.makeFromPool('MILL', 'HR coil', 1000);
  const { inv } = L.invoice(lot.id, 'BUY', 1000); const v = L.verifyInvoice(inv);
  ok(v.ok, 'invoice from a credit-selling mill passes');
  res.allSold = { shadow: +s.toFixed(4), greenLotT: 200000, greenI: 1.9, restI: +rest.toFixed(4), restStar: starText(starOf(rest)), ok: v.ok }; }
// 3. half sold: halfway
{ const L = world(CREDITS / 2); res.halfSold = +L.shadow('MILL').toFixed(4); }
// 4. late claim: the mill sold its whole year at the achieved GEI, then sold the credits as well.
//    Replaying the pool with the credits added shows the double claim.
{ const L = world(); const lots = [];
  for (let i = 0; i < 4; i++) lots.push(L.makeFromPool('MILL', 'HR coil', OUT / 4));
  ok(L.audit().length === 0, 'clean before credits');
  L.plants.get('MILL').creditsSold = CREDITS;
  const issues = L.audit(); ok(issues.some(i => i.code === 'POOL'), 'double claim caught at replay');
  res.lateClaim = { caught: issues.some(i => i.code === 'POOL'), issues: issues.length, firstMsg: (issues[0] || {}).msg }; }
// 5. late claim with steel left: the rest of the year absorbs it, and no lot already sold changes
{ const L = world(); L.makeFromPool('MILL', 'HR coil', OUT / 2);
  L.plants.get('MILL').creditsSold = CREDITS; L.pools.delete('MILL');
  // the pool is rebuilt from the record so the remaining half carries the sold reduction
  const X = L.index(); const yc = L.yearClose('MILL', X);
  res.lateWithRoom = { leftT: yc.leftT, leftI: +yc.leftI.toFixed(4) };
  ok(Math.abs(yc.leftI - (ACH + CREDITS / (OUT / 2))) < 1e-9, 'remaining half carries achieved + credits / remaining tonnes'); }
res.fail = fail;
fs.writeFileSync('../results/credits.json', JSON.stringify(res, null, 1));
console.log(JSON.stringify(res));
if (fail) process.exit(1);
