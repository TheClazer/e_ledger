// Delivery acceptance for a public project with a green steel share rule.
// The proposed rule (CII and Climate Catalyst, Feb 2026) asks public projects to
// buy a share of certified green steel; here the share is counted by tonnes.
// The officer's batch is a list of e-invoices. Each is either ordinary steel (no
// carbon fields) or claims a green star. A green claim counts only if:
//   - its IRN appears once in this batch, and was not already counted for another project,
//   - it is billed to this project's GSTIN,
//   - the buyer check (signature stand-in, chain replay, carried value, tonnes, star) passes,
//   - its star meets the project's minimum.
import { addrFor } from './einv_schema.js';
import { ATTR } from './ledger.js';
import { returnedT } from './returns.js';

const attrs = inv => Object.fromEntries(((inv.ItemList && inv.ItemList[0] && inv.ItemList[0].AttribDtls) || []).map(a => [a.Nm, a.Val]));

export function acceptBatch(L, batch, { gstin, share = 0.26, minStar = 3, claimed = new Set() }) {
  const seen = new Set(), rows = [];
  const X = L.index();
  let totalT = 0, greenT = 0, naiveGreenT = 0, naiveT = 0;
  for (const inv of batch) {
    const it = inv.ItemList[0], t = +it.Qty, a = attrs(inv), claimsGreen = a[ATTR.STAR] !== undefined && /star/.test(a[ATTR.STAR]);
    naiveT += t; if (claimsGreen) naiveGreenT += t;
    const row = { irn: inv.Irn, seller: inv.SellerDtls.LglNm, t, claim: claimsGreen ? a[ATTR.STAR] : 'none (ordinary steel)', verdict: '', why: '' };
    if (inv.DocDtls && inv.DocDtls.Typ === 'CRN') { row.verdict = 'reject'; row.why = 'a credit note is not a delivery'; rows.push(row); continue; }
    if (seen.has(inv.Irn)) { row.verdict = 'reject'; row.why = 'same invoice already in this batch'; rows.push(row); continue; }
    seen.add(inv.Irn);
    if (inv.BuyerDtls.Gstin !== gstin) { row.verdict = 'reject'; row.why = `billed to ${inv.BuyerDtls.Gstin}, not this project`; rows.push(row); continue; }
    if (!claimsGreen) { row.verdict = 'ordinary'; row.why = 'counted as steel, not as green'; totalT += t; rows.push(row); continue; }
    if (claimed.has(inv.Irn)) { row.verdict = 'reject'; row.why = 'already counted as green for another project'; rows.push(row); continue; }
    const v = L.verifyInvoice(inv, X);
    if (!v.ok) { row.verdict = 'reject'; row.why = v.issues[0].msg; rows.push(row); continue; }
    const back = returnedT(L, inv.Irn);   // tonnes sent back on credit notes stay off this project's count
    if (back > 1e-6) { row.returned = back; row.t = t - back; }
    const tNet = t - back;
    totalT += tNet;
    if (v.settled) {
      row.settled = true;
      if (v.effI === null) { row.verdict = 'ordinary'; row.lapsed = true;
        row.why = `invoiced as ${v.star}-star on a provisional extension; the unit's next rating came in lower, so the extension lapsed back to 31 March and this steel is no longer certified`; rows.push(row); continue; }
    }
    if (v.provisional) row.prov = true;
    if (v.star < minStar) { row.verdict = 'ordinary'; row.why = `checks pass but ${v.star ? v.star + '-star' : 'no star'} is below the project's ${minStar}-star floor`; rows.push(row); continue; }
    row.verdict = 'green'; row.star = v.star; row.why = `${v.I.toFixed(3)} t/t traced to the certificate${v.provisional ? ', on a provisional extension until the next rating' : v.settled ? ', extension confirmed by the next rating' : ''}`; greenT += tNet; rows.push(row);
  }
  const need = Math.max(0, share * totalT - greenT);
  return { rows, totalT, greenT, shareNow: totalT ? greenT / totalT : 0, meets: need <= 1e-6, needT: Math.ceil(need),
    naive: { totalT: naiveT, greenT: naiveGreenT, share: naiveT ? naiveGreenT / naiveT : 0 } };
}

