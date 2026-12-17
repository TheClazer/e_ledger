// StarLedger-ZK: a private registry of steel lots. Every lot is a Poseidon commitment in an
// append-only Merkle log; every action (issue from a pool, process a batch, sell on an
// e-invoice) is accepted only with a Groth16 proof that the carbon rules held. Spent lots
// publish a nullifier, so a lot cannot be sold twice. The registry sees commitments,
// nullifiers and proofs, never intensities, tonnes, suppliers or buyers.
import { fileURLToPath } from 'url';
import { buildPoseidon } from 'circomlibjs';
import * as snarkjs from 'snarkjs';
import { readFileSync } from 'fs';
import { randomBytes } from 'crypto';
import { join } from 'path';

export const BUILD = process.env.ZK_BUILD || fileURLToPath(new URL('../build/', import.meta.url));
export const D = 20, PD = 10, K = 2;
export const SCALE_I = 10000;   // intensity in 1e-4 tCO2e per tonne
export const KG = 1000;         // tonnes carried as kg

let P = null;
export async function init() { if (!P) P = await buildPoseidon(); return P; }
export const H = (...xs) => P.F.toObject(P(xs.map(BigInt)));
export const rnd = () => BigInt('0x' + randomBytes(31).toString('hex'));
export const pkOf = sk => H(sk);
export const lotLeaf = l => H(l.I, l.t, l.pk, l.product, l.salt);
export const plantLeaf = p => H(p.id, p.gei, p.cap, p.pk, p.minI);
export const stateLeaf = s => H(s.id, s.drawnT, s.drawnC, s.pk, s.salt);

// Append-only Poseidon Merkle tree with precomputed empty subtrees.
export class Tree {
  constructor(depth) {
    this.d = depth; this.n = 0; this.layers = Array.from({ length: depth + 1 }, () => new Map());
    this.zero = [0n]; for (let i = 0; i < depth; i++) this.zero.push(H(this.zero[i], this.zero[i]));
  }
  node(l, i) { return this.layers[l].get(i) ?? this.zero[l]; }
  append(leaf) {
    let i = this.n++, v = BigInt(leaf); const at = i;
    this.layers[0].set(i, v);
    for (let l = 0; l < this.d; l++) {
      const s = i ^ 1, left = i & 1 ? this.node(l, s) : v, right = i & 1 ? v : this.node(l, s);
      v = H(left, right); i >>= 1; this.layers[l + 1].set(i, v);
    }
    return at;
  }
  get root() { return this.node(this.d, 0); }
  path(index) {
    const path = [], idx = []; let i = index;
    for (let l = 0; l < this.d; l++) { path.push(this.node(l, i ^ 1)); idx.push(i & 1); i >>= 1; }
    return { path, idx };
  }
}

const art = {};
function artifacts(name) {
  if (!art[name]) art[name] = { wasm: join(BUILD, `${name}_js/${name}.wasm`), zkey: join(BUILD, `${name}.zkey`),
    vkey: JSON.parse(readFileSync(join(BUILD, `${name}.vkey.json`))) };
  return art[name];
}
const S = x => (Array.isArray(x) ? x.map(S) : typeof x === 'bigint' ? x.toString() : x);
export async function prove(name, input) {
  const a = artifacts(name), t0 = performance.now();
  const { proof, publicSignals } = await snarkjs.groth16.fullProve(S(input), a.wasm, a.zkey);
  return { name, proof, publicSignals, ms: performance.now() - t0 };
}
export async function verify(name, proof, publicSignals) {
  const t0 = performance.now();
  const ok = await snarkjs.groth16.verify(artifacts(name).vkey, publicSignals, proof);
  return { ok, ms: performance.now() - t0 };
}

