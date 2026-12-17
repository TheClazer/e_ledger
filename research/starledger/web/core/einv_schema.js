// Checks an e-invoice against the mandatory fields, lengths and patterns of the NIC
// e-invoice schema v1.1, as listed in ClearTax's e-invoice object reference (read
// 16 Dec 2026): TranDtls, DocDtls, SellerDtls, BuyerDtls, ItemList, ValDtls, RefDtls,
// BchDtls, AttribDtls, plus the arithmetic the IRP validates (TotAmt, AssAmt,
// TotItemVal, IGST for inter-state, CGST + SGST for intra-state).
// What it cannot check: that a GSTIN, HSN code or PIN exists in the GST masters.

// One PIN per state code (the state capital's head post office), so a demo address
// passes the "PIN must match the state" rule. Placeholder addresses, not real premises.
export const STATE = {
  '01': ['Jammu and Kashmir', 180001], '02': ['Himachal Pradesh', 171001], '03': ['Punjab', 141001],
  '04': ['Chandigarh', 160017], '05': ['Uttarakhand', 248001], '06': ['Haryana', 122001], '07': ['Delhi', 110001],
  '08': ['Rajasthan', 302001], '09': ['Uttar Pradesh', 226001], '10': ['Bihar', 800001], '18': ['Assam', 781001],
  '19': ['West Bengal', 700001], '20': ['Jharkhand', 834001], '21': ['Odisha', 751001], '22': ['Chhattisgarh', 492001],
  '23': ['Madhya Pradesh', 462001], '24': ['Gujarat', 380001], '26': ['Dadra and Nagar Haveli and Daman and Diu', 396230],
  '27': ['Maharashtra', 400001], '29': ['Karnataka', 560001], '30': ['Goa', 403001], '32': ['Kerala', 695001],
  '33': ['Tamil Nadu', 600001], '34': ['Puducherry', 605001], '36': ['Telangana', 500001], '37': ['Andhra Pradesh', 520001],
  '38': ['Ladakh', 194101],
};
// PIN first digit by state code (India Post zones), for the state match check.
const PIN1 = { '01': '1', '02': '1', '03': '1', '04': '1', '05': '2', '06': '1', '07': '1', '08': '3', '09': '2', '10': '8',
  '18': '7', '19': '7', '20': '8', '21': '7', '22': '4', '23': '4', '24': '3', '26': '3', '27': '4', '29': '5', '30': '4',
  '32': '6', '33': '6', '34': '6', '36': '5', '37': '5', '38': '1' };

export function addrFor(stcd) {
  const s = STATE[String(stcd).padStart(2, '0')];
  return s ? { Addr1: 'Address withheld (demo)', Loc: s[0].slice(0, 50), Pin: s[1] } : { Addr1: 'Address withheld (demo)', Loc: 'Not a state (demo)', Pin: 999999 };
}

const R = {
  gstin: /^([0-9]{2}[0-9A-Z]{13})$/, gstinB: /^(([0-9]{2}[0-9A-Z]{13})|URP)$/, stcd: /^(?!0+$)([0-9]{1,2})$/,
  docNo: /^([a-zA-Z1-9]{1}[a-zA-Z0-9/-]{0,15})$/, dt: /^[0-3][0-9]\/[0-1][0-9]\/[2][0][1-2][0-9]$/,
  slno: /^[0-9]{1,6}$/, hsn: /^(?!0+$)([0-9]{4}|[0-9]{6}|[0-9]{8})$/, precNo: /^[1-9a-zA-Z]{1}[0-9a-zA-Z/-]{1,15}$/,
};
const str = (v, lo, hi) => typeof v === 'string' && v.length >= lo && v.length <= hi && !v.includes('"');
const num = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;
const close = (a, b) => Math.abs(a - b) <= 1;   // the IRP allows a rupee of rounding

