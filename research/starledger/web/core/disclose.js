// Who sees what. The full record (every lot, every sale) is commercially
// sensitive: it shows who bought how much from whom. So the record stays with a
// registry (NISST, which already keeps the green steel certificate register),
// and the registry publishes only a Merkle root over the lot hashes, in the order
// they were appended (an append-only log, as in Certificate Transparency).
// A buyer gets a small bundle with its signed invoice: the lots on its own
// path back to the mills, each with a Merkle proof. With that alone it checks
// signatures, hashes, the carbon and mass balance of every processing step, and
// that every lot was in the log. Two checks need the whole record and stay with
// the registry: a mill's pool (caps and the residual after green lots) and
// whether a lot was sold twice. This is standard selective disclosure; the point
// is only to show the split works on this record and to measure what leaks.
import { sha256 } from './sha256.js';
import { ATTR, canon2, starOf, starText, UNDECIDED } from './ledger.js';

const canon = o => JSON.stringify(o, Object.keys(o).sort());
const hashLot = L => sha256(canon({ id: L.id, producer: L.producer, product: L.product, t: L.t, I: L.I,
  basis: L.basis, event: L.event, parents: L.parents.map(p => [p.hash, p.t]) }));
const node = (a, b) => sha256('n' + a + b);
const leaf = (id, h) => sha256('l' + id + h);

// The registry's log: lot id -> hash as appended. Edits made later to a stored
// lot do not change what was logged.
export class Log {
  constructor() { this.ids = []; this.hash = new Map(); this.pos = new Map(); this.levels = null; }
  sync(L) {   // append lots that are new since the last sync
    for (const [id, lot] of L.lots) if (!this.hash.has(id)) { this.pos.set(id, this.ids.length); this.ids.push(id); this.hash.set(id, lot.hash); }
    this.levels = null; return this;
  }
  build() {
    if (this.levels) return this.levels;
    let lvl = this.ids.map(id => leaf(id, this.hash.get(id))); const levels = [lvl];
    while (lvl.length > 1) { const nx = []; for (let i = 0; i < lvl.length; i += 2) nx.push(node(lvl[i], lvl[i + 1] ?? lvl[i])); levels.push(lvl = nx); }
    return (this.levels = levels);
  }
  root() { const lv = this.build(); return lv[lv.length - 1][0]; }
  proof(id) {
    const lv = this.build(); let i = this.pos.has(id) ? this.pos.get(id) : -1; if (i < 0) return null; const path = [];
    for (let k = 0; k < lv.length - 1; k++) { const sib = i ^ 1; path.push([sib < lv[k].length ? lv[k][sib] : lv[k][i], i & 1]); i >>= 1; }
    return path;
  }
}
export function checkProof(id, h, proof, root) {
  if (!proof) return false; let x = leaf(id, h);
  for (const [s, right] of proof) x = right ? node(s, x) : node(x, s);
  return x === root;
}

// What the seller (with the registry's help) hands the buyer with the invoice.
export function disclose(L, log, irn) {
  const rec = L.invoices.get(irn), lots = [], events = new Map(), seen = new Set();
  const walk = id => {
    if (seen.has(id)) return; seen.add(id);
    const X = L.lots.get(id); if (!X) return;   // a cited lot that is not in the record: the buyer sees the gap
    lots.push({ id: X.id, producer: X.producer, product: X.product, t: X.t, I: X.I, basis: X.basis, event: X.event,
      parents: X.parents.map(p => ({ id: p.id, hash: p.hash, t: p.t })), hash: X.hash, proof: log.proof(X.id) });
    const ev = L.events.get(X.event);
    if (ev && !events.has(ev.id)) events.set(ev.id, { id: ev.id, kind: ev.kind, reg: ev.reg, ...(ev.boe ? { boe: ev.boe } : {}), ...(ev.doc ? { doc: ev.doc } : {}),
      inputs: ev.inputs.map(z => ({ lot: z.lot, t: z.t })), outputs: ev.outputs.map(z => ({ t: L.lots.get(z.lot)?.t ?? z.t, I: L.lots.get(z.lot)?.I ?? z.I })) });
    for (const p of X.parents) walk(p.id);
  };
  walk(rec.lot);
  return { inv: rec.inv, irpSig: rec.sig, lot: rec.lot, lots, events: [...events.values()], root: log.root() };
}

