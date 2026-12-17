// End-to-end over HTTP: firm wallets prove locally, the server only sees proofs and public values.
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';
import { init, toI, toT, fmtI, H, STARS } from '../lib/core.mjs';
import { Wallet } from '../lib/wallet.mjs';
import { nodeProve } from '../lib/local.mjs';
import { httpClient } from '../lib/http.mjs';
await init();
const PORT = 8099, srv = spawn('node', [fileURLToPath(new URL('../app/server.mjs', import.meta.url))], { env: { ...process.env, PORT } });
await new Promise(r => srv.stdout.once('data', r));
const cl = httpClient(`http://localhost:${PORT}`);
const W = n => new Wallet(n, cl, nodeProve);
const mill = W('AM/NS Hazira'), coat = W('Uttam Galva Khopoli'), cert = W('ARS Steels'), buyer = W('Buyer');
const rs = await cl.reset({ INSOE0001GJ: mill.pk, INSOE0252MH: coat.pk, 'GSC26-001-1': cert.pk });
mill.setPlant(rs.roles.INSOE0001GJ); coat.setPlant(rs.roles.INSOE0252MH); cert.setPlant(rs.roles['GSC26-001-1']);
console.log('registered in', rs.setupMs, 'ms', rs.registry);
const ok = [], show = (k, t) => { ok.push([k, t.ok]); console.log(k.padEnd(44), t.ok ? 'ACCEPTED' : 'STOPPED ', (t.reason || '').slice(0, 90), t.proveMs ? Math.round(t.proveMs) + ' ms' : '', t.verifyMs ?? ''); };
let t = await mill.issue({ I: toI(1.97), t: toT(1000) }); show('mill issues 1000 t at 1.97', t);
const inv1 = H(1n, 2026n, 1n);
t = await mill.sell({ at: t.lot.at, toPk: coat.pk, tSold: toT(1000), invoiceHash: inv1 }); show('mill sells to Khopoli', t); coat.receive(t.opening);
const hr = t.opening.at;
t = await coat.process({ ins: [{ at: hr, use: toT(800) }], outT: toT(800 / 1.05) }); show('Khopoli makes GI coil', t); console.log('  GI coil I =', fmtI(t.lot.I));
const inv2 = H(2n, 2026n, 7n);
t = await coat.sell({ at: t.lot.at, toPk: buyer.pk, tSold: toT(500), invoiceHash: inv2 }); show('Khopoli sells 500 t to buyer', t); buyer.receive(t.opening);
const gi = t.opening.at;
for (const [s, th] of STARS) { t = await buyer.claim({ at: gi, threshold: th, tMin: toT(500), invoiceHash: inv2 }); show(`buyer claims ${s}-star on GI coil`, t); }
t = await cert.issue({ I: cert.plant.gei, t: toT(200), product: 3n }); show('certificate issues 200 t TMT', t);
const inv3 = H(3n, 2026n, 9n);
t = await cert.sell({ at: t.lot.at, toPk: buyer.pk, tSold: toT(200), invoiceHash: inv3 }); show('certificate sells to buyer', t); buyer.receive(t.opening);
t = await buyer.claim({ at: t.opening.at, threshold: 16000n, tMin: toT(200), invoiceHash: inv3 }); show('buyer claims 5-star on TMT', t);
// cheats
const expectStop = [];
t = await coat.process({ ins: [{ at: [...coat.lots.keys()].find(k => coat.lots.get(k).product === 1n), use: toT(100) }], outT: toT(95) }, { tamper: x => { x.outI = BigInt(x.outI) - 500n; } }); show('CHEAT understate output', t); expectStop.push(t);
const giLeft = [...coat.lots.entries()].find(([, L]) => L.product === 2n)[0];
const { input } = await coat.transferInput({ at: giLeft, toPk: buyer.pk, tSold: toT(100), invoiceHash: H(5n) });
const pr = await nodeProve('transfer', input); let e = await cl.submit('transfer', pr, 'first'); show('sale A of a lot', { ...e, ok: e.ok });
const pr2 = await nodeProve('transfer', { ...input, invoiceHash: H(6n) }); e = await cl.submit('transfer', pr2, 'second'); show('CHEAT sell the same lot again', e); expectStop.push(e);
const mc = await mill.close(); show('CHEAT close year early', mc); expectStop.push(mc);
srv.kill();
const bad = ok.filter(([k, v]) => (k.startsWith('CHEAT') || k.includes('-star on GI')) === v);
console.log(bad.length ? 'UNEXPECTED: ' + J(bad) : 'all outcomes as expected');
process.exit(bad.length ? 1 : 0);
function J(x) { return JSON.stringify(x); }
