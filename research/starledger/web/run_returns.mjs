// Returns and cancellations on the 300 fuzz networks: honest ones must raise no alarm,
// and green tonnes counted by buyers must not grow when returned steel is resold.
import fs from 'fs';
import { buildNetwork, closeIssues, rng } from './core/fuzz.js';
import { creditNote, cancelIrn, returnedT } from './core/returns.js';
const rows = JSON.parse(fs.readFileSync(new URL('./data/plants.json', import.meta.url)));
const N = +process.argv[2] || 300;
const pick = (r, a) => a[Math.floor(r() * a.length)];
const res = { networks: 0, honest: { creditNotes: 0, returnedT: 0, cancels: 0, resales: 0, falseAlarms: 0, buyerNaiveT: 0, buyerNetT: 0 },
  cheats: { overReturn: { label: 'Credit note for more than the buyer still holds (forged into the record)', runs: 0, caught: 0 },
            greener: { label: 'Returned lot made greener before resale', runs: 0, caughtAtPurchase: 0, caughtAtAudit: 0 },
            cancelledUsed: { label: 'Buyer presents an invoice the seller cancelled', runs: 0, caught: 0 },
            cancelLate: { label: 'Cancel after 24 hours, or after the buyer used part', runs: 0, refused: 0 } } };
const held = (L, irn) => { const r = L.invoices.get(irn), C = L.lots.get(r.lot); return C.t - C.spent; };
for (let s = 1; s <= N; s++) {
  const net = buildNetwork(rows, s), { L, B } = net, r = rng(31 * s);
  res.networks++;
  const sales = [...L.invoices.entries()].filter(([, x]) => x.inv.DocDtls.Typ === 'INV');
  // honest returns: up to 5 invoices, 10 to 60% of what the buyer still holds, resold to a project buyer
  for (const [irn] of sales.filter(([i]) => held(L, i) > 20).sort(() => r() - 0.5).slice(0, 5)) {
    const t = held(L, irn) * (0.1 + 0.5 * r());
    const { lot } = creditNote(L, irn, t); res.honest.creditNotes++; res.honest.returnedT += t;
    L.invoice(lot.id, pick(r, B), t); res.honest.resales++;
  }
  // honest cancellations: up to 2 untouched invoices, re-invoiced to another buyer
  for (const [irn] of sales.filter(([i]) => { const C = L.lots.get(L.invoices.get(i).lot); return C.spent === 0 && C.t > 5; }).slice(0, 2)) {
    const { lot } = cancelIrn(L, irn, { hoursSince: 2 }); res.honest.cancels++;
    L.invoice(lot.id, pick(r, B), lot.t); res.honest.resales++;
  }
  const alarms = L.audit().filter(i => i.code !== 'CNL').concat(closeIssues(L));
  if (alarms.length) { res.honest.falseAlarms++; if (res.honest.falseAlarms < 3) console.log('FA', s, alarms.slice(0, 2)); }
  // what project buyers may count: invoice quantity vs quantity net of credit notes (cancelled invoices count 0)
  for (const [irn, x] of L.invoices) {
    if (x.inv.DocDtls.Typ !== 'INV' || L.plants.get(L.lots.get(x.lot).owner)?.role !== 'buyer') continue;
    const q = +x.inv.ItemList[0].Qty; res.honest.buyerNaiveT += q;
    res.honest.buyerNetT += L.cancelled?.has(irn) ? 0 : q - returnedT(L, irn);
  }
  // cheats, each on a fresh copy of the same network
  { const { L } = buildNetwork(rows, s);   // forged over-return
    const c = [...L.invoices.entries()].filter(([, x]) => { const C = L.lots.get(x.lot); return C.spent > 1 && C.t - C.spent > 1; });
    if (c.length) { const [irn, x] = pick(r, c), C = L.lots.get(x.lot); res.cheats.overReturn.runs++;
      const want = C.t - C.spent + 0.5 * C.spent, saved = C.spent; C.spent = 0; creditNote(L, irn, want); C.spent = saved + want;
      if (L.audit().some(i => i.code === 'MASS')) res.cheats.overReturn.caught++; } }
  { const { L, B } = buildNetwork(rows, s);   // greener returned lot
    const c = [...L.invoices.keys()].filter(i => held(L, i) > 20);
    if (c.length) { const irn = pick(r, c), { lot } = creditNote(L, irn, held(L, irn) * 0.5); res.cheats.greener.runs++;
      lot.I *= 0.8; lot.hash = L.rehash(lot);
      const { inv } = L.invoice(lot.id, pick(r, B), lot.t);
      if (!L.verifyInvoice(inv).ok) res.cheats.greener.caughtAtPurchase++;
      if (L.audit().length) res.cheats.greener.caughtAtAudit++; } }
  { const { L, B } = buildNetwork(rows, s);   // cancelled invoice presented, and late or used cancels
    const c = [...L.invoices.keys()].filter(i => { const C = L.lots.get(L.invoices.get(i).lot); return C.spent === 0 && C.t > 5; });
    if (c.length) { const irn = c[0], inv = L.invoices.get(irn).inv; cancelIrn(L, irn, { hoursSince: 1 }); res.cheats.cancelledUsed.runs++;
      if (L.verifyInvoice(inv).issues.some(i => i.code === 'CNL')) res.cheats.cancelledUsed.caught++; }
    const late = [...L.invoices.keys()].filter(i => !L.cancelled?.has(i) && L.invoices.get(i).inv.DocDtls.Typ === 'INV');
    if (late.length) { const irn = pick(r, late), C = L.lots.get(L.invoices.get(irn).lot); res.cheats.cancelLate.runs++;
      try { cancelIrn(L, irn, { hoursSince: C.spent > 0 ? 2 : 30 }); } catch (e) { res.cheats.cancelLate.refused++; } } }
}
const h = res.honest; h.returnedT = Math.round(h.returnedT); h.buyerNaiveT = Math.round(h.buyerNaiveT); h.buyerNetT = Math.round(h.buyerNetT);
h.overCountIfInvoicesAlone = h.buyerNaiveT - h.buyerNetT;
console.log(JSON.stringify(res, null, 1));
fs.writeFileSync(new URL('../results/returns.json', import.meta.url), JSON.stringify({ generated: '2026-12-16', ...res }, null, 1));
