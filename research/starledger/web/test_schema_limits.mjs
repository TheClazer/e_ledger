// Field-length limits of the NIC e-invoice schema v1.1 as documented by ClearTax's
// e-invoice object reference (read 16 Dec 2026): BchDtls.Nm 3 to 20 chars,
// AttribDtls Nm and Val 1 to 100 chars each. Check every invoice the order desk makes.
import fs from 'fs';
import { Ledger } from './core/ledger.js';
import { loadCerts, addCertPools, placeOrder } from './core/certs.js';
import { BUYER } from './core/scenario.js';
const C = loadCerts(JSON.parse(fs.readFileSync(new URL('./data/gsc.json', import.meta.url))));
const L = new Ledger(); addCertPools(L, C); L.addPlant(BUYER);
let n = 0, bad = []; const fams = ['TMT bars', 'Flat steel', 'Bars, rods, forgings', 'Pipes and sections'];
for (let k = 0; k < 400; k++) {
  const o = placeOrder(L, C, { family: fams[k % 4], minStar: 3, tonnes: 3000 + k * 11, buyer: BUYER.reg, maxPerSupplier: 900 });
  for (const l of o.lines) { n++; const it = l.inv.ItemList[0], b = it.BchDtls.Nm;
    if (b.length < 3 || b.length > 20) bad.push(['BchDtls.Nm', b]);
    for (const a of it.AttribDtls) { if (a.Nm.length < 1 || a.Nm.length > 100) bad.push(['Nm', a.Nm]); if (a.Val.length < 1 || a.Val.length > 100) bad.push(['Val', a.Nm, a.Val.length]); } }
}
const maxVal = Math.max(...[...L.invoices.values()].flatMap(r => r.inv.ItemList[0].AttribDtls.map(a => a.Val.length)));
console.log(JSON.stringify({ invoices: n, violations: bad.length, longestVal: maxVal, sample: bad.slice(0, 3) }));
