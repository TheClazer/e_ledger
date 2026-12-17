// Imported coil: enters on a bill of entry, carries a verified or declared value,
// flows through a coater on the unchanged process/invoice code.
import { Ledger, UNDECIDED, starText, starOf } from './core/ledger.js';
import fs from 'node:fs';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
const gstin = st => `${st}AAAAA${String(Math.random()).slice(2, 6)}A1Z5`;
function world() {
  const L = new Ledger();
  L.addPlant({ reg: 'MILL', name: 'Mill', gei: 2.27, annualOutput: 1e6, pool: true, stcd: '24', gstin: '24AAAAA0001A1Z5' });
  L.addPlant({ reg: 'COAT', name: 'Coater', gei: 0.15, annualOutput: 5e5, stcd: '27', gstin: '27AAAAA0002A1Z5' });
  L.addPlant({ reg: 'OTHER', name: 'Other importer', gei: 0.12, annualOutput: 5e5, stcd: '27', gstin: '27AAAAA0004A1Z5' });
  L.addPlant({ reg: 'BUY', name: 'Buyer', gei: 0, annualOutput: 0, stcd: '29', gstin: '29AAAAA0003A1Z5' });
  L.addBillOfEntry({ no: 'BE1', importer: 'COAT', t: 1050, hsn: '72083990', origin: 'KR' });
  L.addBillOfEntry({ no: 'BE2', importer: 'COAT', t: 1050, hsn: '72083990', origin: 'CN' });
  return L;
}
const res = {};
// 1. verified import: carbon adds up, star is decided
{ const L = world(); const imp = L.importLot('COAT', 'HR coil', 1050, { boe: 'BE1', I: 1.9, ref: 'EPD-S-P-00001' });
  const [gi] = L.process('COAT', [{ lot: imp.id, t: 1050 }], [{ product: 'GI coil', t: 1000 }]);
  const { inv } = L.invoice(gi.id, 'BUY', 1000, { hsn: '72104900' });
  const v = L.verifyInvoice(inv); const want = 0.15 + 1.05 * 1.9;
  ok(v.ok && Math.abs(v.I - want) < 1e-9 && v.star === starOf(want), 'verified import passes with I = own + 1.05 x import');
  ok(inv.ItemList[0].AttribDtls.find(a => a.Nm === 'EMB-BASIS').Val === 'batch-average', 'basis on coater invoice');
  res.verified = { I: +v.I.toFixed(4), star: starText(v.star), ok: v.ok }; }
// 2. declared import: passes, but star is undecided
{ const L = world(); const imp = L.importLot('COAT', 'HR coil', 1050, { boe: 'BE1', I: 1.5 });
  const [gi] = L.process('COAT', [{ lot: imp.id, t: 1050 }], [{ product: 'GI coil', t: 1000 }]);
  const { inv } = L.invoice(gi.id, 'BUY', 1000);
  const v = L.verifyInvoice(inv), s = inv.ItemList[0].AttribDtls.find(a => a.Nm === 'GST-TAXONOMY-STAR').Val;
  ok(v.ok && s === UNDECIDED && L.verify(gi.id).undecided && L.verify(gi.id).star === null, 'declared import: valid, star undecided');
  res.declared = { I: +v.I.toFixed(4), starField: s, ok: v.ok }; }
// 3. mixed batch: domestic coil + declared import -> undecided; domestic only -> decided
{ const L = world(); const m = L.makeFromPool('MILL', 'HR coil', 525); const { lot: mc } = L.invoice(m.id, 'COAT', 525);
  const imp = L.importLot('COAT', 'HR coil', 525, { boe: 'BE1', I: 1.5 });
  const [a, b] = L.process('COAT', [{ lot: mc.id, t: 525 }, { lot: imp.id, t: 525 }], [{ product: 'GI coil', t: 500 }, { product: 'GI coil', t: 500 }]);
  const { inv } = L.invoice(a.id, 'BUY', 500); const v = L.verifyInvoice(inv);
  ok(v.ok && L.verify(a.id).undecided, 'mixed batch with declared import is undecided');
  const want = 0.15 + 1.05 * (2.27 + 1.5) / 2; ok(Math.abs(v.I - want) < 1e-9, 'mixed batch carbon conserved');
  res.mixed = { I: +v.I.toFixed(4), undecided: true }; }
