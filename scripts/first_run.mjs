import { fileURLToPath } from 'url';
import { readFileSync } from 'fs';
import { init, Registry, Party, SCALE_I, KG, H } from '../lib/zkledger.mjs';
await init();
const WEB = fileURLToPath(new URL('../research/starledger/web', import.meta.url));
const rows = JSON.parse(readFileSync(WEB + '/data/plants.json'));
const by = Object.fromEntries(rows.map(r => [r.registration, r]));
const I = x => BigInt(Math.round(x * SCALE_I)), T = x => BigInt(Math.round(x * KG));
const reg = new Registry();
const mk = (r, pool) => new Party(reg, { id: BigInt(r.gz_sl), gei: I(r.baseline_gei_tco2e_per_t), cap: T(r.baseline_output_t), minI: 0n, pool });
const hazira = mk(by.INSOE0001GJ, true), khopoli = mk(by.INSOE0252MH, false), buyer = new Party(reg);
console.log('Hazira GEI', by.INSOE0001GJ.baseline_gei_tco2e_per_t, 'Khopoli GEI', by.INSOE0252MH.baseline_gei_tco2e_per_t);
const t = [];
let r = await hazira.issue(I(1.97), T(1000), 1n); t.push(['issue (mill draws a green lot from its pool)', r]);
const inv1 = H(1n, 2026n, 1n);
r = await hazira.sell(r.lot.at, khopoli, T(1000), inv1); t.push(['sell (e-invoice to Khopoli)', r]);
r = await khopoli.process([{ at: r.lot.at, use: T(800) }], T(800 / 1.05), 2n); t.push(['process (HR coil to GI coil)', r]);
const gi = r.lot; console.log('GI coil intensity', Number(gi.I) / SCALE_I);
const inv2 = H(2n, 2026n, 7n);
r = await khopoli.sell(gi.at, buyer, T(500), inv2); t.push(['sell (e-invoice to the buyer)', r]);
for (const [star, th] of [[5, 16000n], [4, 20000n], [3, 22000n]]) {
  try { const p = await buyer.claim(r.lot.at, th, T(500), inv2); console.log(`claim ${star}-star: proof made in ${p.ms.toFixed(0)} ms`); }
  catch (e) { console.log(`claim ${star}-star: no proof possible (${String(e.message).split('\n')[0].slice(0, 60)})`); }
}
for (const [k, x] of t) console.log(k.padEnd(48), x.ok ? 'accepted' : 'REJECTED ' + x.reason, 'prove', x.proveMs.toFixed(0), 'ms verify', (x.verifyMs || 0).toFixed(0), 'ms');
console.log('registry lots', reg.lots.n, 'nullifiers', reg.nullifiers.size);
process.exit(0);
