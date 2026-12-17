// Proving runs in a worker on the firm's own machine, so the page stays live while it works.
import * as snarkjs from 'snarkjs';
const files = {};
const quiet = { info() {}, debug() {}, warn() {}, error() {} };
async function load(name) {
  if (!files[name]) files[name] = (async () => {
    const [w, z] = await Promise.all([fetch(`/build/${name}_js/${name}.wasm`), fetch(`/build/${name}.zkey`)]);
    return { wasm: { type: 'mem', data: new Uint8Array(await w.arrayBuffer()) }, zkey: { type: 'mem', data: new Uint8Array(await z.arrayBuffer()) },
      bytes: (+w.headers.get('content-length') || 0) + (+z.headers.get('content-length') || 0) };
  })();
  return files[name];
}
self.onmessage = async ({ data }) => {
  const { id, op, name, input } = data;
  try {
    if (op === 'warm') { const f = await load(name); self.postMessage({ id, ok: true, bytes: f.bytes }); return; }
    const f = await load(name), t0 = performance.now();
    // the witness fails here if any rule of the circuit does not hold
    const { proof, publicSignals } = await snarkjs.groth16.fullProve(input, f.wasm, f.zkey, quiet);
    self.postMessage({ id, ok: true, proof, publicSignals, ms: performance.now() - t0 });
  } catch (e) {
    self.postMessage({ id, ok: false, error: String(e && e.message || e) });
  }
};
