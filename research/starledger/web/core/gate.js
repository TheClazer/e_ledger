// A rule the IRP could apply before it signs: a steel line sold on an e-invoice by a
// seller that is in the green-steel registry must carry the carbon fields and a lot
// that is in the published log and was sold by that seller.
// Proposed, not an existing NIC rule. B2C sales are not e-invoiced (GSTN, e-invoicing
// at a glance v1.1), so this rule never sees them; those stay with the year-close test.
import { ATTR } from './ledger.js';

// Supply types that go to the IRP today (NIC schema v1.1 TranDtls.SupTyp).
export const EINV_SUPTYP = new Set(['B2B', 'SEZWP', 'SEZWOP', 'EXPWP', 'EXPWOP', 'DEXP']);
// Headings that certified products on the NISST register fall under. Chapter 72 alone
// misses pipes (7304-7306), flanges and fittings (7307), castings and forgings
// (7325-7326) and rolls for rolling mills (8455 30); see results/gate.json.
export const STEEL_HSN = ['72', '7301', '7302', '7303', '7304', '7305', '7306', '7307', '7308', '7325', '7326', '845530'];
export const isSteelHsn = (hsn, list = STEEL_HSN) => list.some(p => String(hsn).startsWith(p));

// registry: { sellers: Set of GSTINs in the scheme, lots: Map lotId -> { seller GSTIN } }
// BchDtls.Nm names the lot the sale creates; its seller is the owner of the lot it was cut from.
export function irpGate(inv, registry, { hsnList = STEEL_HSN } = {}) {
  const sup = inv?.TranDtls?.SupTyp, seller = inv?.SellerDtls?.Gstin, out = [];
  if (!EINV_SUPTYP.has(sup)) return { reported: false, ok: true, issues: [] };   // never reaches the IRP
  if (!registry.sellers.has(seller)) return { reported: true, ok: true, issues: [] };
  for (const it of inv.ItemList || []) {
    if (!isSteelHsn(it.HsnCd, hsnList)) continue;
    const a = Object.fromEntries((it.AttribDtls || []).map(z => [z.Nm, z.Val]));
    const lot = it.BchDtls?.Nm;
    if (!(ATTR.I in a) || !(ATTR.HASH in a) || !lot) { out.push({ code: 'GATE', msg: `line ${it.SlNo}: steel (HSN ${it.HsnCd}) from a registered seller without carbon fields` }); continue; }
    const rec = registry.lots.get(lot);
    if (!rec) out.push({ code: 'GATE', msg: `line ${it.SlNo}: lot ${lot} is not in the published log` });
    else if (rec.seller !== seller) out.push({ code: 'GATE', msg: `line ${it.SlNo}: lot ${lot} is recorded as sold by another party` });
  }
  return { reported: true, ok: out.length === 0, issues: out };
}

// Registry view built from a ledger: who is in the scheme, and which lot each sale was cut from.
export function registryOf(L) {
  const sellers = new Set(), lots = new Map();
  for (const p of L.plants.values()) if (p.role !== 'trader' && p.role !== 'buyer') sellers.add(p.gstin);
  for (const x of L.lots.values()) {
    const ev = L.events.get(x.event);
    if (ev?.kind !== 'sale') continue;                 // only sales appear on an invoice
    lots.set(x.id, { seller: L.plants.get(L.lots.get(x.parents[0].id).owner)?.gstin });
  }
  return { sellers, lots };
}
