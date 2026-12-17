// Registry-side cost of the published root, and proof size, at 100k and 1M lots.
import { Log, checkProof } from './core/disclose.js';
import { sha256 } from './core/sha256.js';
for (const n of [100000, 1000000]) {
  const lots = new Map(); for (let i = 0; i < n; i++) lots.set('L' + i, { hash: sha256('x' + i) });
  const log = new Log(); let t0 = performance.now(); log.sync({ lots }); const root = log.root(); const tBuild = performance.now() - t0;
  t0 = performance.now(); let ok = 0; for (let k = 0; k < 1000; k++) { const id = 'L' + ((k * 7919) % n); if (checkProof(id, log.hash.get(id), log.proof(id), root)) ok++; }
  const tProof = (performance.now() - t0) / 1000, bytes = JSON.stringify(log.proof('L1')).length;
  console.log(JSON.stringify({ lots: n, buildMs: Math.round(tBuild), proofAndCheckMs: +tProof.toFixed(3), proofBytes: bytes, ok }));
}
