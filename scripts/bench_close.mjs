// Year-close benchmark and attacks; merges into results/bench.json.
import fs from 'node:fs';
import { init, toI, toT } from '../lib/core.mjs';
import { Registry } from '../lib/registry.mjs';
import { Wallet } from '../lib/wallet.mjs';
import { nodeProve, localClient } from '../lib/local.mjs';
await init();
const N = Number(process.argv[2] || 8);
const reg = new Registry(), cl = localClient(reg);
const plants = JSON.parse(fs.readFileSync(new URL('../data/plants.json', import.meta.url))).map(p => ({ ...p, gei: p.baseline_gei_tco2e_per_t })).filter(p => p.gei > 1.6).slice(0, 3 * N);
let idn = 1n;
function mk(p, capT) {
  const w = new Wallet(p.name || 'mill', cl, nodeProve), id = idn++;
  const rec = { id, gei: toI(p.gei), cap: toT(capT), minI: 0n, pk: w.pk, pool: true };
  w.setPlant({ ...rec, ...reg.registerPlant(rec) });
  return w;
}
const proveMs = [], verifyMs = [];
const med = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const p95 = a => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(0.95 * s.length))]; };
const atk = { early: [], cheap: [], other: [], again: [] };
const why = r => r.ok ? 'got through' : r.stage === 'witness' ? 'no proof can be made (circuit constraint fails)' : r.stage === 'verify' ? 'proof does not verify' : 'registry check: ' + r.reason;
for (let k = 0; k < N; k++) {
  const p = plants[k], cap = 2000 + 500 * k;
  // honest year: sell 40% greener than average, then the remainder, then close
  const w = mk(p, cap), g = toI(p.gei);
  await w.issue({ I: g * 85n / 100n, t: toT(cap * 0.4) });
  // attack 1: close early
  atk.early.push(await w.close());
  await w.issue({ I: w.remainderI(), t: w.plant.cap - w.state.drawnT });
  const r = await w.close();
  if (!r.ok) throw new Error('honest close failed: ' + r.reason);
  proveMs.push(r.proveMs); verifyMs.push(r.entry?.verifyMs ?? r.verifyMs);
  // attack 2: close again (replay of the year)
  atk.again.push(await w.close());
  // attack 3: sell whole year below its average, then close
  const c = mk(plants[N + k], 1000);
  await c.issue({ I: toI(plants[N + k].gei) * 87n / 100n, t: toT(1000) });
  atk.cheap.push(await c.close());
  // attack 4: close using another plant's id
  const o = mk(plants[2 * N + k], 1000);
  await o.issue({ I: toI(plants[2 * N + k].gei), t: toT(1000) });
  const inp = await o.closeInput(); inp.plantId = 1n;
  atk.other.push(await o.run('close', inp));
}
const names = { early: 'Mill closes its year before all verified output is on the ledger', cheap: 'Mill sells its whole year below its verified average, then closes', other: "Mill closes using another plant's registration", again: 'Mill closes the same year twice' };
const b = JSON.parse(fs.readFileSync('results/bench.json'));
b.prove.close = { n: N, medianMs: Math.round(med(proveMs)), p95Ms: Math.round(p95(proveMs)) };
b.verify.close = { n: N, medianMs: Math.round(med(verifyMs)), p95Ms: Math.round(p95(verifyMs)) };
b.constraints.close = 18413;
b.provingKeyMB.close = +(fs.statSync('build/close.zkey').size / 1e6).toFixed(1);
b.attacks = b.attacks.filter(a => !Object.values(names).includes(a.name));
for (const [k, rs] of Object.entries(atk)) {
  const stoppedBy = {}; let got = 0;
  for (const r of rs) { if (r.ok) got++; else stoppedBy[why(r)] = (stoppedBy[why(r)] || 0) + 1; }
  b.attacks.push({ name: names[k], tries: rs.length, gotThrough: got, stoppedBy });
}
b.attacksTotal = { tries: b.attacks.reduce((s, a) => s + a.tries, 0), gotThrough: b.attacks.reduce((s, a) => s + a.gotThrough, 0) };
b.closeBench = { when: new Date().toISOString(), mills: N };
fs.writeFileSync('results/bench.json', JSON.stringify(b, null, 2));
console.log('close prove', b.prove.close, 'verify', b.verify.close);
for (const a of b.attacks.slice(-4)) console.log(a.name, a.tries, a.gotThrough, JSON.stringify(a.stoppedBy));
console.log('total', b.attacksTotal, 'kinds', b.attacks.length);
process.exit(0);
