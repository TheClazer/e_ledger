import { init, toI, toT, fmtI } from '../lib/core.mjs';
import { Registry } from '../lib/registry.mjs';
import { Wallet } from '../lib/wallet.mjs';
import { nodeProve, localClient } from '../lib/local.mjs';
await init();
const reg = new Registry(), cl = localClient(reg), m = new Wallet('mill', cl, nodeProve), m2 = new Wallet('m2', cl, nodeProve);
for (const [w, id] of [[m, 7n], [m2, 8n]]) { const r = reg.registerPlant({ id, gei: toI(2.2701), cap: toT(5000), minI: 0n, pk: w.pk, pool: true }); w.setPlant({ id, gei: toI(2.2701), cap: toT(5000), minI: 0n, pool: true, ...r }); }
await m.issue({ I: toI(1.97), t: toT(1000) });
const I = m.remainderI(); console.log('remainder', fmtI(I));
let t = await m.issue({ I, t: m.plant.cap - m.state.drawnT }); console.log('issue rest', t.ok, t.reason || '');
t = await m.close(); console.log('close', t.ok, t.reason || '', t.publicSignals);
t = await m.close(); console.log('close again', t.ok, t.reason || '');
// m2 tries to close with m's figures: witness binds plantId, so it must use its own
await m2.issue({ I: toI(2.2701), t: toT(5000) });
const inp = await m2.closeInput(); inp.plantId = 7n;
t = await m2.run('close', inp); console.log('close with other id', t.ok, t.reason || '');
t = await m2.close(); console.log('m2 close', t.ok, t.reason || '');
process.exit(0);
