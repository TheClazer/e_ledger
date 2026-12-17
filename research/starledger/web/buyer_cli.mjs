// The buyer's check as a standalone command, outside the page.
//   node buyer_cli.mjs make samples   writes an honest bundle and four tampered ones
//   node buyer_cli.mjs check samples/bundle.json samples/root.txt samples/gazette.json
// A buyer needs three files: the bundle that came with its invoice, the root the
// registry published, and the public plant values (CCTS gazette and certificate
// register). Exit code 0 means accept, 1 means refuse.
import fs from 'fs';
import path from 'path';
import { buildNetwork } from './core/fuzz.js';
import { Log, disclose, checkBundle } from './core/disclose.js';
import { ATTR } from './core/ledger.js';
import { sha256 } from './core/sha256.js';
const canon = o => JSON.stringify(o, Object.keys(o).sort());   // same as core/disclose.js

const [cmd, a1, a2, a3] = process.argv.slice(2);

if (cmd === 'make') {
  const out = a1 || 'samples'; fs.mkdirSync(out, { recursive: true });
  const rows = JSON.parse(fs.readFileSync(new URL('./data/plants.json', import.meta.url)));
  const { L } = buildNetwork(rows, 1); const log = new Log().sync(L), root = log.root();
  // public plant values only: registration, verified intensity, whether it makes its own iron
  const gazette = Object.fromEntries([...L.plants].map(([k, p]) => [k, { name: p.name, gei: p.gei, pool: !!p.pool }]));
  // the invoice to an end buyer with the longest path behind it
  let best = null;
  for (const [irn, rec] of L.invoices) {
    const breg = [...L.plants.values()].find(p => p.gstin === rec.inv.BuyerDtls.Gstin);
    if (breg?.role !== 'buyer') continue;
    const b = disclose(L, log, irn), star = b.inv.ItemList[0].AttribDtls.find(x => x.Nm === ATTR.STAR)?.Val;
    const score = (star && star !== 'not eligible' ? 1000 : 0) + b.lots.length;   // prefer a starred lot, then the longest path
    if (!best || score > best.score) best = Object.assign(b, { score });
  }
  const w = (f, o) => fs.writeFileSync(path.join(out, f), typeof o === 'string' ? o : JSON.stringify(o, null, 1));
  delete best.score; w('bundle.json', best); w('root.txt', root + '\n'); w('gazette.json', gazette);
  // 1. the seller lowers the carbon value on the invoice after signing
  const t1 = structuredClone(best); const at = t1.inv.ItemList[0].AttribDtls.find(x => x.Nm === ATTR.I);
  at.Val = (parseFloat(at.Val) * 0.8).toFixed(6); w('tampered_lower_value.json', t1);
  // 2. a processor leaves one of its inputs out of the bundle
  const t2 = structuredClone(best); const drop = t2.lots.findIndex(x => x.id !== t2.lot); t2.lots.splice(drop, 1); w('tampered_hidden_input.json', t2);
  // 3. an upstream lot made greener, hash left as it was
  const t3 = structuredClone(best); const up = t3.lots[t3.lots.length - 1]; up.I *= 0.7; w('tampered_greener_upstream.json', t3);
  // 4. the same, with the hash recomputed and the child's link updated: only the registry's log can catch this
  const t4 = structuredClone(best); const u4 = t4.lots[t4.lots.length - 1]; u4.I *= 0.7;
  u4.hash = sha256(canon({ id: u4.id, producer: u4.producer, product: u4.product, t: u4.t, I: u4.I, basis: u4.basis, event: u4.event, parents: u4.parents.map(p => [p.hash, p.t]) }));
  for (const X of t4.lots) for (const p of X.parents) if (p.id === u4.id) p.hash = u4.hash;
  w('tampered_rehashed_history.json', t4);
  console.log(`wrote ${out}/: bundle.json (${best.lots.length} lots, ${JSON.stringify(best).length} bytes), root.txt, gazette.json, 4 tampered bundles`);
  process.exit(0);
}

if (cmd === 'check') {
  const b = JSON.parse(fs.readFileSync(a1, 'utf8')), root = fs.readFileSync(a2, 'utf8').trim();
  const G = new Map(Object.entries(JSON.parse(fs.readFileSync(a3, 'utf8'))));
  const v = checkBundle(b, G, root);
  const it = b.inv.ItemList[0], attr = Object.fromEntries((it.AttribDtls || []).map(x => [x.Nm, x.Val]));
  const named = new Set([...b.lots.map(x => x.producer), ...b.events.map(e => e.reg)]);
  console.log(`Invoice ${b.inv.DocDtls?.No ?? ''} from ${b.inv.SellerDtls.LglNm}: ${it.Qty} t ${it.PrdDesc ?? ''}, ${attr[ATTR.I]} t CO2e/t, ${attr[ATTR.STAR]}`);
  console.log(`Bundle: ${b.lots.length} lots, ${named.size} parties named, ${JSON.stringify(b).length} bytes`);
  if (v.ok) { console.log('ACCEPT: signature, hashes, log proofs, carbon and mass balance all hold'); process.exit(0); }
  console.log('REFUSE:'); for (const i of v.issues) console.log(`  ${i.code}  ${i.msg}`);
  console.log('Not checked here (registry only): certificate caps, the residual after green lots, double sales.');
  process.exit(1);
}

console.log('usage: node buyer_cli.mjs make <dir> | check <bundle.json> <root.txt> <gazette.json>');
process.exit(2);