// Tiered share rule, as reported for the Ministry of Steel's draft Cabinet note
// (Tata nexarc, 10 Sep 2026; SteelRadar; IEEFA's letter on the draft National
// Steel Policy, 30 Oct 2026): at least 20% three-star, 5% four-star and 1%
// five-star. The reports do not say whether a higher-star tonne also counts
// toward a lower tier, so both readings are computed:
//   'nested'   - a tonne counts toward every tier its star meets (>=20% at 3+, >=5% at 4+, >=1% at 5)
//   'separate' - a tonne counts toward one tier only (>=1% at 5, >=6% at 4+, >=26% at 3+)
export const DRAFT_TIERS = [{ star: 3, share: 0.20 }, { star: 4, share: 0.05 }, { star: 5, share: 0.01 }];
export function tierCheck(res, tiers = DRAFT_TIERS, reading = 'nested') {
  const T = res.totalT, at = k => res.rows.filter(x => x.verdict === 'green' && x.star >= k).reduce((s, x) => s + x.t, 0);
  const sorted = [...tiers].sort((a, b) => b.star - a.star); let cum = 0;
  const out = sorted.map(tr => {
    cum += tr.share; const req = (reading === 'separate' ? cum : tr.share) * T, have = at(tr.star);
    return { star: tr.star, share: reading === 'separate' ? cum : tr.share, haveT: have, needT: Math.max(0, Math.ceil(req - have - 1e-6)) };
  }).reverse();
  return { reading, tiers: out, meets: out.every(x => x.needT === 0) };
}

// An ordinary-steel e-invoice: no carbon fields, so it never counts as green.
export function ordinaryInvoice(n, buyer, t, product = 'TMT bars') {
  return { Version: '1.1', Irn: `ORD-${String(n).padStart(4, '0')}`, TranDtls: { TaxSch: 'GST', SupTyp: 'B2B', RegRev: 'N' },
    DocDtls: { Typ: 'INV', No: `OR/${n}`, Dt: '16/12/2026' },
    SellerDtls: { Gstin: `27-DEMO-ORD${n}`, LglNm: `Ordinary supplier ${n} (demo)`, ...addrFor('27'), Stcd: '27' },
    BuyerDtls: { Gstin: buyer.gstin, LglNm: buyer.name, ...addrFor(buyer.stcd), Stcd: buyer.stcd, Pos: buyer.stcd },
    ItemList: [{ SlNo: '1', IsServc: 'N', PrdDesc: product, HsnCd: '72142090', Qty: t, Unit: 'MTS',
      UnitPrice: 0, TotAmt: 0, AssAmt: 0, GstRt: 18, ...(buyer.stcd === '27' ? { CgstAmt: 0, SgstAmt: 0 } : { IgstAmt: 0 }), TotItemVal: 0, AttribDtls: [] }],
    ValDtls: { AssVal: 0, TotInvVal: 0 } };
}

// Demo batch for one project (illustrative deliveries, real certificates):
// honest green deliveries, ordinary deliveries, and four ways a green share gets
// overstated: the same invoice twice, an invoice billed to another project, an
// edited tonnage, and an invoice already counted for an earlier project.
import { placeOrder } from './certs.js';
export function demoBatch(L, certs, buyer, other) {
  const fam = 'TMT bars';
  const honest = placeOrder(L, certs, { family: fam, minStar: 3, tonnes: 4200, state: buyer.state === 'MH' ? 'Maharashtra' : null, buyer: buyer.reg, maxPerSupplier: 1400 }).lines.map(l => l.inv);
  const earlier = placeOrder(L, certs, { family: fam, minStar: 3, tonnes: 900, buyer: buyer.reg, maxPerSupplier: 900 }).lines.map(l => l.inv);
  const elsewhere = placeOrder(L, certs, { family: fam, minStar: 3, tonnes: 800, buyer: other.reg, maxPerSupplier: 800 }).lines.map(l => l.inv);
  const edited = placeOrder(L, certs, { family: fam, minStar: 3, tonnes: 300, buyer: buyer.reg, maxPerSupplier: 300 }).lines.map(l => l.inv);
  const bumped = edited.map(inv => { const c = JSON.parse(JSON.stringify(inv)); c.ItemList[0].Qty = 1300; return c; });
  const ordinary = [6000, 5500, 4000].map((t, i) => ordinaryInvoice(i + 1, buyer, t));
  const batch = [...honest, ordinary[0], honest[0], ...elsewhere, ordinary[1], ...bumped, ...earlier, ordinary[2]];
  return { batch, claimed: new Set(earlier.map(i => i.Irn)) };
}
