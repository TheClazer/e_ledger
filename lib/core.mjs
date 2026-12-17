// Shared by the registry server, the firm wallets in the browser, and the scripts.
// Poseidon commitments, an append-only Merkle tree, and the names of the circuit rules.
import { buildPoseidon } from '../node_modules/circomlibjs/src/poseidon_wasm.js';

export const D = 20, PD = 10, K = 2;
export const SCALE_I = 10000;   // intensity carried in 1e-4 tCO2e per tonne
export const KG = 1000;         // tonnes carried in kg
export const STARS = [[5, 16000n], [4, 20000n], [3, 22000n]];   // India Green Steel Taxonomy, I < 1.6 / 2.0 / 2.2
export const PRODUCT = { 1: 'HR coil', 2: 'GI coil', 3: 'TMT bars', 4: 'Steel' };

let P = null;
export async function init() { if (!P) P = await buildPoseidon(); return P; }
export const H = (...xs) => P.F.toObject(P(xs.map(BigInt)));
export function rnd() { const b = new Uint8Array(31); globalThis.crypto.getRandomValues(b);
  return BigInt('0x' + Array.from(b, x => x.toString(16).padStart(2, '0')).join('')); }
export const pkOf = sk => H(sk);
export const lotLeaf = l => H(l.I, l.t, l.pk, l.product, l.salt);
export const plantLeaf = p => H(p.id, p.gei, p.cap, p.pk, p.minI);
export const stateLeaf = s => H(s.id, s.drawnT, s.drawnC, s.pk, s.salt);
export const toI = x => BigInt(Math.round(x * SCALE_I));
export const toT = x => BigInt(Math.round(x * KG));
export const fmtI = I => (Number(I) / SCALE_I).toFixed(4);
export const fmtT = t => (Number(t) / KG).toLocaleString('en-IN', { maximumFractionDigits: 1 });
export const starOf = I => (STARS.find(([, th]) => BigInt(I) < th) || [0])[0];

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
  leaf(i) { return this.layers[0].get(i); }
  get root() { return this.node(this.d, 0); }
  path(index) {
    const path = [], idx = []; let i = index;
    for (let l = 0; l < this.d; l++) { path.push(this.node(l, i ^ 1)); idx.push(i & 1); i >>= 1; }
    return { path, idx };
  }
}

// Which rule a failed witness broke: the outermost circuit template and line in the error.
const RULES = {
  Step: { 33: 'The plant record (its registered intensity, its key) is not the one on the public list',
    40: 'Malformed input flag', 47: 'An input lot is not in the registry as stated (its intensity, tonnes or owner were changed)',
    53: 'More tonnes taken from an input lot than it holds', 66: 'Mass rule: more output than input',
    67: 'Output must be more than zero', 68: 'Plant intensity out of range', 69: 'Output intensity out of range',
    74: 'Carbon rule: declared output intensity is higher than the carbon carried in', 75: 'Carbon rule: declared output intensity is lower than the carbon carried in' },
  Issue: { 28: 'The plant record is not the one on the public list', 36: 'This pool state is not in the registry',
    40: 'Intensity out of range', 41: 'Lot below the certified intensity of this pool', 42: 'Lot must be more than zero tonnes',
    45: 'Tonnes cap: the pool has no tonnes left for this lot', 46: 'Carbon budget: the pool has no carbon left for this lot' },
  Transfer: { 25: 'The seller does not hold this lot as stated (wrong owner, intensity or tonnes)',
    30: 'Sells more tonnes than the lot holds', 31: 'Sale must be more than zero tonnes' },
  Claim: { 21: 'The claimant does not hold this lot as stated', 22: 'The lot is not below the star threshold', 23: 'The lot holds fewer tonnes than claimed' },
  Close: { 27: 'The plant record is not the one on the public list', 34: 'This pool state is not in the registry',
    36: 'Year close: tonnes on the ledger differ from the verified output', 37: 'Year close: carbon on the ledger is below the verified emissions' },
  Declare: { 25: 'The declarant does not hold this lot as stated', 28: 'The lot is a different product than declared',
    29: 'Tonnes declared differ from the lot', 30: 'Declared intensity is below the carbon the lot carries' },
};
export function explain(err) {
  const msg = String(err?.message || err);
  const hits = [...msg.matchAll(/template (\w+?)_\d+ line: (\d+)/g)].map(m => [m[1], +m[2]]);
  for (let k = hits.length - 1; k >= 0; k--) { const [t, l] = hits[k]; if (RULES[t]?.[l]) return { rule: RULES[t][l], at: `${t}:${l}` }; }
  return { rule: hits.length ? 'A circuit constraint fails' : msg.split('\n')[0].slice(0, 160), at: hits.at(-1)?.join(':') || null };
}
