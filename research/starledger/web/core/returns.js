// Returns and cancellations, the two ways a sale is undone under GST e-invoicing.
//  - Cancellation: the IRP lets the supplier cancel an IRN within 24 hours of generation,
//    for the whole invoice only (no partial cancel), and not while its e-way bill is active;
//    after that the IRN stands at the IRP (ClearTax, e-invoice amendment and cancellation page).
//  - Credit note: goods sent back later (quality rejection, short or excess supply) are
//    documented by a credit note, itself reported to the IRP (DocDtls.Typ 'CRN'), quoting
//    the original invoice.
// Rule used here: carbon follows the physical steel. Returned tonnes come back to the
// seller as a new lot with the same intensity and basis, linked by hash to the buyer's
// lot; the mill's pool is not credited, so a green allocation cannot be freed by a
// return and handed out again. The buyer's lot keeps its full tonnes in the record but
// the returned part is consumed by the return event, so what the buyer still holds, and
// may still count as green, is the invoice quantity minus what went back.
import { sha256 } from './sha256.js';
import { canon2 } from './ledger.js';
const TOL = 1e-6;

function giveBack(L, rec, t, date, why) {
  const C = L.lots.get(rec.lot);
  if (!(t > 0)) throw new Error('nothing to return');
  if (C.spent + t > C.t + TOL) throw new Error(`the buyer holds only ${(C.t - C.spent).toFixed(1)} t of lot ${C.id}; the rest was already used, sold or returned`);
  const sale = L.events.get(C.event), seller = sale.reg;
  C.spent += t;
  const ev = { n: ++L.evN, id: L.id('EV'), kind: 'return', why, reg: C.owner, to: seller, date, ownC: 0, inputs: [{ lot: C.id, t }], outputs: [] };
  const R = L._lot({ id: L.id('L'), producer: C.producer, owner: seller, product: C.product, t, I: C.I, basis: C.basis,
    event: ev.id, parents: [{ id: C.id, hash: C.hash, t }] });
  C.children.push(R.id); ev.outputs.push({ lot: R.id, t, I: R.I }); L.events.set(ev.id, ev);
  return R;
}

// Credit note for t tonnes of the invoice `irn`, issued by the original supplier.
export function creditNote(L, irn, t, { date = '2026-12-16', why = 'quality rejection' } = {}) {
  const rec = L.invoices.get(irn);
  if (!rec) throw new Error('IRN not in the record');
  if (rec.inv.DocDtls.Typ !== 'INV') throw new Error('a credit note can only refer to an invoice');
  if (L.cancelled && L.cancelled.has(irn)) throw new Error('this invoice was cancelled; nothing to return');
  const R = giveBack(L, rec, t, date, why), inv0 = rec.inv, it0 = inv0.ItemList[0];
  L.crnSeq = (L.crnSeq || 0) + 1;
  const no = `CN/${String(L.crnSeq).padStart(5, '0')}`, f = t / +it0.Qty, r6 = x => Math.round(x * 1e6) / 1e6;
  const doc = {
    Version: '1.1', TranDtls: { ...inv0.TranDtls },
    DocDtls: { Typ: 'CRN', No: no, Dt: date.split('-').reverse().join('/') },
    SellerDtls: { ...inv0.SellerDtls }, BuyerDtls: { ...inv0.BuyerDtls },
    ItemList: [{ ...it0, Qty: r6(t), TotAmt: r6(it0.TotAmt * f), AssAmt: r6(it0.AssAmt * f), TotItemVal: r6(it0.TotItemVal * f),
      ...Object.fromEntries(['IgstAmt', 'CgstAmt', 'SgstAmt'].filter(k => k in it0).map(k => [k, r6(it0[k] * f)])),
      BchDtls: { Nm: R.id },
      AttribDtls: it0.AttribDtls.map(a => a.Nm === 'EMB-LOT-HASH' ? { Nm: a.Nm, Val: R.hash } : { ...a }) }],
    RefDtls: { PrecDocDtls: [{ InvNo: inv0.DocDtls.No, InvDt: inv0.DocDtls.Dt }] },
    ValDtls: Object.fromEntries(Object.entries(inv0.ValDtls).map(([k, v]) => [k, r6(v * f)])),
  };
  doc.Irn = sha256(`${inv0.SellerDtls.Gstin}2026-27CRN${no}`);
  L.invoices.set(doc.Irn, { inv: doc, lot: R.id, sig: sha256(canon2(doc)), of: irn });
  return { doc, lot: R };
}

// IRN cancellation: only within 24 hours and only while the buyer has used none of it.
export function cancelIrn(L, irn, { hoursSince = 0, ewbActive = false, date = '2026-12-16' } = {}) {
  const rec = L.invoices.get(irn);
  if (!rec) throw new Error('IRN not in the record');
  if (hoursSince > 24) throw new Error('the IRP allows cancellation only within 24 hours of the IRN; use a credit note');
  if (ewbActive) throw new Error('the IRP refuses to cancel an IRN while its e-way bill is active');
  if (L.cancelled && L.cancelled.has(irn)) throw new Error('already cancelled');
  const C = L.lots.get(rec.lot);
  if (C.spent > TOL) throw new Error('the buyer has already used or sold part of this lot; use a credit note');
  const R = giveBack(L, rec, C.t, date, 'IRN cancelled');
  if (!L.cancelled) L.cancelled = new Set();
  L.cancelled.add(irn);
  return { lot: R };
}

// Tonnes of an invoice that went back to the seller, read from the record (not a stored total).
export function returnedT(L, irn) {
  const rec = L.invoices.get(irn); if (!rec) return 0;
  let s = 0;
  for (const ev of L.events.values()) if (ev.kind === 'return') for (const x of ev.inputs) if (x.lot === rec.lot) s += x.t;
  return s;
}
