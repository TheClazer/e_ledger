// EU importer's checker. Open a declaration file from an Indian exporter and get a yes or no, plus the
// CBAM cost at the proven value against the default value. It sees the product, tonnes, declared
// intensity and a shipping-bill hash. It never sees the mill, the prices or anyone's volumes.
//   node eu-checker/server.mjs --port 7200 --registry http://localhost:7000
import { fileURLToPath } from 'url';
import { readFileSync } from 'fs';
import { join } from 'path';
import * as snarkjs from 'snarkjs';
import { args, serve, call, fieldOf, sha256 } from '../lib/sys.mjs';
import { compare, SOURCES } from '../lib/cbam.mjs';
import { BUILD } from '../lib/registry.mjs';

const A = args(), ROOT = fileURLToPath(new URL('..', import.meta.url));
const CFG = JSON.parse(readFileSync(join(ROOT, 'demo/firms.json'), 'utf8'));
const PORT = +(A.port || 7200), REG = A.registry || CFG.registry;
const VK = JSON.parse(readFileSync(join(BUILD, 'declare.vkey.json')));
const PRODUCT_OF_CN = { '7208': 1, '7210': 2, '7214': 3, '7207': 4 };
const quiet = { info() {}, debug() {}, warn() {}, error() {} };

async function check(d) {
  const checks = [], add = (name, ok, detail) => checks.push({ name, ok, detail });
  const sig = d.publicSignals || [];
  // public signals of the declare circuit: nullifier, root, cn, tExp (kg), declaredI (1e-4 t/t), invoiceHash
  const t0 = performance.now();
  let proofOk = false;
  try { proofOk = await snarkjs.groth16.verify(VK, sig, d.proof, quiet); } catch {}
  const verifyMs = performance.now() - t0;
  add('Proof is valid for the stated figures', proofOk, proofOk ? `Groth16 check in ${verifyMs.toFixed(1)} ms` : 'the proof does not match these numbers');
  const match = sig.length === 6 && +sig[2] === PRODUCT_OF_CN[d.cn] && +sig[3] === Math.round(d.tonnes * 1000) && +sig[4] === Math.round(d.declaredIntensity * 1e4);
  add('Figures in the file are the ones the proof covers', match, match ? `CN ${d.cn}, ${d.tonnes} t, ${d.declaredIntensity} t CO2e/t` : 'the readable figures were changed after proving');
  const sbOk = sig.length === 6 && BigInt(sig[5]) === fieldOf(sha256(`SB|${d.shippingBill}`));
  add('Bound to this shipping bill', sbOk, sbOk ? d.shippingBill : 'the proof was made for another shipping bill');
  let regOk = false, regDetail = 'registry unreachable';
  try {
    const root = await call(REG, `/api/root/${sig[1]}`);
    const e = await call(REG, `/api/nullifier/${sig[0]}`).catch(x => (x.code === 404 ? null : Promise.reject(x)));
    regOk = root.known && !!e && e.kind === 'declare' && e.signals.join() === sig.map(String).join();
    regDetail = !root.known ? 'built on a registry state that never existed' : !e ? 'this declaration was never recorded at the registry'
      : e.signals.join() !== sig.map(String).join() ? `this lot was already declared in registry entry #${e.n} with other figures` : `registry entry #${e.n}, lot spent once`;
  } catch {}
  add('Recorded once at the Indian registry', regOk, regDetail);
  const ok = checks.every(c => c.ok);
  const cost = PRODUCT_OF_CN[d.cn] ? compare({ product: PRODUCT_OF_CN[d.cn], I: d.declaredIntensity, tonnes: d.tonnes, year: d.year || 2026 }) : null;
  return { ok, checks, verifyMs: +verifyMs.toFixed(1), cost, sources: SOURCES,
    sees: { cn: d.cn, product: d.product, tonnes: d.tonnes, declaredIntensity: d.declaredIntensity, shippingBill: d.shippingBill, exporter: d.exporter } };
}

serve(PORT, [
  ['POST', /^\/api\/check$/, ({ body }) => check(body)],
  ['GET', /^\/api\/config$/, () => ({ registry: REG })],
], { pub: join(ROOT, 'eu-checker/public'), onListen: () => console.log(`eu-checker: http://localhost:${PORT}  (registry ${REG})`) });
