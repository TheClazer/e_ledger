// The public registry (Node). It keeps the list of registered plants and certificates, the
// log of lot commitments, the set of spent tags (nullifiers) and every root it has published.
// It accepts an action only if its Groth16 proof verifies against one of its own roots.
// It never sees an intensity, a tonnage, a supplier or a buyer.
import { fileURLToPath } from 'url';
import * as snarkjs from 'snarkjs';
import { readFileSync } from 'fs';
import { join } from 'path';
import { Tree, H, plantLeaf, stateLeaf, D, PD } from './core.mjs';

export const BUILD = process.env.ZK_BUILD || fileURLToPath(new URL('../build/', import.meta.url));
const VK = {};
const vkey = n => (VK[n] ??= JSON.parse(readFileSync(join(BUILD, `${n}.vkey.json`))));
export async function verify(name, proof, publicSignals) {
  const t0 = performance.now();
  let ok = false;
  try { ok = await snarkjs.groth16.verify(vkey(name), publicSignals, proof, { info() {}, debug() {}, warn() {}, error() {} }); } catch { ok = false; }
  return { ok, ms: performance.now() - t0 };
}

// Public-signal layout of each circuit: outputs first, then the public inputs.
export const LAYOUT = {
  issue: { names: ['nullifier', 'stateLeaf', 'lotLeaf', 'root', 'plantRoot'], nul: [0], add: [1, 2], root: 3, plantRoot: 4 },
  step: { names: ['nullifier1', 'nullifier2', 'change1', 'change2', 'outLeaf', 'root', 'plantRoot'], nul: [0, 1], add: [2, 3, 4], root: 5, plantRoot: 6 },
  transfer: { names: ['nullifier', 'buyerLeaf', 'changeLeaf', 'root', 'buyerPk', 'invoiceHash'], nul: [0], add: [1, 2], root: 3 },
  close: { names: ['nullifier', 'root', 'plantRoot', 'closeT', 'closeC', 'plantId'], nul: [0], add: [], root: 1, plantRoot: 2 },
  claim: { names: ['root', 'threshold', 'tMin', 'invoiceHash'], nul: [], add: [], root: 0 },
  declare: { names: ['nullifier', 'root', 'cn', 'tExp', 'declaredI', 'invoiceHash'], nul: [0], add: [], root: 1 },
};

export class Registry {
  constructor() {
    this.plants = new Tree(PD); this.lots = new Tree(D); this.roots = new Set([this.lots.root]);
    this.nullifiers = new Set(); this.log = []; this.plantIndex = new Map(); this.records = new Map(); this.closed = new Map();
  }
  // Regulator: bind a gazette row or a certificate to the operator's public key.
  registerPlant(rec) {
    const i = this.plants.append(plantLeaf(rec)); this.plantIndex.set(rec.id, i); this.records.set(rec.id, { ...rec, index: i });
    let stateAt = null;
    if (rec.pool) { stateAt = this.lots.append(stateLeaf({ id: rec.id, drawnT: 0n, drawnC: 0n, pk: rec.pk, salt: 0n })); this.roots.add(this.lots.root); }
    this.records.get(rec.id).stateAt = stateAt;
    return { index: i, stateAt };
  }
  // The year-close numbers a pool must meet: verified output, and verified emissions less
  // one rounding unit per kilogram (lots carry intensities rounded down).
  closeTarget(id) { const r = this.records.get(BigInt(id)); return { closeT: r.cap, closeC: r.cap * r.gei - r.cap }; }

  public() {
    return { root: this.lots.root.toString(), plantRoot: this.plants.root.toString(), lots: this.lots.n, plants: this.plants.n,
      nullifiers: this.nullifiers.size, roots: this.roots.size, accepted: this.log.filter(x => x.ok).length,
      rejected: this.log.filter(x => !x.ok).length };
  }
  async submit(kind, { proof, publicSignals }, note = '') {
    const L = LAYOUT[kind], t0 = Date.now();
    const entry = { n: this.log.length + 1, kind, note, at: new Date().toISOString(), bytes: 256, signals: publicSignals.map(String) };
    const reject = (reason, stage) => { Object.assign(entry, { ok: false, reason, stage }); this.log.push(entry); return entry; };
    if (!L || !Array.isArray(publicSignals) || publicSignals.length !== L.names.length) return reject('malformed submission', 'registry');
    let sig;
    try { sig = publicSignals.map(BigInt); } catch { return reject('malformed submission', 'registry'); }
    if (!this.roots.has(sig[L.root])) return reject('Built against a registry state that never existed', 'registry');
    if (L.plantRoot != null && sig[L.plantRoot] !== this.plants.root) return reject('Built against a plant list that is not the current one', 'registry');
    if (kind === 'close') {
      // circom puts public inputs in the order they are declared: closeT, closeC, then plantId
      const id = sig[5], rec = this.records.get(id);
      if (!rec || !rec.pool) return reject('No pool registered under this plant id', 'registry');
      if (this.closed.has(id)) return reject('This pool has already closed its year', 'registry');
      const tg = this.closeTarget(id);
      if (sig[3] !== tg.closeT || sig[4] !== tg.closeC) return reject('Year-close figures are not the verified ones for this plant', 'registry');
    }
    const nul = L.nul.map(i => sig[i]).filter(x => x !== 0n);
    if (new Set(nul).size !== nul.length || nul.some(x => this.nullifiers.has(x))) return reject('Already spent: this spent-tag has been seen before', 'registry');
    const v = await verify(kind, proof, publicSignals);
    entry.verifyMs = +v.ms.toFixed(1);
    if (!v.ok) return reject('The proof does not verify for these public values', 'verify');
    nul.forEach(x => this.nullifiers.add(x));
    if (kind === 'close') this.closed.set(sig[5], entry.n);
    entry.added = L.add.map(i => (sig[i] === 0n ? null : this.lots.append(sig[i])));
    this.roots.add(this.lots.root);
    Object.assign(entry, { ok: true, root: this.lots.root.toString(), ms: Date.now() - t0 });
    this.log.push(entry);
    return entry;
  }
  // A claim is checked, not stored: anyone (an auditor, a tender portal) can run this.
  async checkClaim({ proof, publicSignals }) {
    const sig = publicSignals.map(BigInt);
    if (!this.roots.has(sig[0])) return { ok: false, reason: 'Built against a registry state that never existed' };
    const v = await verify('claim', proof, publicSignals);
    return { ok: v.ok, verifyMs: +v.ms.toFixed(1), threshold: sig[1].toString(), tMin: sig[2].toString(), invoiceHash: sig[3].toString(),
      reason: v.ok ? null : 'The proof does not verify for these public values' };
  }
}
