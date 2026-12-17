// In-process client and prover (Node): the wallet talks to a Registry object directly.
import * as snarkjs from 'snarkjs';
import { join } from 'path';
import { BUILD } from './registry.mjs';
const S = x => (Array.isArray(x) ? x.map(S) : typeof x === 'bigint' ? x.toString() : x);
const quiet = { info() {}, debug() {}, warn() {}, error() {} };
export async function nodeProve(name, input) {
  const t0 = performance.now();
  const { proof, publicSignals } = await snarkjs.groth16.fullProve(S(input), join(BUILD, `${name}_js/${name}.wasm`), join(BUILD, `${name}.zkey`), quiet);
  return { name, proof, publicSignals, ms: performance.now() - t0 };
}
export const localClient = reg => ({
  async state() { return { root: reg.lots.root.toString(), plantRoot: reg.plants.root.toString() }; },
  async lotPath(i) { return reg.lots.path(i); },
  async plantPath(i) { return reg.plants.path(i); },
  async submit(kind, p, note) { return reg.submit(kind, p, note); },
  async checkClaim(p) { return reg.checkClaim(p); },
  async closeTarget(id) { return reg.closeTarget(id); },
});