// The public registry. It holds two trees (registered plants, lots) and the spent-nullifier set,
// and accepts an action only if its proof verifies against a root it has published.
export class Registry {
  constructor() {
    this.plants = new Tree(PD); this.lots = new Tree(D); this.roots = new Set([this.lots.root]);
    this.nullifiers = new Set(); this.log = []; this.plantIndex = new Map();
  }
  registerPlant(p) { const i = this.plants.append(plantLeaf(p)); this.plantIndex.set(p.id, i); return i; }
  genesis(leaf) { const i = this.lots.append(leaf); this.roots.add(this.lots.root); return i; }
  async submit(kind, { proof, publicSignals }) {
    const sig = publicSignals.map(BigInt);
    const layout = { issue: { nul: [0], add: [1, 2], root: 3, plantRoot: 4 },
      step: { nul: [0, 1], add: [2, 3, 4], root: 5, plantRoot: 6 },
      transfer: { nul: [0], add: [1, 2], root: 3 } }[kind];
    const reject = reason => { this.log.push({ kind, ok: false, reason }); return { ok: false, reason }; };
    if (!this.roots.has(sig[layout.root])) return reject('unknown registry root');
    if (layout.plantRoot != null && sig[layout.plantRoot] !== this.plants.root) return reject('unknown plant list');
    const nul = layout.nul.map(i => sig[i]).filter(x => x !== 0n);
    if (new Set(nul).size !== nul.length || nul.some(x => this.nullifiers.has(x))) return reject('already spent (nullifier seen before)');
    const v = await verify(kind, proof, publicSignals);
    if (!v.ok) return reject('proof does not verify');
    nul.forEach(x => this.nullifiers.add(x));
    const at = layout.add.map(i => (sig[i] === 0n ? null : this.lots.append(sig[i])));
    this.roots.add(this.lots.root);
    this.log.push({ kind, ok: true, verifyMs: v.ms });
    return { ok: true, at, verifyMs: v.ms };
  }
}

// A participant keeps its own secrets: key, plant record, pool state and lot openings.
export class Party {
  constructor(reg, plant = null) {
    this.reg = reg; this.sk = rnd(); this.pk = pkOf(this.sk); this.lots = new Map(); this.plant = null;
    if (plant) {
      this.plant = { ...plant, pk: this.pk };
      reg.registerPlant(this.plant);
      if (plant.pool) {
        this.state = { id: plant.id, drawnT: 0n, drawnC: 0n, pk: this.pk, salt: rnd() };
        this.state.at = reg.genesis(stateLeaf(this.state));
      }
    }
  }
  plantProof() { const { path, idx } = this.reg.plants.path(this.reg.plantIndex.get(this.plant.id)); return { plantPath: path, plantIdx: idx }; }
  plantInputs() { const p = this.plant; return { sk: this.sk, plantId: p.id, gei: p.gei, cap: p.cap, minI: p.minI, ...this.plantProof() }; }

  issueInput(I, t, product = 1n) {
    const s = this.state, st = this.reg.lots.path(s.at);
    const lot = { I: BigInt(I), t: BigInt(t), pk: this.pk, product: BigInt(product), salt: rnd() };
    const next = { ...s, drawnT: s.drawnT + lot.t, drawnC: s.drawnC + lot.t * lot.I, salt: rnd() };
    const input = { root: this.reg.lots.root, plantRoot: this.reg.plants.root, ...this.plantInputs(),
      drawnT: s.drawnT, drawnC: s.drawnC, stSalt: s.salt, stPath: st.path, stIdx: st.idx,
      I: lot.I, t: lot.t, product: lot.product, salt: lot.salt, newStSalt: next.salt };
    return { input, lot, next };
  }
  async issue(I, t, product = 1n, tamper = null) {
    const { input, lot, next } = this.issueInput(I, t, product);
    if (tamper) tamper(input);
    const p = await prove('issue', input);
    const r = await this.reg.submit('issue', p);
    if (r.ok) { this.state = { ...next, at: r.at[0] }; lot.at = r.at[1]; this.lots.set(lot.at, lot); }
    return { ...r, proveMs: p.ms, lot };
  }

