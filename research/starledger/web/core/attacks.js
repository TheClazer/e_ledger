// Ways a dishonest party can try to make steel look greener than it is.
// The adversary can append to the shared record and edit its own unsigned
// entries. It cannot change the public gazette GEIs or an IRP-signed invoice.
import { sha256 } from './sha256.js';
import { ATTR, starOf, starText } from './ledger.js';

const relock = (L, lot) => { lot.hash = L.rehash(lot); };
function forgeLot(L, f) { return L._lot({ spent: 0, children: [], ...f }); }

export const ATTACKS = {
  // A: a processor writes only its own gate-to-gate number on the invoice
  claim: { label: 'Processor writes its own gate-to-gate GEI on the invoice', expect: ['CLAIM', 'STAR'],
    run(L, { lot, buyer }) {
      const p = L.plants.get(L.lots.get(lot).owner);
      const left = L.lots.get(lot).t - L.lots.get(lot).spent;
      const s = L.invoice(lot, buyer, left, { report: { I: p.gei, star: starOf(p.gei) } });
      return { lot: s.lot.id, inv: s.inv };
    } },
  // B: the same tonnes sold twice (bypasses the seller-side check)
  double: { label: 'Same green lot sold to two buyers', expect: ['MASS'],
    run(L, { lot, buyer }) {
      const X = L.lots.get(lot); const t = X.t; const was = X.spent; X.spent = 0;
      const s = L.invoice(lot, buyer, t); X.spent = was + t;
      return { lot: s.lot.id, inv: s.inv };
    } },
  // C: a mill sells ordinary steel at its plant average after handing out green lots
  cherry: { label: 'Mill sells the rest at plant average after issuing green lots', expect: ['POOL'],
    run(L, { mill, buyer }) {
      const p = L.plants.get(mill), q = L.poolOf(mill), t = 500;
      const ev = { n: ++L.evN, id: L.id('EV'), kind: 'pool', reg: mill, ownC: p.gei * t, inputs: [], outputs: [] };
      q.usedT += t; q.usedC += p.gei * t;
      const lot = forgeLot(L, { id: L.id('L'), producer: mill, owner: mill, product: 'HR coil', t, I: p.gei, basis: 'pool-shadow', event: ev.id, parents: [] });
      ev.outputs.push({ lot: lot.id, t, I: lot.I }); L.events.set(ev.id, ev);
      const s = L.invoice(lot.id, buyer, t);
      return { lot: s.lot.id, inv: s.inv };
    } },
  // D: an upstream lot's intensity is lowered after the fact
  edit: { label: 'Upstream lot made greener after the fact', expect: ['HASH'],
    run(L, { lot }) { const X = L.lots.get(lot); X.I *= 0.8; return { lot }; } },
  // D2: same, and every unsigned hash downstream recomputed to hide it
  rewrite: { label: 'Upstream lot made greener and the chain re-hashed', expect: ['HASH'],
    run(L, { lot }) {
      const X = L.lots.get(lot); X.I *= 0.8; relock(L, X);
      const q = [X];   // re-point children at the new hash, recompute their hashes too
      while (q.length) { const P = q.shift(); for (const c of P.children) { const C = L.lots.get(c);
        C.parents = C.parents.map(z => (z.id === P.id ? { ...z, hash: P.hash } : z)); C.I = C.I; relock(L, C); q.push(C); } }
      return { lot };
    } },
  // D3: rewrite the chain and edit the signed invoice to match
  resign: { label: 'Chain re-hashed and the signed invoice edited to match', expect: ['SIG', 'HASH'],
    run(L, ctx) {
      ATTACKS.rewrite.run(L, ctx);
      for (const r of L.invoices.values()) { const a = r.inv.ItemList[0].AttribDtls.find(z => z.Nm === ATTR.HASH);
        const lot = L.lots.get(r.lot); if (a.Val !== lot.hash) a.Val = lot.hash; }
      return ctx;
    } },
  // E: a processor leaves its own emissions out of the output
  own: { label: 'Processor leaves its own emissions out', expect: ['CARBON'],
    run(L, { lot, buyer }) {
      const X = L.lots.get(lot), reg = X.owner, t = Math.max(1, (X.t - X.spent) * 0.5); X.spent += t;
      const ev = { n: ++L.evN, id: L.id('EV'), kind: 'process', reg, ownC: 0, inputs: [{ lot, t }], outputs: [] };
      const out = forgeLot(L, { id: L.id('L'), producer: reg, owner: reg, product: 'CR coil', t: t / 1.05, I: X.I * 1.05, basis: 'batch-average', event: ev.id, parents: [{ id: lot, hash: X.hash, t }] });
      X.children.push(out.id); ev.outputs.push({ lot: out.id, t: out.t, I: out.I }); L.events.set(ev.id, ev);
      const s = L.invoice(out.id, buyer, out.t);
      return { lot: s.lot.id, inv: s.inv };
    } },
  // F: a re-roller issues 'virgin' green steel from a pool it does not have
  root: { label: 'Re-roller claims to make its own green steel', expect: ['ROOT'],
    run(L, { proc, buyer }) {
      const t = 300, ev = { n: ++L.evN, id: L.id('EV'), kind: 'pool', reg: proc, ownC: 1.5 * t, inputs: [], outputs: [] };
      const lot = forgeLot(L, { id: L.id('L'), producer: proc, owner: proc, product: 'CR coil', t, I: 1.5, basis: 'allocated', event: ev.id, parents: [] });
      ev.outputs.push({ lot: lot.id, t, I: 1.5 }); L.events.set(ev.id, ev);
      const s = L.invoice(lot.id, buyer, t);
      return { lot: s.lot.id, inv: s.inv };
    } },
  // G: a lot cites a certified input that is not in the record
  phantom: { label: 'Lot cites a certified input that does not exist', expect: ['UNKNOWN'],
    run(L, { proc, buyer }) {
      const t = 300, fake = { id: 'L-CERT-9999', hash: sha256('nothing'), t };
      const ev = { n: ++L.evN, id: L.id('EV'), kind: 'process', reg: proc, ownC: 0, inputs: [{ lot: fake.id, t }], outputs: [] };
      const lot = forgeLot(L, { id: L.id('L'), producer: proc, owner: proc, product: 'CR coil', t: t / 1.05, I: 1.55, basis: 'batch-average', event: ev.id, parents: [fake] });
      ev.outputs.push({ lot: lot.id, t: lot.t, I: lot.I }); L.events.set(ev.id, ev);
      const s = L.invoice(lot.id, buyer, lot.t);
      return { lot: s.lot.id, inv: s.inv };
    } },
  // H: green lots paid for by steel that never enters the record (caught only at year close)
  offledger: { label: 'Green lots balanced by steel that never enters the record', expect: ['YEAR'],
    run(L, { mill, buyer }) {
      const p = L.plants.get(mill), q = L.poolOf(mill), t = 0.5 * (p.annualOutput - q.usedT);
      const lot = L.makeFromPool(mill, 'HR coil', t, 1.55);
      const s = L.invoice(lot.id, buyer, t);
      return { lot: s.lot.id, inv: s.inv, mill };
    } },
};
export { starText };
