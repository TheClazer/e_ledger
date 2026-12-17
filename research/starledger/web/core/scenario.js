// The real-plant demo chain. Intensities are the CCTS gazette verified GEIs
// (G.S.R. 517(E), FY 2023-24 baseline); lot sizes are illustrative.
import { Ledger } from './ledger.js';
export const STCD = { GJ: '24', MH: '27', OD: '21', KA: '29', UP: '09', JH: '20', CG: '22', WB: '19', TN: '33', HR: '06', AP: '37', TS: '36', GA: '30', ML: '17' };
export function plantFrom(row, extra = {}) {
  return { reg: row.registration, name: row.name, gei: row.baseline_gei_tco2e_per_t, annualOutput: row.baseline_output_t,
    state: row.state, stcd: STCD[row.state] || '99', gstin: `${STCD[row.state] || '99'}-DEMO-${row.registration}`, role: row.role, pool: row.role === 'makes_own_iron_or_unclassified', ...extra };
}
export const BUYER = { reg: 'BUYER-PWD', name: 'A public works buyer (demo)', gei: 0, annualOutput: 0, state: 'MH', stcd: '27', gstin: '27-DEMO-BUYER', role: 'buyer', pool: false };

export const BUYER2 = { ...BUYER, reg: 'BUYER-2', name: 'A second buyer (demo)', gstin: '29-DEMO-BUYER2', stcd: '29' };
// Build the flat-steel chain: AM/NS Hazira -> Uttam Galva Khopoli -> buyer.
export function flatChain(rows, { certify = 1.97, certT = 1000, yieldF = 1.05 } = {}) {
  if (certify === null) certify = undefined;
  const by = Object.fromEntries(rows.map(r => [r.registration, r]));
  const L = new Ledger();
  const mill = L.addPlant(plantFrom(by.INSOE0001GJ));
  const galv = L.addPlant(plantFrom(by.INSOE0252MH));
  L.addPlant(BUYER); L.addPlant(BUYER2);
  const hrGreen = L.makeFromPool(mill, 'HR coil', certT, certify ?? null);       // product-wise certified lot
  const hrPlain = L.makeFromPool(mill, 'HR coil', certT);                // ordinary lot, carries the shadow
  const s1 = L.invoice(hrGreen.id, galv, certT, { price: 52000 });
  const s2 = L.invoice(hrPlain.id, galv, certT, { price: 50000 });
  const use = certT * 0.8;   // part of each coil lot stays in Khopoli's yard
  const [giG] = L.process(galv, [{ lot: s1.lot.id, t: use }], [{ product: 'GI coil', t: use / yieldF }]);
  const [giP] = L.process(galv, [{ lot: s2.lot.id, t: use }], [{ product: 'GI coil', t: use / yieldF }]);
  const sale = L.invoice(giG.id, BUYER.reg, 500, { price: 68000, hsn: '72104900' });
  return { L, mill, galv, hrGreen, hrPlain, s1, s2, giG, giP, sale };
}

// Khopoli imports its coil instead: the lot enters on a customs bill of entry (demo number),
// with a figure from the foreign mill that is either third-party verified or only declared.
// 1.90 t/t is illustrative, not a real supplier's value.
export function importChain(rows, { verified = true, I = 1.9, t = 1000, yieldF = 1.05 } = {}) {
  const by = Object.fromEntries(rows.map(r => [r.registration, r]));
  const L = new Ledger();
  const galv = L.addPlant(plantFrom(by.INSOE0252MH));
  L.addPlant(BUYER);
  L.addBillOfEntry({ no: 'BE-DEMO-0001', importer: galv, t, hsn: '72083990', origin: 'KR' });
  const coil = L.importLot(galv, 'HR coil', t, { boe: 'BE-DEMO-0001', I, ref: verified ? 'DEMO-VERIFIED-FIGURE' : null });
  const use = t * 0.8;
  const [gi] = L.process(galv, [{ lot: coil.id, t: use }], [{ product: 'GI coil', t: use / yieldF }]);
  const sale = L.invoice(gi.id, BUYER.reg, 500, { price: 68000, hsn: '72104900' });
  return { L, galv, coil, gi, sale, verified, I };
}
