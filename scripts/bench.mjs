// Measured run of StarLedger-ZK on the real plant list and the real green steel certificates.
// 1) honest flows: proof and verify times per action, and per chain depth (1 to 8 sales/batches)
// 2) attack suite: 13 kinds of cheating, each tried several times; count how many get through
import { fileURLToPath } from 'url';
import { readFileSync, writeFileSync, statSync } from 'fs';
import { init, Registry, Party, SCALE_I, KG, H, prove, verify, rnd } from '../lib/zkledger.mjs';
import { loadCerts } from '../research/starledger/web/core/certs.js';
await init();
const WEB = fileURLToPath(new URL('../research/starledger/web', import.meta.url));
const rows = JSON.parse(readFileSync(WEB + '/data/plants.json'));
const certs = loadCerts(JSON.parse(readFileSync(WEB + '/data/gsc.json')));
const I = x => BigInt(Math.round(x * SCALE_I)), T = x => BigInt(Math.round(x * KG));
const reg = new Registry();
let t0 = performance.now();
const plants = rows.map(r => new Party(reg, { id: BigInt(r.gz_sl), gei: I(r.baseline_gei_tco2e_per_t), cap: T(r.baseline_output_t),
  minI: 0n, pool: r.role === 'makes_own_iron_or_unclassified', reg: r.registration, name: r.name, role: r.role }));
const certP = certs.map((c, k) => new Party(reg, { id: 10000n + BigInt(k), gei: I(c.I), cap: T(c.qty), minI: I(c.I), pool: true, reg: c.id, name: c.unit }));
const setupMs = performance.now() - t0;
const mills = plants.filter(p => p.plant.pool), procs = plants.filter(p => !p.plant.pool);
console.log(`registered ${plants.length} gazette plants (${mills.length} iron-making pools) + ${certP.length} certificates in ${(setupMs / 1000).toFixed(1)} s`);

const times = { issue: [], step: [], transfer: [], claim: [], verify: { issue: [], step: [], transfer: [], claim: [] } };
const rec = (k, r) => { times[k].push(r.proveMs); if (r.verifyMs != null) times.verify[k].push(r.verifyMs); };
const pick = a => a[Math.floor(Math.random() * a.length)];
const STAR = [[5, 16000n], [4, 20000n], [3, 22000n]];
let invN = 0n; const inv = () => H(7n, 2026n, ++invN);

// --- honest chains of depth 1..8 (depth = number of sale or batch steps after the mill) ---
const depthRows = [];
for (let depth = 1; depth <= 8; depth++) {
  const m = pick(mills); let holder = m, tons = 1000;
  let r = await m.issue(m.plant.gei - I(0.3), T(tons)); rec('issue', r); let at = r.lot.at, total = r.proveMs;
  for (let s = 0; s < depth; s++) {
    if (s % 2 === 0) { const nx = pick(procs); r = await holder.sell(at, nx, T(tons)); rec('transfer', r); holder = nx; }
    else { const out = Math.floor(tons / 1.05); r = await holder.process([{ at, use: T(tons) }], T(out)); rec('step', r); tons = out; }
    if (!r.ok) throw new Error('honest step rejected: ' + r.reason);
    at = r.lot.at; total += r.proveMs;
  }
  const L = holder.lots.get(at), star = STAR.find(([, th]) => L.I < th);
  let claimMs = null, cv = null;
  if (star) { const p = await holder.claim(at, star[1], L.t, inv()); claimMs = p.ms; cv = await verify('claim', p.proof, p.publicSignals); times.claim.push(p.ms); times.verify.claim.push(cv.ms); }
  depthRows.push({ depth, steps: depth + 1, proveTotalMs: Math.round(total), finalI: Number(L.I) / SCALE_I, star: star ? star[0] : 0, buyerClaimMs: claimMs && Math.round(claimMs), buyerVerifyMs: cv && +cv.ms.toFixed(1) });
  console.log(depthRows.at(-1));
}

// --- the real certificate path: a public works buyer fills 5-star TMT orders from certificates ---
const buyer = new Party(reg);
const tmt5 = certP.filter((p, k) => certs[k].family === 'TMT bars' && certs[k].starCalc === 5).slice(0, 5);
const certRows = [];
for (const c of tmt5) {
  let r = await c.issue(c.plant.gei, T(Math.min(200, Number(c.plant.cap) / KG))); rec('issue', r);
  r = await c.sell(r.lot.at, buyer, r.lot.t, inv()); rec('transfer', r);
  const p = await buyer.claim(r.lot.at, 16000n, r.lot.t, invN); const v = await verify('claim', p.proof, p.publicSignals);
  times.claim.push(p.ms); times.verify.claim.push(v.ms);
  certRows.push({ cert: c.plant.reg, I: Number(c.plant.gei) / SCALE_I, fiveStarClaimVerified: v.ok });
}

// --- attack suite ---
const attacks = [];
async function attempt(name, fn, n = 5) {
  let through = 0, why = {};
  for (let i = 0; i < n; i++) {
    let res;
    try { res = await fn(); } catch (e) { res = { ok: false, reason: 'no proof can be made (circuit constraint fails)' }; }
    if (res.ok) through++; else why[res.reason] = (why[res.reason] || 0) + 1;
  }
  attacks.push({ name, tries: n, gotThrough: through, stoppedBy: why });
  console.log(name.padEnd(62), `${through}/${n} got through`, JSON.stringify(why));
}
const fresh = async () => { const m = pick(mills), p = pick(procs); let r = await m.issue(m.plant.gei, T(500)); r = await m.sell(r.lot.at, p, T(500)); return { m, p, at: r.lot.at }; };

