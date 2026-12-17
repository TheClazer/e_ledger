// Real-certificate stress test: random green-procurement orders against the 92
// NISST certificates, then three cheats. Writes ../results/certs.json.
import fs from 'fs';
import { Ledger, starOf } from './core/ledger.js';
import { loadCerts, addCertPools, placeOrder, remaining } from './core/certs.js';
import { rng } from './core/fuzz.js';
const certs = loadCerts(JSON.parse(fs.readFileSync(new URL('./data/gsc.json', import.meta.url))));
const N = +(process.argv[2] || 200), FAM = ['TMT bars', 'Flat steel', 'Pipes and sections', 'Bars, rods, forgings'];
const STATES = [...new Set(certs.map(c => c.state))];
const res = { runs: N, orders: 0, invoices: 0, falseAlarms: 0, oversell: 0, underclaim: 0, resold: 0, ms: 0 };
for (let r = 0; r < N; r++) {
  const R = rng(1000 + r), L = new Ledger(); addCertPools(L, certs);
  for (let b = 0; b < 6; b++) L.addPlant({ reg: `B${b}`, name: `Buyer ${b}`, gei: 0, annualOutput: 0, state: 'MH', stcd: '27', gstin: `27-DEMO-B${b}`, pool: false });
  const t0 = performance.now();
  for (let k = 0; k < 40; k++) {
    const o = placeOrder(L, certs, { family: FAM[Math.floor(R() * 4)], minStar: 3 + Math.floor(R() * 3), tonnes: Math.round(5000 + R() * 300000),
      state: STATES[Math.floor(R() * STATES.length)], buyer: `B${Math.floor(R() * 6)}`, maxPerSupplier: Math.round(20000 + R() * 200000) });
    res.orders++; res.invoices += o.lines.length;
  }
  res.ms += performance.now() - t0;
  if (L.audit().length) res.falseAlarms++;
  const live = [...L.invoices.values()];
  // 1. a certificate holder sells 5,000 t more than its certificate covers
  const c = certs[Math.floor(R() * certs.length)], q = L.poolOf(c.id), extra = remaining(L, c.id) + 5000;
  const ev = { n: ++L.evN, id: L.id('EV'), kind: 'pool', reg: c.id, ownC: c.I * extra, inputs: [], outputs: [] };
  q.usedT += extra; q.usedC += c.I * extra;
  const lot = L._lot({ id: L.id('L'), producer: c.id, owner: c.id, product: c.product, t: extra, I: c.I, basis: 'pool-shadow', event: ev.id, parents: [] });
  ev.outputs.push({ lot: lot.id, t: extra, I: c.I }); L.events.set(ev.id, ev);
  const s1 = L.invoice(lot.id, 'B0', extra);
  if (L.verifyInvoice(s1.inv).issues.some(i => i.code === 'POOL')) res.oversell++;
  // 2. a 4-star certificate's lot written up as 5-star (a better number than certified)
  const c4 = certs.filter(x => x.starCalc === 4)[Math.floor(R() * certs.filter(x => x.starCalc === 4).length)];
  const ev2 = { n: ++L.evN, id: L.id('EV'), kind: 'pool', reg: c4.id, ownC: 1.5 * 100, inputs: [], outputs: [] };
  const q2 = L.poolOf(c4.id); q2.usedT += 100; q2.usedC += 150;
  const l2 = L._lot({ id: L.id('L'), producer: c4.id, owner: c4.id, product: c4.product, t: 100, I: 1.5, basis: 'allocated', event: ev2.id, parents: [] });
  ev2.outputs.push({ lot: l2.id, t: 100, I: 1.5 }); L.events.set(ev2.id, ev2);
  const s2 = L.invoice(l2.id, 'B1', 100);
  if (L.verifyInvoice(s2.inv).issues.some(i => i.code === 'POOL')) res.underclaim++;
  // 3. a buyer resells certified tonnes it already sold on (same lot twice)
  const pick = live[Math.floor(R() * live.length)], X = L.lots.get(pick.lot);
  L.invoice(pick.lot, 'B2', X.t);              // honest resale of the whole lot
  X.spent = 0; const s3 = L.invoice(pick.lot, 'B3', X.t);   // and the same tonnes again
  if (L.verifyInvoice(s3.inv).issues.some(i => i.code === 'MASS')) res.resold++;
}
res.msPerOrder = +(res.ms / res.orders).toFixed(3); delete res.ms;
// what the register holds
const fam = {}, star = {}; for (const c of certs) { fam[c.family] = (fam[c.family] || 0) + c.qty; star[c.starCalc] = (star[c.starCalc] || 0) + c.qty; }
res.register = { certificates: certs.length, holders: new Set(certs.map(c => c.unit)).size, tonnes: certs.reduce((s, c) => s + c.qty, 0), byFamily: fam, byStar: star,
  weightedI: certs.reduce((s, c) => s + c.qty * c.I, 0) / certs.reduce((s, c) => s + c.qty, 0),
  roundQty: certs.filter(c => c.qty % 1000 === 0).map(c => ({ unit: c.unit, product: c.product, qty: c.qty })),
  starBoundary: certs.filter(c => c.star !== c.starCalc).map(c => ({ unit: c.unit, greenness: c.greenness, listed: c.star, fromGreenness: c.starCalc })) };
fs.writeFileSync(new URL('../results/certs.json', import.meta.url), JSON.stringify(res, null, 1));
console.log(JSON.stringify(res, null, 1));
