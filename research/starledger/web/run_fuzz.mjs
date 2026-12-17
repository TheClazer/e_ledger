import fs from 'fs';
import { buildNetwork, descendants, closeIssues, closeYear, rng } from './core/fuzz.js';
import { ATTACKS } from './core/attacks.js';
const rows = JSON.parse(fs.readFileSync(new URL('./data/plants.json', import.meta.url)));
const N = +process.argv[2] || 300;
const res = { honest: { runs: 0, lots: 0, invoices: 0, falseAudit: 0, falseInvoice: 0 }, attacks: {} };
for (let s = 1; s <= N; s++) {
  const { L } = buildNetwork(rows, s);
  res.honest.runs++; res.honest.lots += L.lots.size; res.honest.invoices += L.invoices.size;
  const a = L.audit().concat(closeIssues(L)); if (a.length) { res.honest.falseAudit++; if (res.honest.falseAudit < 3) console.log('FP', s, a.slice(0, 3)); }
  const X = L.index(); for (const { inv } of L.invoices.values()) if (!L.verifyInvoice(inv, X).ok) res.honest.falseInvoice++;
}
for (const [name, A] of Object.entries(ATTACKS)) {
  const R = res.attacks[name] = { label: A.label, runs: 0, audit: 0, buyer: 0, buyerChecks: 0, buyerHits: 0, rightCode: 0 };
  for (let s = 1; s <= N; s++) {
    const open = name === 'offledger' || name === 'cherry';
    const net = buildNetwork(rows, 1000 + s, { close: !open }); const { L, M, P, T, B } = net;
    const r = rng(7 * s);
    // choose a target that fits the attack
    const procLots = [...L.lots.values()].filter(x => P.includes(x.owner) && x.t - x.spent > 5 && x.event && L.events.get(x.event).kind === 'process');
    const ownedLots = [...L.lots.values()].filter(x => [...P, ...T].includes(x.owner) && x.t - x.spent > 5);
    const withKids = [...L.lots.values()].filter(x => x.children.length && L.events.get(x.event).kind === 'pool');
    const ctx = { buyer: B[0], mill: M[0], proc: P[0] };
    if (name === 'claim') { if (!procLots.length) continue; ctx.lot = procLots[Math.floor(r() * procLots.length)].id; }
    if (name === 'double') { const c = ownedLots.filter(x => x.spent > 1); if (!c.length) continue; ctx.lot = c[Math.floor(r() * c.length)].id; }
    if (name === 'own') { const c = ownedLots.filter(x => P.includes(x.owner) && L.plants.get(x.owner).gei > 0.01); if (!c.length) continue; ctx.lot = c[Math.floor(r() * c.length)].id; }
    if (['edit', 'rewrite', 'resign'].includes(name)) { if (!withKids.length) continue; ctx.lot = withKids[Math.floor(r() * withKids.length)].id; }
    if (open) { const ok = M.filter(m => L.poolOf(m).tonnes - L.poolOf(m).usedT > 600); if (!ok.length) continue; ctx.mill = ok[Math.floor(r() * ok.length)];
      if (name === 'cherry') { const g = L.makeFromPool(ctx.mill, 'HR coil', 100, 1.5); L.invoice(g.id, B[0], 100); } }
    if (!P.length || !M.length) continue;
    R.runs++;
    const out = A.run(L, ctx);
    if (open) closeYear(net, name === 'offledger' ? ctx.mill : null);
    const audit = L.audit().concat(closeIssues(L));
    if (audit.length) R.audit++;
    if (audit.some(i => A.expect.includes(i.code))) R.rightCode++;
    // buyer-side: every invoice whose lot depends on the tampered or forged lot
    const hit = descendants(L, ctx.lot || out.lot); const X = L.index(); let any = false;
    for (const [irn, rec] of L.invoices) {
      const v = L.verifyInvoice(rec.inv, X);
      if (hit.has(rec.lot) || rec.lot === out.lot) { R.buyerChecks++; if (!v.ok) { R.buyerHits++; any = true; } }
    }
    if (any) R.buyer++;
  }
}
function buildNetworkOpen(rows, s) {   // same network, but the attacker mill never closes its year
  const n = buildNetwork(rows, 5000 + s, {});
  return n;
}
console.log(JSON.stringify(res, null, 1));
fs.mkdirSync(new URL('../results/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('../results/fuzz.json', import.meta.url), JSON.stringify(res, null, 1));
