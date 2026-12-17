// Buyer-only checks on a disclosure bundle vs the registry's full audit.
import fs from 'fs';
import { buildNetwork, descendants, closeIssues, closeYear, rng } from './core/fuzz.js';
import { ATTACKS } from './core/attacks.js';
import { Log, disclose, checkBundle, leakage } from './core/disclose.js';
const rows = JSON.parse(fs.readFileSync(new URL('./data/plants.json', import.meta.url)));
const N = +process.argv[2] || 100;
const gaz = L => new Map([...L.plants].map(([k, p]) => [k, { gei: p.gei, pool: !!p.pool, name: p.name }]));
const med = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const res = { honest: { runs: 0, invoices: 0, falseAlarms: 0, lotsShown: [], ofLots: [], bytes: [], parties: [], otherBuyersNamed: 0 }, attacks: {} };
for (let s = 1; s <= N; s++) {
  const { L } = buildNetwork(rows, s); const log = new Log().sync(L), root = log.root(), G = gaz(L);
  res.honest.runs++;
  for (const [irn, rec] of L.invoices) {
    const b = disclose(L, log, irn), v = checkBundle(b, G, root); res.honest.invoices++;
    if (!v.ok) { res.honest.falseAlarms++; if (res.honest.falseAlarms < 3) console.log('FA', s, v.issues.slice(0, 2)); }
    const buyer = rec.inv.BuyerDtls.Gstin, breg = [...L.plants.values()].find(p => p.gstin === buyer)?.reg;
    if (L.plants.get(breg)?.role === 'buyer') { const k = leakage(L, b, breg);
      res.honest.lotsShown.push(k.lots); res.honest.ofLots.push(k.ofLots); res.honest.bytes.push(k.bytes); res.honest.parties.push(k.parties); res.honest.otherBuyersNamed += k.otherBuyersNamed; }
  }
}
for (const [name, A] of Object.entries(ATTACKS)) {
  const R = res.attacks[name] = { label: A.label, runs: 0, buyerBundle: 0, registryAudit: 0 };
  for (let s = 1; s <= N; s++) {
    const open = name === 'offledger' || name === 'cherry';
    const net = buildNetwork(rows, 1000 + s, { close: !open }); const { L, M, P, T, B } = net;
    const r = rng(7 * s);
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
    const log = new Log().sync(L);          // the registry logged the honest history as it happened
    R.runs++;
    const out = A.run(L, ctx);
    if (open) closeYear(net, name === 'offledger' ? ctx.mill : null);
    log.sync(L);                            // the attacker's new appends are logged too; edits to old lots are not
    const root = log.root(), G = gaz(L), hit = descendants(L, ctx.lot || out.lot);
    let any = false;
    for (const [irn, rec] of L.invoices) if (hit.has(rec.lot) || rec.lot === out.lot) {
      // a cheating seller hands over the bundle with the current (tampered) lots and fresh proofs
      if (!checkBundle(disclose(L, log, irn), G, root).ok) any = true;
    }
    if (any) R.buyerBundle++;
    if (L.audit().concat(closeIssues(L)).length) R.registryAudit++;   // registry's full replay of the record plus year close
  }
}
const h = res.honest;
res.summary = { invoices: h.invoices, falseAlarms: h.falseAlarms, medianLotsShown: med(h.lotsShown), maxLotsShown: Math.max(...h.lotsShown),
  medianRecordLots: med(h.ofLots), medianBytes: med(h.bytes), maxBytes: Math.max(...h.bytes), medianPartiesNamed: med(h.parties), otherBuyersNamed: h.otherBuyersNamed,
  caughtByBuyerAlone: Object.fromEntries(Object.entries(res.attacks).map(([k, v]) => [k, `${v.buyerBundle}/${v.runs}`])),
  caughtByRegistryAudit: Object.fromEntries(Object.entries(res.attacks).map(([k, v]) => [k, `${v.registryAudit}/${v.runs}`])),
  caughtByEither: Object.fromEntries(Object.entries(res.attacks).map(([k, v]) => [k, `${Math.max(v.buyerBundle, v.registryAudit)}/${v.runs}`])) };
delete h.lotsShown; delete h.ofLots; delete h.bytes; delete h.parties;
console.log(JSON.stringify(res.summary, null, 1));
fs.writeFileSync(new URL('../results/disclose.json', import.meta.url), JSON.stringify(res, null, 1));
