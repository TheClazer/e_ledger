// GST e-invoice (INV-01 JSON, schema version 1.1 field names) for steel sales between ledger firms.
// The bridge reads these files from an ERP export folder; nothing here talks to the real IRP.
import { irnOf, fieldOf } from './sys.mjs';

const CP = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
// GSTIN check character (mod-36 scheme used by the GST network).
export function gstinCheck(first14) {
  let factor = 2, sum = 0;
  for (let i = first14.length - 1; i >= 0; i--) {
    let d = factor * CP.indexOf(first14[i]); factor = factor === 2 ? 1 : 2;
    sum += Math.floor(d / 36) + (d % 36);
  }
  return CP[(36 - (sum % 36)) % 36];
}
export const validGstin = g => /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g) && gstinCheck(g.slice(0, 14)) === g[14];
export const makeGstin = (state, pan) => { const b = `${state}${pan}1Z`; return b + gstinCheck(b); };

// Ledger product code <-> HSN. The bridge maps on the first four digits (the CBAM CN heading).
export const HSN = { 1: '72083890', 2: '72104900', 3: '72142090', 4: '72071900' };
export const productOfHsn = h => ({ '7208': 1, '7210': 2, '7214': 3, '7207': 4 })[String(h).slice(0, 4)] || null;
const NAME = { 1: 'Hot-rolled steel coil', 2: 'Galvanised steel coil', 3: 'TMT bars', 4: 'Steel semis' };

export function today() { const d = new Date(); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`; }

export function buildInvoice({ seller, buyer, docNo, product, tonnes, priceInrPerT, date = today(), poNo }) {
  const ass = Math.round(tonnes * priceInrPerT * 100) / 100, igst = Math.round(ass * 0.18 * 100) / 100;
  const inter = seller.stcd !== buyer.stcd;
  return {
    Version: '1.1',
    TranDtls: { TaxSch: 'GST', SupTyp: 'B2B', RegRev: 'N', IgstOnIntra: 'N' },
    DocDtls: { Typ: 'INV', No: docNo, Dt: date },
    SellerDtls: { Gstin: seller.gstin, LglNm: seller.name, Addr1: seller.addr, Loc: seller.loc, Pin: seller.pin, Stcd: seller.stcd },
    BuyerDtls: { Gstin: buyer.gstin, LglNm: buyer.name, Pos: buyer.stcd, Addr1: buyer.addr, Loc: buyer.loc, Pin: buyer.pin, Stcd: buyer.stcd },
    ItemList: [{ SlNo: '1', PrdDesc: NAME[product], IsServc: 'N', HsnCd: HSN[product], Qty: tonnes, Unit: 'MTS',
      UnitPrice: priceInrPerT, TotAmt: ass, AssAmt: ass, GstRt: 18,
      IgstAmt: inter ? igst : 0, CgstAmt: inter ? 0 : igst / 2, SgstAmt: inter ? 0 : igst / 2, TotItemVal: ass + igst }],
    ValDtls: { AssVal: ass, IgstVal: inter ? igst : 0, CgstVal: inter ? 0 : igst / 2, SgstVal: inter ? 0 : igst / 2, TotInvVal: ass + igst },
    ...(poNo ? { RefDtls: { PrecDocDtls: [{ InvNo: poNo, InvDt: date }] } } : {}),
  };
}

// What the bridge needs from an invoice, with every check a real export would fail on.
export function readInvoice(inv) {
  const err = m => { throw new Error(m); };
  if (!inv || inv.Version !== '1.1') err('not an e-invoice JSON (Version 1.1 expected)');
  if (inv.DocDtls?.Typ !== 'INV') err('only tax invoices (Typ INV) move lots');
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(inv.DocDtls?.Dt || '')) err('invoice date must be dd/mm/yyyy');
  if (!/^[A-Za-z0-9/-]{1,16}$/.test(inv.DocDtls?.No || '')) err('invoice number must be 1 to 16 letters, digits, / or -');
  for (const [w, g] of [['seller', inv.SellerDtls?.Gstin], ['buyer', inv.BuyerDtls?.Gstin]]) if (!validGstin(g || '')) err(`${w} GSTIN ${g} fails the GSTIN check`);
  const items = inv.ItemList || [];
  if (items.length !== 1) err('one steel line per invoice in this version');
  const it = items[0], product = productOfHsn(it.HsnCd);
  if (!product) err(`HSN ${it.HsnCd} is not a steel heading the ledger carries`);
  if (it.Unit !== 'MTS') err(`quantity unit ${it.Unit}: steel must be invoiced in MTS (metric tonnes)`);
  if (!(it.Qty > 0)) err('quantity must be above zero');
  const irn = irnOf(inv);
  return { seller: inv.SellerDtls.Gstin, buyer: inv.BuyerDtls.Gstin, docNo: inv.DocDtls.No, date: inv.DocDtls.Dt,
    product, tonnes: +it.Qty, irn, invoiceHash: fieldOf(irn) };
}