await attempt('Processor understates its output intensity', async () => { const { p, at } = await fresh();
  return p.process([{ at, use: T(500) }], T(476), 2n, x => { x.outI = BigInt(x.outI) - 500n; }); });
await attempt('Processor uses a lower GEI than its registered one', async () => { const { p, at } = await fresh();
  return p.process([{ at, use: T(500) }], T(476), 2n, x => { x.gei = 1000n; }); });
await attempt('Input lot with a falsified (lower) intensity', async () => { const { p, at } = await fresh();
  return p.process([{ at, use: T(500) }], T(476), 2n, x => { x.inI[0] = BigInt(x.inI[0]) - 3000n; }); });
await attempt('More output than input (mass)', async () => { const { p, at } = await fresh();
  return p.process([{ at, use: T(500) }], T(600), 2n); });
await attempt('Sell more tonnes than the lot holds', async () => { const { p, at } = await fresh();
  return p.sell(at, buyer, T(501), inv()); });
await attempt('Sell the same lot twice (double sale)', async () => { const { p, at } = await fresh();
  const { input } = p.transferInput(at, buyer, T(500), inv()); const first = await prove('transfer', input);
  const a = await reg.submit('transfer', first); if (!a.ok) throw new Error('first sale failed');
  const second = await prove('transfer', { ...input, buyerSalt: rnd(), invoiceHash: inv() }); return reg.submit('transfer', second); });
await attempt("Sell someone else's lot", async () => { const { p, at } = await fresh();
  const thief = new Party(reg); const { input } = p.transferInput(at, thief, T(500), inv()); input.sk = thief.sk;
  return reg.submit('transfer', await prove('transfer', input)); });
await attempt('Edit the invoice after the proof (change invoice hash)', async () => { const { p, at } = await fresh();
  const { input } = p.transferInput(at, buyer, T(500), inv()); const pr = await prove('transfer', input);
  pr.publicSignals[5] = (BigInt(pr.publicSignals[5]) + 1n).toString(); return reg.submit('transfer', pr); });
await attempt('Redirect the sale to another buyer after the proof', async () => { const { p, at } = await fresh();
  const { input } = p.transferInput(at, buyer, T(500), inv()); const pr = await prove('transfer', input);
  pr.publicSignals[4] = new Party(reg).pk.toString(); return reg.submit('transfer', pr); });
await attempt('Certificate holder sells beyond its certified tonnes', async () => { const c = pick(certP);
  return c.issue(c.plant.gei, c.plant.cap + 1000n - c.state.drawnT); });
await attempt('Certificate holder issues below its certified intensity', async () => { const c = pick(certP);
  return c.issue(c.plant.gei - 500n, T(10)); });
await attempt('Mill replays an old pool state to reset its cap', async () => { const m = pick(mills);
  const { input } = m.issueInput(m.plant.gei, T(100)); const a = await reg.submit('issue', await prove('issue', input));
  if (!a.ok) throw new Error('first issue failed');
  return reg.submit('issue', await prove('issue', { ...input, salt: rnd(), newStSalt: rnd() })); });
await attempt('Buyer claims a star the lot does not have', async () => { const { p, at } = await fresh();
  const r = await p.sell(at, buyer, T(500), inv()); const L = buyer.lots.get(r.lot.at);
  const pr = await buyer.claim(r.lot.at, L.I, L.t, invN); return verify('claim', pr.proof, pr.publicSignals); });
await attempt('Forged proof (random numbers)', async () => { const { p, at } = await fresh();
  const pr = await prove('transfer', p.transferInput(at, buyer, T(500), inv()).input);
  pr.proof.pi_a[0] = (BigInt(pr.proof.pi_a[0]) ^ 12345n).toString(); return reg.submit('transfer', pr); });

const stat = a => { const s = [...a].sort((x, y) => x - y); return { n: s.length, medianMs: Math.round(s[Math.floor(s.length / 2)]), p95Ms: Math.round(s[Math.floor(s.length * 0.95)]) }; };
const out = {
  when: new Date().toISOString(), machine: '4 vCPU cloud container, Node 22, snarkjs 0.8 (Groth16, BN254), circom 2.2.3',
  setup: { gazettePlants: plants.length, ironMakingPools: mills.length, certificates: certP.length, registrySetupS: +(setupMs / 1000).toFixed(1) },
  constraints: { issue: 20451, step: 33538, transfer: 14092, claim: 11844 },
  provingKeyMB: Object.fromEntries(['issue', 'step', 'transfer', 'claim'].map(c => [c, +(statSync(`/tmp/zk2/build/${c}.zkey`).size / 1e6).toFixed(1)])),
  proofBytes: 256,
  prove: Object.fromEntries(['issue', 'step', 'transfer', 'claim'].map(k => [k, stat(times[k])])),
  verify: Object.fromEntries(['issue', 'step', 'transfer', 'claim'].map(k => [k, stat(times.verify[k])])),
  depth: depthRows, certificateOrders: certRows, attacks,
  attacksTotal: { tries: attacks.reduce((s, a) => s + a.tries, 0), gotThrough: attacks.reduce((s, a) => s + a.gotThrough, 0) },
  registry: { lots: reg.lots.n, nullifiers: reg.nullifiers.size, accepted: reg.log.filter(x => x.ok).length, rejected: reg.log.filter(x => !x.ok).length },
};
writeFileSync('/tmp/zk2/results_bench.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify({ prove: out.prove, verify: out.verify, attacksTotal: out.attacksTotal, registry: out.registry }, null, 1));
process.exit(0);
