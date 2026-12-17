// Declare layer: a proven lot becomes a CBAM declaration; under-declaring and declaring twice are stopped.
import { init, toI, toT, fmtI, H } from '../lib/core.mjs';
import { Registry } from '../lib/registry.mjs';
import { Wallet } from '../lib/wallet.mjs';
import { nodeProve, localClient } from '../lib/local.mjs';
import { compare } from '../lib/cbam.mjs';
await init();
const reg = new Registry(), cl = localClient(reg);
const mill = new Wallet('mill', cl, nodeProve), coat = new Wallet('coater', cl, nodeProve);
const r1 = reg.registerPlant({ id: 1n, gei: toI(2.2701), cap: toT(5000), minI: 0n, pk: mill.pk, pool: true });
mill.setPlant({ id: 1n, gei: toI(2.2701), cap: toT(5000), minI: 0n, pool: true, ...r1 });
const r2 = reg.registerPlant({ id: 251n, gei: toI(0.1739), cap: toT(1203926), minI: 0n, pk: coat.pk, pool: false });
coat.setPlant({ id: 251n, gei: toI(0.1739), cap: toT(1203926), minI: 0n, pool: false, ...r2 });
let fail = 0; const expect = (k, t, ok) => { const good = t.ok === ok; if (!good) fail++;
  console.log((good ? 'ok  ' : 'FAIL'), k.padEnd(44), t.ok ? 'ACCEPTED' : 'STOPPED', t.stage, t.reason || '', t.proveMs ? Math.round(t.proveMs) + ' ms' : ''); };
let t = await mill.issue({ I: toI(1.97), t: toT(1000) }); expect('mill issues 1000 t HR coil at 1.97', t, true);
t = await mill.sell({ at: t.lot.at, toPk: coat.pk, tSold: toT(1000), invoiceHash: H(1n, 2026n) }); expect('mill sells to coater on e-invoice', t, true); coat.receive(t.opening);
t = await coat.process({ ins: [{ at: t.opening.at, use: toT(800) }], outT: toT(800 / 1.05) }); expect('coater makes GI coil', t, true);
const gi = t.lot; console.log('     GI lot', fmtI(gi.I), 't/t,', Number(gi.t) / 1000, 't');
const exp = H(2n, 7210n, 2026n);
const lie = await coat.declare({ at: gi.at, cn: 2n, declaredI: toI(1.5), invoiceHash: exp }); expect('declare GI at 1.5 (below what it carries)', lie, false);
const wrongCn = await coat.declare({ at: gi.at, cn: 1n, declaredI: gi.I, invoiceHash: exp }); expect('declare GI lot as HR coil', wrongCn, false);
const half = await coat.declare({ at: gi.at, cn: 2n, declaredI: gi.I, invoiceHash: exp }, { tamper: x => { x.tExp = x.tExp / 2n; } }); expect('declare half the tonnes as the whole lot', half, false);
const lot = { ...coat.lots.get(gi.at) }, path = await cl.lotPath(gi.at);
const up = (gi.I + 99n) / 100n * 100n;   // round up to 2 decimals, as a declarant would
const ok = await coat.declare({ at: gi.at, cn: 2n, declaredI: up, invoiceHash: exp }); expect('declare GI at ' + fmtI(up) + ' (honest, rounded up)', ok, true);
// declare the same lot again: rebuild the witness from the kept opening, the registry sees the spent tag
coat.lots.set(gi.at, lot);
const again = await coat.declare({ at: gi.at, cn: 2n, declaredI: up, invoiceHash: H(3n) }); expect('declare the same lot a second time', again, false);
const c = compare({ product: 2, I: Number(up) / 1e4, tonnes: Number(gi.t) / 1000, year: 2026 });
console.log(`     2026 CBAM on ${c.tonnes} t: default EUR ${c.defaultEurT.toFixed(1)}/t, proven EUR ${c.provenEurT.toFixed(1)}/t, saves EUR ${Math.round(c.saveEur)} (Rs ${(c.saveInr / 1e5).toFixed(2)} lakh)`);
console.log('public signals of the accepted declaration:', ok.publicSignals?.length, 'values; prove', Math.round(ok.proveMs), 'ms, verify', ok.verifyMs, 'ms');
console.log(fail ? `${fail} FAILED` : 'all declare checks pass'); process.exit(fail ? 1 : 0);