// 4. cheats
const cheats = {};
{ const L = world(); let t = false; try { L.importLot('COAT', 'HR coil', 10, { boe: 'NOPE', I: 1 }); } catch { t = true; } cheats.unknownBill = t; }
{ const L = world(); let t = false; try { L.importLot('OTHER', 'HR coil', 10, { boe: 'BE1', I: 1 }); } catch { t = true; } cheats.someoneElsesBill = t; }
{ const L = world(); L.importLot('COAT', 'HR coil', 1000, { boe: 'BE1', I: 1 }); let t = false; try { L.importLot('COAT', 'HR coil', 100, { boe: 'BE1', I: 1 }); } catch { t = true; } cheats.overdrawBill = t; }
// same cheats injected straight into the record (bypassing the API): the buyer's check must catch them
function inject(L, reg, boe, t, I) {
  const ev = { n: ++L.evN, id: L.id('EV'), kind: 'import', reg, boe, ownC: 0, inputs: [], outputs: [] };
  const lot = L._lot({ id: L.id('L'), producer: reg, owner: reg, product: 'HR coil', t, I, basis: 'import-verified:FAKE', event: ev.id, parents: [] });
  ev.outputs.push({ lot: lot.id, t, I }); L.events.set(ev.id, ev); return lot;
}
const caught = (L, lot, prod = 'COAT') => { const [g] = L.process(prod, [{ lot: lot.id, t: lot.t }], [{ product: 'GI coil', t: lot.t / 1.05 }]);
  const { inv } = L.invoice(g.id, 'BUY', g.t); const v = L.verifyInvoice(inv); return !v.ok && v.issues.some(i => i.code === 'BOE'); };
{ const L = world(); cheats.injectedUnknownBill = caught(L, inject(L, 'COAT', 'GHOST', 1050, 1.2)); }
{ const L = world(); cheats.injectedSomeoneElsesBill = caught(L, inject(L, 'OTHER', 'BE1', 1050, 1.2), 'OTHER'); }
{ const L = world(); L.importLot('COAT', 'HR coil', 1050, { boe: 'BE2', I: 2.0 }); cheats.injectedOverdraw = caught(L, inject(L, 'COAT', 'BE2', 1050, 1.0)); }
// a seller writing a star on an undecided product
{ const L = world(); const imp = L.importLot('COAT', 'HR coil', 1050, { boe: 'BE1', I: 1.0 });
  const [g] = L.process('COAT', [{ lot: imp.id, t: 1050 }], [{ product: 'GI coil', t: 1000 }]);
  const { inv } = L.invoice(g.id, 'BUY', 1000, { report: { starText: '5-star' } }); const v = L.verifyInvoice(inv);
  cheats.starOnUndecided = !v.ok && v.issues.some(i => i.code === 'STAR'); }
// a coater upgrading a declared import to "verified" after the sale
{ const L = world(); const imp = L.importLot('COAT', 'HR coil', 1050, { boe: 'BE1', I: 1.0 });
  const [g] = L.process('COAT', [{ lot: imp.id, t: 1050 }], [{ product: 'GI coil', t: 1000 }]);
  const { inv } = L.invoice(g.id, 'BUY', 1000); L.lots.get(imp.id).basis = 'import-verified:LATER';
  const v = L.verifyInvoice(inv); cheats.basisEditedLater = !v.ok && v.issues.some(i => i.code === 'HASH'); }
for (const [k, v] of Object.entries(cheats)) ok(v, `cheat caught: ${k}`);
res.cheats = cheats; res.cheatsCaught = Object.values(cheats).filter(Boolean).length; res.cheatsTried = Object.keys(cheats).length;
fs.writeFileSync(new URL('../results/imports.json', import.meta.url), JSON.stringify(res, null, 1));
console.log(JSON.stringify(res)); if (fail) { console.log(fail, 'failures'); process.exit(1); } console.log('imports ok');