  stepInput(ins, outT, product = 2n) {
    // ins: [{ at, use }] lots this plant owns; the unused part of each comes back as change
    const act = [], inI = [], inT = [], inP = [], inS = [], inPath = [], inIdx = [], chT = [], chS = [];
    let emb = 0n, tin = 0n;
    for (let k = 0; k < K; k++) {
      const x = ins[k];
      if (!x) { act.push(0); inI.push(0n); inT.push(0n); inP.push(0n); inS.push(0n);
        inPath.push(Array(D).fill(0n)); inIdx.push(Array(D).fill(0)); chT.push(0n); chS.push(0n); continue; }
      const L = this.lots.get(x.at), pth = this.reg.lots.path(x.at), use = BigInt(x.use);
      act.push(1); inI.push(L.I); inT.push(L.t); inP.push(L.product); inS.push(L.salt);
      inPath.push(pth.path); inIdx.push(pth.idx); chT.push(L.t - use); chS.push(rnd());
      emb += use * L.I; tin += use;
    }
    const tOut = BigInt(outT), total = this.plant.gei * tOut + emb, outI = total / tOut;
    const out = { I: outI, t: tOut, pk: this.pk, product: BigInt(product), salt: rnd() };
    const input = { root: this.reg.lots.root, plantRoot: this.reg.plants.root, ...this.plantInputs(),
      active: act, inI, inT, inProduct: inP, inSalt: inS, inPath, inIdx, changeT: chT, changeSalt: chS,
      outI: out.I, outT: out.t, outProduct: out.product, outSalt: out.salt };
    return { input, out, ins };
  }
  async process(ins, outT, product = 2n, tamper = null) {
    const { input, out } = this.stepInput(ins, outT, product);
    if (tamper) tamper(input);
    const p = await prove('step', input);
    const r = await this.reg.submit('step', p);
    if (r.ok) {
      ins.forEach((x, k) => { const L = this.lots.get(x.at); this.lots.delete(x.at);
        if (r.at[k] != null) this.lots.set(r.at[k], { ...L, t: BigInt(input.changeT[k]), salt: BigInt(input.changeSalt[k]), at: r.at[k] }); });
      out.at = r.at[K]; this.lots.set(out.at, out);
    }
    return { ...r, proveMs: p.ms, lot: out };
  }

  transferInput(at, buyer, tSold, invoiceHash = rnd()) {
    const L = this.lots.get(at), pth = this.reg.lots.path(at);
    const bl = { I: L.I, t: BigInt(tSold), pk: buyer.pk, product: L.product, salt: rnd() };
    const input = { root: this.reg.lots.root, buyerPk: buyer.pk, invoiceHash: BigInt(invoiceHash), sk: this.sk,
      I: L.I, t: L.t, product: L.product, salt: L.salt, path: pth.path, idx: pth.idx,
      tSold: bl.t, buyerSalt: bl.salt, changeSalt: rnd() };
    return { input, bl, L };
  }
  async sell(at, buyer, tSold, invoiceHash = rnd(), tamper = null) {
    const { input, bl, L } = this.transferInput(at, buyer, tSold, invoiceHash);
    if (tamper) tamper(input);
    const p = await prove('transfer', input);
    const r = await this.reg.submit('transfer', p);
    if (r.ok) {
      this.lots.delete(at);
      if (L.t - bl.t > 0n) this.lots.set(r.at[1], { ...L, t: L.t - bl.t, salt: BigInt(input.changeSalt), at: r.at[1] });
      bl.at = r.at[0]; buyer.lots.set(bl.at, bl);   // the opening travels with the e-invoice
    }
    return { ...r, proveMs: p.ms, lot: bl, proof: p };
  }

  claimInput(at, threshold, tMin, invoiceHash) {
    const L = this.lots.get(at), pth = this.reg.lots.path(at);
    return { root: this.reg.lots.root, threshold: BigInt(threshold), tMin: BigInt(tMin), invoiceHash: BigInt(invoiceHash),
      sk: this.sk, I: L.I, t: L.t, product: L.product, salt: L.salt, path: pth.path, idx: pth.idx };
  }
  async claim(at, threshold, tMin, invoiceHash, tamper = null) {
    const input = this.claimInput(at, threshold, tMin, invoiceHash);
    if (tamper) tamper(input);
    return prove('claim', input);
  }
}
