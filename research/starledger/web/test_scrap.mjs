// Melt shop on bought scrap and DRI. From 1 Jan 2027 its reverse-charge self-invoices for scrap from
// unregistered dealers get an IRN (Notification 04/2026-Central Tax, recipients above Rs 5 crore), and
// scrap from registered dealers and DRI from DRI units already come on e-invoices. So its whole charge is
// on the invoice portal and its virgin share can be read from records, not asked for.
// Plant numbers are illustrative: melt shop own 0.50, DRI unit 2.61 (median of secondary DRI rows).
import fs from 'node:fs';
import { Ledger, starOf, starText, UNDECIDED } from './core/ledger.js';
import { Log, disclose, checkBundle } from './core/disclose.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
const P = (L, reg, gei, pool = false) => L.addPlant({ reg, name: reg, gei, annualOutput: 1e6, pool, gstin: `27PLACE${reg.padEnd(6, 'X').slice(0, 6)}1Z5`, stcd: '27' });
function world() {
  const L = new Ledger();
  P(L, 'DRI', 2.61, true); P(L, 'MELT', 0.50); P(L, 'MELT2', 0.45); P(L, 'COAT', 0.15); P(L, 'BUY', 0);
  L.addScrapDoc({ no: 'SELF-0001', recipient: 'MELT', t: 600, via: 'RCM self-invoice' });
  L.addScrapDoc({ no: 'DEALER-0001', recipient: 'MELT', t: 200, via: 'dealer e-invoice' });
  return L;
}
const res = {}, gaz = L => new Map([...L.plants.values()].map(p => [p.reg, { gei: p.gei, pool: !!p.pool, name: p.name }]));
// honest: 800 t scrap + 300 t DRI -> 1,000 t billet; virgin share read from the records
{ const L = world();
  const s1 = L.scrapLot('MELT', 600, { doc: 'SELF-0001' }), s2 = L.scrapLot('MELT', 200, { doc: 'DEALER-0001' });
  const d = L.invoice(L.makeFromPool('DRI', 'DRI', 300).id, 'MELT', 300, { hsn: '72031000' }).lot;
  const [b] = L.process('MELT', [{ lot: s1.id, t: 600 }, { lot: s2.id, t: 200 }, { lot: d.id, t: 300 }], [{ product: 'Billet', t: 1000 }]);
  const sale = L.invoice(b.id, 'BUY', 1000, { hsn: '72071190' }); const v = L.verifyInvoice(sale.inv);
  const want = 0.50 + 0.3 * 2.61; ok(v.ok && Math.abs(v.I - want) < 1e-9, 'melt shop carbon from records');
  const virgin = 300 / 1100; res.melt = { I: +v.I.toFixed(4), star: starText(v.star), virginShareOfCharge: +virgin.toFixed(3), ok: v.ok };
  const log = new Log().sync(L), bc = checkBundle(disclose(L, log, sale.inv.Irn ?? [...L.invoices.keys()].at(-1)), gaz(L), log.root());
  ok(bc.ok, 'buyer bundle check passes with scrap lots: ' + JSON.stringify(bc.issues)); res.melt.bundleOk = bc.ok; }
// imported coil in a disclosed bundle (verified and declared)
for (const verified of [true, false]) { const L = world();
  L.addBillOfEntry({ no: 'BE9', importer: 'COAT', t: 1050 });
  const imp = L.importLot('COAT', 'HR coil', 1050, { boe: 'BE9', I: 1.9, ref: verified ? 'REF' : null });
  const [g] = L.process('COAT', [{ lot: imp.id, t: 1050 }], [{ product: 'GI coil', t: 1000 }]);
  const sale = L.invoice(g.id, 'BUY', 1000); const log = new Log().sync(L);
  const bc = checkBundle(disclose(L, log, [...L.invoices.keys()].at(-1)), gaz(L), log.root());
  ok(bc.ok, `bundle check with ${verified ? 'verified' : 'declared'} import: ` + JSON.stringify(bc.issues));
  res[verified ? 'bundleVerifiedImport' : 'bundleDeclaredImport'] = bc.ok; }
// cheats
const refused = f => { try { f(); return false; } catch { return true; } };
const cheats = {};
{ const L = world(); cheats.noDocument = refused(() => L.scrapLot('MELT', 10, { doc: 'NOPE' })); }
{ const L = world(); cheats.someoneElsesDocument = refused(() => L.scrapLot('MELT2', 10, { doc: 'SELF-0001' })); }
{ const L = world(); L.scrapLot('MELT', 600, { doc: 'SELF-0001' }); cheats.overDocument = refused(() => L.scrapLot('MELT', 1, { doc: 'SELF-0001' })); }
// injected into the record, bypassing the API: hiding DRI as extra "scrap", or giving DRI-route steel a scrap label
function inject(L, reg, doc, t, I) {
  const ev = { n: ++L.evN, id: L.id('EV'), kind: 'scrap', reg, doc, ownC: 0, inputs: [], outputs: [] };
  const lot = L._lot({ id: L.id('L'), producer: reg, owner: reg, product: 'Scrap', t, I, basis: `scrap:${doc}`, event: ev.id, parents: [] });
  ev.outputs.push({ lot: lot.id, t, I }); L.events.set(ev.id, ev); return lot; }
const caught = (L, lot, reg = 'MELT') => { let b; try { [b] = L.process(reg, [{ lot: lot.id, t: lot.t }], [{ product: 'Billet', t: lot.t * 0.9 }]); } catch { return 'refused at the melt'; }
  const { inv } = L.invoice(b.id, 'BUY', b.t, { hsn: '72071190' }); const v = L.verifyInvoice(inv); return !v.ok && v.issues.some(i => i.code === 'SCRAP'); };
{ const L = world(); L.scrapLot('MELT', 600, { doc: 'SELF-0001' }); cheats.injectedOverDocument = caught(L, inject(L, 'MELT', 'SELF-0001', 500, 0)); }
{ const L = world(); cheats.injectedNoDocument = caught(L, inject(L, 'MELT', 'GHOST', 500, 0)); }
{ const L = world(); cheats.injectedOtherRecipient = caught(L, inject(L, 'MELT2', 'DEALER-0001', 100, 0), 'MELT2'); }
{ const L = world(); cheats.injectedNegativeScrap = !!caught(L, inject(L, 'MELT', 'DEALER-0001', 100, -0.5)); }
for (const [k, v] of Object.entries(cheats)) ok(v, 'cheat caught: ' + k);
res.cheats = cheats; res.cheatsCaught = Object.values(cheats).filter(Boolean).length; res.cheatsTried = Object.keys(cheats).length;
fs.writeFileSync(new URL('../results/scrap.json', import.meta.url), JSON.stringify(res, null, 1));
console.log(JSON.stringify(res)); if (fail) { console.log(fail, 'failures'); process.exit(1); } console.log('scrap ok');