export function schemaIssues(inv) {
  const out = [], bad = (path, msg) => out.push({ path, msg });
  const T = inv.TranDtls || {}, D = inv.DocDtls || {}, S = inv.SellerDtls || {}, B = inv.BuyerDtls || {}, V = inv.ValDtls || {};
  if (inv.Version !== '1.1') bad('Version', 'must be 1.1');
  if (T.TaxSch !== 'GST') bad('TranDtls.TaxSch', 'must be GST');
  if (!['B2B', 'SEZWP', 'SEZWOP', 'EXPWP', 'EXPWOP', 'DEXP'].includes(T.SupTyp)) bad('TranDtls.SupTyp', 'not an allowed supply type');
  if (!['INV', 'CRN', 'DBN'].includes(D.Typ)) bad('DocDtls.Typ', 'must be INV, CRN or DBN');
  if (!str(D.No, 1, 16) || !R.docNo.test(D.No)) bad('DocDtls.No', 'pattern or length');
  if (!str(D.Dt, 10, 10) || !R.dt.test(D.Dt)) bad('DocDtls.Dt', 'must be DD/MM/YYYY');
  for (const [P, who, gre] of [[S, 'SellerDtls', R.gstin], [B, 'BuyerDtls', R.gstinB]]) {
    if (typeof P.Gstin !== 'string' || !gre.test(P.Gstin)) bad(`${who}.Gstin`, 'not a 15-character GSTIN');
    if (!str(P.LglNm, 3, 100)) bad(`${who}.LglNm`, '3 to 100 characters, no double quotes');
    if (!str(P.Addr1, 1, 100)) bad(`${who}.Addr1`, 'missing or too long');
    if (!str(P.Loc, 3, who === 'SellerDtls' ? 50 : 100)) bad(`${who}.Loc`, 'missing or wrong length');
    if (!num(P.Pin, 100000, 999999)) bad(`${who}.Pin`, 'must be a 6-digit number');
    if (typeof P.Stcd !== 'string' || !R.stcd.test(P.Stcd)) bad(`${who}.Stcd`, 'state code pattern');
    else if (num(P.Pin, 100000, 999999) && PIN1[P.Stcd.padStart(2, '0')] && String(P.Pin)[0] !== PIN1[P.Stcd.padStart(2, '0')]) bad(`${who}.Pin`, 'does not match the state');
  }
  if (typeof S.Gstin === 'string' && R.gstin.test(S.Gstin) && S.Stcd && S.Gstin.slice(0, 2) !== S.Stcd.padStart(2, '0')) bad('SellerDtls.Stcd', 'must match the first two digits of the GSTIN');
  if (typeof B.Pos !== 'string' || !R.stcd.test(B.Pos)) bad('BuyerDtls.Pos', 'place of supply pattern');
  const items = inv.ItemList || [];
  if (items.length < 1 || items.length > 1000) bad('ItemList', '1 to 1000 items');
  const inter = S.Stcd && B.Pos && S.Stcd.padStart(2, '0') !== B.Pos.padStart(2, '0');
  let ass = 0, tot = 0, ig = 0, cg = 0, sg = 0;
  items.forEach((it, k) => {
    const p = `ItemList[${k}]`;
    if (typeof it.SlNo !== 'string' || !R.slno.test(it.SlNo)) bad(`${p}.SlNo`, 'pattern');
    if (!['Y', 'N'].includes(it.IsServc)) bad(`${p}.IsServc`, 'Y or N');
    if (typeof it.HsnCd !== 'string' || !R.hsn.test(it.HsnCd)) bad(`${p}.HsnCd`, 'pattern');
    if (it.IsServc === 'N') { if (!num(it.Qty, 0, 1e12)) bad(`${p}.Qty`, 'required for goods'); if (!str(it.Unit, 3, 8)) bad(`${p}.Unit`, 'required for goods, 3 to 8 characters'); }
    for (const f of ['UnitPrice', 'TotAmt', 'AssAmt', 'GstRt', 'TotItemVal']) if (!num(it[f], 0, 999999999999.999)) bad(`${p}.${f}`, 'missing or out of range');
    if (num(it.UnitPrice, 0, 1e13) && num(it.TotAmt, 0, 1e13) && !close(it.TotAmt, it.UnitPrice * it.Qty)) bad(`${p}.TotAmt`, 'must equal UnitPrice x Qty');
    if (num(it.TotAmt, 0, 1e13) && num(it.AssAmt, 0, 1e13) && !close(it.AssAmt, it.TotAmt - (it.Discount || 0))) bad(`${p}.AssAmt`, 'must equal TotAmt minus discount');
    const tax = (it.IgstAmt || 0) + (it.CgstAmt || 0) + (it.SgstAmt || 0) + (it.CesAmt || 0) + (it.OthChrg || 0);
    if (num(it.TotItemVal, 0, 1e13) && !close(it.TotItemVal, (it.AssAmt || 0) + tax)) bad(`${p}.TotItemVal`, 'must equal AssAmt plus taxes and charges');
    if (it.AssAmt > 0 && it.GstRt > 0) {
      if (inter && !close(it.IgstAmt || 0, it.AssAmt * it.GstRt / 100)) bad(`${p}.IgstAmt`, 'inter-state supply needs IGST at GstRt');
      if (!inter && !close((it.CgstAmt || 0) + (it.SgstAmt || 0), it.AssAmt * it.GstRt / 100)) bad(`${p}.CgstAmt`, 'intra-state supply needs CGST + SGST at GstRt');
    }
    if (it.BchDtls && !str(it.BchDtls.Nm, 3, 20)) bad(`${p}.BchDtls.Nm`, '3 to 20 characters');
    for (const a of it.AttribDtls || []) if (!str(a.Nm, 1, 100) || !str(a.Val, 1, 100)) bad(`${p}.AttribDtls`, `${a.Nm}: 1 to 100 characters each, no double quotes`);
    ass += it.AssAmt || 0; tot += it.TotItemVal || 0; ig += it.IgstAmt || 0; cg += it.CgstAmt || 0; sg += it.SgstAmt || 0;
  });
  if (!num(V.AssVal, 0, 99999999999999.99) || !close(V.AssVal, ass)) bad('ValDtls.AssVal', 'must equal the items\' assessable value');
  if (!num(V.TotInvVal, 0, 99999999999999.99) || !close(V.TotInvVal, tot - (V.Discount || 0) + (V.OthChrg || 0) + (V.RndOffAmt || 0))) bad('ValDtls.TotInvVal', 'must equal the items\' total value');
  if (!close(V.IgstVal || 0, ig) || !close(V.CgstVal || 0, cg) || !close(V.SgstVal || 0, sg)) bad('ValDtls', 'tax totals must match the items');
  // Ship-to rule for e-way bills generated from an IRN (GSTN advisory of 17 Jun 2026, from 1 Aug 2026):
  // when ship-to details are given, the ship-to GSTIN is required ('URP' if unregistered), must differ
  // from the bill-to GSTIN, and its state must match the GSTIN and the PIN.
  const SH = inv.ShipDtls;
  if (SH) {
    if (typeof SH.Gstin !== 'string' || !R.gstinB.test(SH.Gstin)) bad('ShipDtls.Gstin', 'required when ship-to is given (URP if unregistered)');
    else if (SH.Gstin !== 'URP' && SH.Gstin === B.Gstin) bad('ShipDtls.Gstin', 'must differ from the bill-to GSTIN');
    if (!str(SH.LglNm, 3, 100)) bad('ShipDtls.LglNm', '3 to 100 characters');
    if (!str(SH.Addr1, 1, 100)) bad('ShipDtls.Addr1', 'missing or too long');
    if (!str(SH.Loc, 3, 100)) bad('ShipDtls.Loc', 'missing or wrong length');
    if (typeof SH.Stcd !== 'string' || !R.stcd.test(SH.Stcd)) bad('ShipDtls.Stcd', 'state code pattern');
    else {
      if (!num(SH.Pin, 100000, 999999) || (PIN1[SH.Stcd.padStart(2, '0')] && String(SH.Pin)[0] !== PIN1[SH.Stcd.padStart(2, '0')])) bad('ShipDtls.Pin', 'must be a 6-digit PIN in the ship-to state');
      if (typeof SH.Gstin === 'string' && R.gstin.test(SH.Gstin) && SH.Gstin.slice(0, 2) !== SH.Stcd.padStart(2, '0')) bad('ShipDtls.Stcd', 'must match the first two digits of the GSTIN');
    }
  }
  for (const [k, pd] of ((inv.RefDtls || {}).PrecDocDtls || []).entries()) {
    if (!str(pd.InvNo, 1, 16) || !R.precNo.test(pd.InvNo)) bad(`RefDtls.PrecDocDtls[${k}].InvNo`, 'pattern');
    if (!str(pd.InvDt, 10, 10) || !R.dt.test(pd.InvDt)) bad(`RefDtls.PrecDocDtls[${k}].InvDt`, 'DD/MM/YYYY');
  }
  return out;
}