// The buyer's own check. gazette: reg -> {gei, pool, name} (public data).
// irpSig stands in for the IRP signature the buyer verifies with NIC's public key.
export function checkBundle(b, gazette, root) {
  const issues = [], by = new Map(b.lots.map(x => [x.id, x]));
  const it = b.inv.ItemList[0], attr = Object.fromEntries((it.AttribDtls || []).map(a => [a.Nm, a.Val]));
  if (sha256(canon2(b.inv)) !== b.irpSig) issues.push({ code: 'SIG', msg: 'invoice differs from the one the IRP signed' });
  if (b.root !== root) issues.push({ code: 'ROOT', msg: 'bundle built against a different published root' });
  const top = by.get(b.lot);
  if (!top) { issues.push({ code: 'UNKNOWN', msg: 'invoiced lot missing from the bundle' }); return { ok: false, issues }; }
  if (attr[ATTR.HASH] !== top.hash) issues.push({ code: 'HASH', msg: 'invoice lot hash does not match the bundle' });
  if (Math.abs(parseFloat(attr[ATTR.I]) - top.I) > 5e-6) issues.push({ code: 'CLAIM', msg: `invoice says ${attr[ATTR.I]}, the chain gives ${top.I.toFixed(6)}` });
  if (Math.abs(parseFloat(it.Qty) - top.t) > 1e-6 * Math.max(1, top.t)) issues.push({ code: 'QTY', msg: `invoice says ${it.Qty} t, the record holds ${top.t} t` });
  // A declared (unverified) import anywhere behind the lot leaves the star undecided.
  const und = b.lots.some(x => x.basis === 'import-declared');
  if (attr[ATTR.STAR] !== (und ? UNDECIDED : starText(starOf(top.I)))) issues.push({ code: 'STAR', msg: 'star on the invoice does not match the chain' });
  for (const X of b.lots) {
    if (hashLot(X) !== X.hash) issues.push({ code: 'HASH', msg: `lot ${X.id} does not match its hash` });
    if (!checkProof(X.id, X.hash, X.proof, root)) issues.push({ code: 'HASH', msg: `lot ${X.id} is not in the published log as shown` });
    for (const p of X.parents) {
      const P = by.get(p.id);
      if (!P) issues.push({ code: 'UNKNOWN', msg: `lot ${X.id} cites ${p.id}, which is not in the record` });
      else if (P.hash !== p.hash) issues.push({ code: 'HASH', msg: `parent of ${X.id} does not match` });
    }
  }
  for (const ev of b.events) {
    const g = gazette.get(ev.reg);
    if (ev.kind === 'pool') { if (!g || !g.pool) issues.push({ code: 'ROOT', msg: `${g ? g.name : ev.reg} does not make its own iron` }); continue; }
    // Imported and scrap lots start on a customs or invoice-portal document; the bundle names it and the
    // registry checks its tonnes. Here: such a lot has no parents and belongs to the document's holder.
    if (ev.kind === 'import' || ev.kind === 'scrap') {
      if (!(ev.boe || ev.doc)) issues.push({ code: ev.kind === 'import' ? 'BOE' : 'SCRAP', msg: `step ${ev.id}: no document named` });
      if (ev.inputs.length) issues.push({ code: ev.kind === 'import' ? 'BOE' : 'SCRAP', msg: `step ${ev.id}: a ${ev.kind} lot cannot have inputs` });
      continue;
    }
    if (ev.kind !== 'process') continue;
    const inT = ev.inputs.reduce((s, z) => s + z.t, 0), inC = ev.inputs.reduce((s, z) => s + z.t * (by.get(z.lot)?.I ?? 0), 0);
    const outT = ev.outputs.reduce((s, z) => s + z.t, 0), outC = ev.outputs.reduce((s, z) => s + z.t * z.I, 0);
    if (outT > inT + 1e-6) issues.push({ code: 'MASS', msg: `step ${ev.id}: more out than in` });
    if (Math.abs(inC + (g?.gei ?? 0) * outT - outC) > 1e-6 * Math.max(1, outC)) issues.push({ code: 'CARBON', msg: `step ${ev.id}: carbon does not add up` });
  }
  return { ok: issues.length === 0, issues };
}

// What the bundle reveals: lots and parties named, against the whole record.
export function leakage(L, b, buyerReg) {
  const named = new Set(); for (const X of b.lots) named.add(X.producer);
  for (const ev of b.events) named.add(ev.reg);
  named.delete(buyerReg);
  const buyers = [...L.plants.values()].filter(p => p.role === 'buyer' && p.reg !== buyerReg).map(p => p.reg);
  return { lots: b.lots.length, ofLots: L.lots.size, parties: named.size, otherBuyersNamed: buyers.filter(r => named.has(r)).length,
    bytes: JSON.stringify(b).length };
}
