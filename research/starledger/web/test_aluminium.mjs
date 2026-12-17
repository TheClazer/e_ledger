// Aluminium on the same ledger, unchanged: smelters are pools, the 3 listed rolling plants are processors.
// Real gazette GEIs (G.S.R. 739(E) smelters, G.S.R. 25(E) rolling plants via a third-party extraction, see data/aluminium/SOURCE.md).
// Assumption: all metal into a rolling plant is primary, 1 t of metal per t of rolled product.
import fs from 'fs';
import { Ledger } from './core/ledger.js';
import { ATTACKS } from './core/attacks.js';
const csv = fs.readFileSync(new URL('../data/aluminium/ccts_aluminium.csv', import.meta.url), 'utf8').trim().split('\n');
const head = csv[0].split(','), rows = csv.slice(1).map((l, k) => {
  const v = l.match(/("[^"]*"|[^,]*)(,|$)/g).map(s => s.replace(/,$/, '').replace(/^"|"$/g, ''));
  const r = Object.fromEntries(head.map((h, i) => [h, v[i]]));
  return { reg: r.registration || `SMELTER${String(k).padStart(2, '0')}`, unit: r.name, gei: +r.gei_2023_24, output_t: +r.output_t, sub: r.subsector };
});
const smelters = rows.filter(r => r.sub === 'Smelter'), rollers = rows.filter(r => r.sub === 'Secondary');
const plant = (r, extra = {}) => ({ reg: r.reg, name: r.unit, gei: r.gei, annualOutput: r.output_t || 1e7,
  gstin: `27PLACE${r.reg.slice(-6)}1Z5`, stcd: '27', ...extra });
let n = 0, ok = 0, claimCaught = 0, doubleCaught = 0, maxErr = 0; const out = [];
for (const g of rollers) for (const s of smelters) {
  const L = new Ledger(); n++;
  L.addPlant(plant(s, { pool: true, stcd: '21', gstin: `21PLACE${s.reg.slice(-6)}1Z5` }));
  L.addPlant(plant(g));
  L.addPlant({ reg: 'BUY', name: 'Buyer', gei: 0, annualOutput: 0, gstin: '29PLACEBUY0001Z5', stcd: '29' });
  const T = 1000, ingot = L.makeFromPool(s.reg, 'Primary aluminium', T);
  const s1 = L.invoice(ingot.id, g.reg, T, { hsn: '76011010' });
  const [sheet] = L.process(g.reg, [{ lot: s1.lot.id, t: T }], [{ product: 'Rolled aluminium sheet', t: T }]);
  const sale = L.invoice(sheet.id, 'BUY', T / 2, { hsn: '76061200' });
  const v = L.verifyInvoice(sale.inv), expect = +s.gei + +g.gei;
  maxErr = Math.max(maxErr, Math.abs(v.I - expect)); if (v.ok) ok++;
  out.push({ rolling: g.unit, smelter: s.unit, gazette: +g.gei, carried: +v.I.toFixed(4), ratio: +(v.I / +g.gei).toFixed(1) });
  const a = ATTACKS.claim.run(L, { lot: sheet.id, buyer: 'BUY' }); if (!L.verifyInvoice(a.inv).ok) claimCaught++;
  const d = ATTACKS.double.run(L, { lot: sheet.id, buyer: 'BUY' }); if (!L.verifyInvoice(d.inv).ok) doubleCaught++;
}
const res = { chains: n, honestPass: ok, maxAbsErr: maxErr, claimCaught, doubleCaught,
  carriedRange: [Math.min(...out.map(o => o.carried)), Math.max(...out.map(o => o.carried))],
  ratioRange: [Math.min(...out.map(o => o.ratio)), Math.max(...out.map(o => o.ratio))] };
fs.writeFileSync(new URL('../results/aluminium_chains.json', import.meta.url), JSON.stringify({ ...res, rows: out }, null, 1));
console.log(JSON.stringify(res));
