// Every e-invoice and credit note the prototype issues, checked against the mandatory
// fields, patterns and arithmetic of the NIC e-invoice schema v1.1 (core/einv_schema.js).
// The demo uses placeholder GSTINs like "27-DEMO-BUYER" on purpose, so no real taxpayer's
// number appears; those fail the GSTIN pattern and are counted separately. Anything else
// failing is a bug.
import fs from 'fs';
import { Ledger } from './core/ledger.js';
import { loadCerts, addCertPools, placeOrder } from './core/certs.js';
import { BUYER, BUYER2 } from './core/scenario.js';
import { demoBatch } from './core/acceptance.js';
import { creditNote } from './core/returns.js';
import { schemaIssues, addrFor } from './core/einv_schema.js';
import { buildNetwork } from './core/fuzz.js';
const C = loadCerts(JSON.parse(fs.readFileSync(new URL('./data/gsc.json', import.meta.url))));
const docs = [];
{ const L = new Ledger(); addCertPools(L, C); L.addPlant(BUYER); L.addPlant(BUYER2);
  const fams = ['TMT bars', 'Flat steel', 'Bars, rods, forgings', 'Pipes and sections'];
  for (let k = 0; k < 200; k++) { const o = placeOrder(L, C, { family: fams[k % 4], minStar: 3, tonnes: 3000 + k * 11, buyer: (k % 2 ? BUYER2 : BUYER).reg, maxPerSupplier: 900 });
    for (const l of o.lines) { docs.push(l.inv); if (k % 5 === 0) docs.push(creditNote(L, l.inv.Irn, Math.min(100, l.inv.ItemList[0].Qty / 2)).doc); } }
  docs.push(...demoBatch(L, C, BUYER, BUYER2).batch); }
let fuzzN = 0;
const rows = JSON.parse(fs.readFileSync(new URL('./data/plants.json', import.meta.url)));
for (let s = 1; s <= 20; s++) { const { L } = buildNetwork(rows, s); for (const r of L.invoices.values()) { docs.push(r.inv); fuzzN++; } }
const other = [], demoId = []; for (const d of docs) for (const i of schemaIssues(d)) {
  const isDemoId = /Gstin$/.test(i.path) && /DEMO/.test(i.path.startsWith('Seller') ? d.SellerDtls.Gstin : d.BuyerDtls.Gstin);
  (isDemoId ? demoId : other).push({ no: d.DocDtls.No, ...i });
}
const out = { documents: docs.length, creditNotes: docs.filter(d => d.DocDtls.Typ === 'CRN').length, fromFuzz: fuzzN, otherIssues: other.length, demoGstinOnly: demoId.length, sample: other.slice(0, 5) };
console.log(JSON.stringify(out));
if (other.length) { console.error('schema issues besides the placeholder GSTINs'); process.exit(1); }

// The checker itself must catch broken invoices.
const base = docs.find(d => d.DocDtls.Typ === 'INV' && d.ItemList[0].AttribDtls.length);
const cp = () => JSON.parse(JSON.stringify(base)), has = (d, re) => schemaIssues(d).some(i => re.test(i.path));
const neg = [
  ['seller address missing', d => { delete d.SellerDtls.Addr1; }, /SellerDtls.Addr1/],
  ['PIN from another state', d => { d.BuyerDtls.Pin = d.BuyerDtls.Stcd === '33' ? 560001 : 600001; }, /BuyerDtls.Pin/],
  ['bad date', d => { d.DocDtls.Dt = '2026-12-16'; }, /DocDtls.Dt/],
  ['attribute too long', d => { d.ItemList[0].AttribDtls[0].Val = 'x'.repeat(101); }, /AttribDtls/],
  ['batch name too long', d => { d.ItemList[0].BchDtls.Nm = 'L'.repeat(21); }, /BchDtls/],
  ['priced with no tax', d => { const it = d.ItemList[0]; it.UnitPrice = 50000; it.TotAmt = it.AssAmt = it.TotItemVal = 50000 * it.Qty; }, /gstAmt|CgstAmt|TotItemVal/i],
  ['double quote in name', d => { d.SellerDtls.LglNm = 'A "green" mill'; }, /SellerDtls.LglNm/],
  ['unit missing for goods', d => { delete d.ItemList[0].Unit; }, /Unit/],
  ['ship-to without GSTIN', d => { d.ShipDtls = { LglNm: 'Coating unit (demo)', ...addrFor('27'), Stcd: '27' }; }, /ShipDtls.Gstin/],
  ['ship-to same as bill-to', d => { d.BuyerDtls.Gstin = '27AAAAA0000A1Z5'; d.ShipDtls = { Gstin: '27AAAAA0000A1Z5', LglNm: 'Coating unit (demo)', ...addrFor('27'), Stcd: '27' }; }, /ShipDtls.Gstin/],
];
// Bill-to-ship-to (mill ships straight to the coater, the stockist is billed): a well-formed
// ship-to block adds no issue, and the carbon still follows the invoice chain, not the truck.
{ const d = cp(); d.ShipDtls = { Gstin: '27AAAAA0000A1Z5', LglNm: 'Coating unit (demo)', ...addrFor('27'), Stcd: '27' };
  const extra = schemaIssues(d).filter(i => i.path.startsWith('ShipDtls'));
  if (extra.length) { console.error('well-formed ship-to flagged', extra); process.exit(1); } }
let caught = 0;
for (const [name, f, re] of neg) { const d = cp(); f(d); if (has(d, re)) caught++; else console.error('not caught:', name); }
console.log(JSON.stringify({ brokenInvoicesCaught: `${caught} of ${neg.length}`, stateCode99: docs.filter(d => d.SellerDtls.Stcd === '99' || d.BuyerDtls.Stcd === '99').length }));
fs.writeFileSync(new URL('../results/schema_full.json', import.meta.url), JSON.stringify({ ...out, sample: undefined, brokenCaught: caught, brokenTried: neg.length }, null, 1));
if (caught !== neg.length) process.exit(1);
