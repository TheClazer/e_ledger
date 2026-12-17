// Cement on the same ledger, unchanged: clinker units are pools, grinding units are processors.
// Real gazette GEIs (draft G.S.R. 234(E)); recipes are the BIS limits, not plant data.
import fs from 'fs';
import { Ledger } from './core/ledger.js';
import { ATTACKS } from './core/attacks.js';
const csv = fs.readFileSync(new URL('../data/cement/ccts_cement_rows120_186.csv', import.meta.url), 'utf8').trim().split('\n');
const head = csv[0].split(','), rows = csv.slice(1).map(l => {
  const v = l.match(/("[^"]*"|[^,]*)(,|$)/g).map(s => s.replace(/,$/, '').replace(/^"|"$/g, ''));
  return Object.fromEntries(head.map((h, i) => [h, v[i]]));
});
const clk = rows.filter(r => r.subsector === 'Clinkerization'), gr = rows.filter(r => r.subsector === 'Grinding');
const RECIPES = { PPC: 0.65, PSC: 0.35 };   // clinker share; the rest is fly ash or slag (taken at zero) and gypsum (taken at zero)
const plant = (r, extra = {}) => ({ reg: r.reg, name: r.unit, gei: +r.gei_2023_24, annualOutput: +r.output_t,
  gstin: `29PLACE${r.reg.slice(-6)}1Z5`, stcd: '29', ...extra });
let n = 0, ok = 0, claimCaught = 0, doubleCaught = 0, maxErr = 0; const out = [];
for (const g of gr) for (const [cem, share] of Object.entries(RECIPES)) {
  const L = new Ledger(), c = clk[n % clk.length]; n++;
  L.addPlant(plant(c, { pool: true }));
  L.addPlant({ reg: 'ASH', name: 'Fly ash or slag supplier', gei: 0, annualOutput: 1e9, pool: true, gstin: '29PLACEASH0001Z5', stcd: '29' });
  L.addPlant(plant(g));
  L.addPlant({ reg: 'BUY', name: 'Buyer', gei: 0, annualOutput: 0, gstin: '29PLACEBUY0001Z5', stcd: '29' });
  const T = 1000, cT = T * share, aT = T - cT;
  const ck = L.makeFromPool(c.reg, 'Clinker', cT), ash = L.makeFromPool('ASH', 'Additive', aT);
  const s1 = L.invoice(ck.id, g.reg, cT, { hsn: '25231000' }), s2 = L.invoice(ash.id, g.reg, aT, { hsn: '26190090' });
  const [cemLot] = L.process(g.reg, [{ lot: s1.lot.id, t: cT }, { lot: s2.lot.id, t: aT }], [{ product: `${cem} cement`, t: T }]);
  const sale = L.invoice(cemLot.id, 'BUY', T / 2, { hsn: '25232930' });
  const v = L.verifyInvoice(sale.inv), expect = share * +c.gei_2023_24 + +g.gei_2023_24;
  maxErr = Math.max(maxErr, Math.abs(v.I - expect)); if (v.ok) ok++;
  out.push({ unit: g.unit, cement: cem, gazette: +g.gei_2023_24, carried: +v.I.toFixed(4) });
  const a = ATTACKS.claim.run(L, { lot: cemLot.id, buyer: 'BUY' }); if (!L.verifyInvoice(a.inv).ok) claimCaught++;
  const d = ATTACKS.double.run(L, { lot: cemLot.id, buyer: 'BUY' }); if (!L.verifyInvoice(d.inv).ok) doubleCaught++;
}
const res = { chains: n, honestPass: ok, maxAbsErr: maxErr, claimCaught, doubleCaught,
  ppcRange: [Math.min(...out.filter(o => o.cement === 'PPC').map(o => o.carried)), Math.max(...out.filter(o => o.cement === 'PPC').map(o => o.carried))],
  pscRange: [Math.min(...out.filter(o => o.cement === 'PSC').map(o => o.carried)), Math.max(...out.filter(o => o.cement === 'PSC').map(o => o.carried))] };
fs.writeFileSync(new URL('../results/cement_chains.json', import.meta.url), JSON.stringify({ ...res, rows: out }, null, 1));
console.log(JSON.stringify(res));
