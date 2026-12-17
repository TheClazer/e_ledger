import fs from 'fs';
import { Ledger } from './core/ledger.js';
import { loadCerts, addCertPools, placeOrder, remaining } from './core/certs.js';
import { BUYER } from './core/scenario.js';
const rows = JSON.parse(fs.readFileSync(new URL('./data/gsc.json', import.meta.url)));
const certs = loadCerts(rows);
const L = new Ledger(); addCertPools(L, certs); L.addPlant(BUYER);
const fams = {}; for (const c of certs) fams[c.family] = (fams[c.family] || 0) + c.qty;
console.log('certs', certs.length, fams, 'star mismatch', certs.filter(c => c.star !== c.starCalc).map(c => [c.unit, c.greenness, c.star, c.starCalc]));
let t0 = performance.now();
const o1 = placeOrder(L, certs, { family: 'TMT bars', minStar: 5, tonnes: 250000, state: 'Maharashtra', buyer: BUYER.reg });
console.log('order1', o1.lines.length, 'filled', o1.filled, 'I', o1.I.toFixed(3), o1.lines.map(l => [l.cert.unit.slice(0, 20), l.t, l.cert.I.toFixed(3)]));
const o2 = placeOrder(L, certs, { family: 'Flat steel', minStar: 4, tonnes: 600000, buyer: BUYER.reg });
console.log('order2 flat 4-star', o2.filled, 'short', o2.short);
// total 5-star TMT
const all5 = placeOrder(L, certs, { family: 'TMT bars', minStar: 5, tonnes: 1e9, buyer: BUYER.reg });
console.log('rest of 5-star TMT', all5.filled, 'ms', (performance.now() - t0).toFixed(0));
const audit = L.audit(); console.log('audit issues', audit.length, audit.slice(0, 3));
// oversell: forge a lot past a certificate's cap
const c = certs[0]; const q = L.poolOf(c.id); console.log('left on', c.id, remaining(L, c.id));
const ev = { n: ++L.evN, id: L.id('EV'), kind: 'pool', reg: c.id, ownC: c.I * 5000, inputs: [], outputs: [] };
q.usedT += 5000; q.usedC += c.I * 5000;
const lot = L._lot({ id: L.id('L'), producer: c.id, owner: c.id, product: c.product, t: 5000, I: c.I, basis: 'pool-shadow', event: ev.id, parents: [] });
ev.outputs.push({ lot: lot.id, t: 5000, I: c.I }); L.events.set(ev.id, ev);
const s = L.invoice(lot.id, BUYER.reg, 5000);
console.log('oversell', L.verifyInvoice(s.inv).issues);
