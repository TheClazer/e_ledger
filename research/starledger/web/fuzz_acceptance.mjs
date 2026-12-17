// Random batches for many projects drawing on one register. Each batch mixes honest
// green invoices, ordinary invoices and randomly injected overstatements. Measures
// how many injected cases are refused and how many honest invoices are wrongly refused.
import fs from 'fs';
import { Ledger } from './core/ledger.js';
import { loadCerts, addCertPools, placeOrder } from './core/certs.js';
import { BUYER } from './core/scenario.js';
import { acceptBatch, ordinaryInvoice } from './core/acceptance.js';
const C = loadCerts(JSON.parse(fs.readFileSync(new URL('./data/gsc.json', import.meta.url))));
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const pick = a => a[Math.floor(rnd() * a.length)];
const KINDS = ['dup', 'otherProject', 'reused', 'qty', 'star', 'carbon', 'forgedIrn'];
const L = new Ledger(); addCertPools(L, C);
const P = 150, projects = [...Array(P)].map((_, i) => L.addPlant({ ...BUYER, reg: `PRJ${i}`, name: `Project ${i}`, gstin: `27-DEMO-PRJ${i}` }) && { reg: `PRJ${i}`, gstin: `27-DEMO-PRJ${i}`, name: `Project ${i}`, stcd: '27' });
const claimed = new Set(), pastGreen = [];
const caught = Object.fromEntries(KINDS.map(k => [k, [0, 0]])); let honest = 0, wrong = 0, ordN = 0, shareErr = [];
const fams = ['TMT bars', 'Bars, rods, forgings', 'Pipes and sections'];
for (const [pi, pr] of projects.entries()) {
  const mine = []; for (let k = 0; k < 2 + Math.floor(rnd() * 4); k++) {
    const o = placeOrder(L, C, { family: pick(fams), minStar: pick([3, 3, 4, 5]), tonnes: 100 + Math.floor(rnd() * 900), buyer: pr.reg, maxPerSupplier: 400 + Math.floor(rnd() * 600) });
    mine.push(...o.lines.map(l => l.inv)); }
  const batch = mine.map(inv => ({ inv, kind: 'honest' }));
  for (let k = 0; k < 2; k++) batch.push({ inv: ordinaryInvoice(++ordN, pr, 500 + Math.floor(rnd() * 3000)), kind: 'ordinary' });
  const inject = KINDS.filter(() => rnd() < 0.35);
  for (const kind of inject) {
    const base = JSON.parse(JSON.stringify(pick(mine))); let inv = base;
    if (kind === 'dup') inv = base;
    if (kind === 'otherProject') { if (pi === 0) continue; inv = JSON.parse(JSON.stringify(pick(projects.slice(0, pi)).lastInv || base)); if (inv.BuyerDtls.Gstin === pr.gstin) continue; }
    if (kind === 'reused') { if (!pastGreen.length) continue; inv = JSON.parse(JSON.stringify(pick(pastGreen))); inv.BuyerDtls = { ...inv.BuyerDtls, Gstin: pr.gstin }; }
    if (kind === 'qty') inv.ItemList[0].Qty = +(inv.ItemList[0].Qty * (1.1 + rnd())).toFixed(3);
    if (kind === 'star') { const lowC = C.filter(c => c.starCalc < 5); const o = placeOrder(L, lowC, { family: pick(fams), minStar: 3, tonnes: 200, buyer: pr.reg, maxPerSupplier: 200 }); if (!o.lines.length) continue; inv = JSON.parse(JSON.stringify(o.lines[0].inv)); inv.ItemList[0].AttribDtls.find(x => x.Nm === 'GST-TAXONOMY-STAR').Val = '5-star'; }
    if (kind === 'carbon') { const a = inv.ItemList[0].AttribDtls.find(x => x.Nm === 'EMB-CO2E-T-PER-T'); a.Val = (parseFloat(a.Val) * (0.5 + 0.4 * rnd())).toFixed(6); }
    if (kind === 'forgedIrn') { inv.Irn = 'f'.repeat(4) + inv.Irn.slice(4); inv.ItemList[0].Qty = 777; }
    batch.push({ inv, kind });
  }
  // shuffle, keeping honest invoices before their duplicates is not required: the first copy is honest by construction
  const r = acceptBatch(L, batch.map(b => b.inv), { gstin: pr.gstin, claimed });
  r.rows.forEach((row, i) => { const k = batch[i].kind;
    if (k === 'honest') { honest++; if (row.verdict !== 'green') wrong++; }
    else if (k !== 'ordinary') { caught[k][1]++; if (row.verdict === 'reject') caught[k][0]++; } });
  const trueG = mine.reduce((s, i) => s + +i.ItemList[0].Qty, 0); shareErr.push(Math.abs(r.greenT - trueG));
  r.rows.forEach((row, i) => { if (row.verdict === 'green') claimed.add(batch[i].inv.Irn); });
  pastGreen.push(...mine); pr.lastInv = mine[0];
}
const res = { projects: P, honestInvoices: honest, wronglyRefused: wrong, injected: caught, maxGreenTonnesError: Math.max(...shareErr), seed: 7 };
console.log(JSON.stringify(res));
fs.writeFileSync(new URL('../results/acceptance_fuzz.json', import.meta.url), JSON.stringify(res, null, 1));
