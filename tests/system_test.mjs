// End-to-end system test: every program runs as its own process and talks over HTTP or a folder.
// It wipes var/ (a fresh ledger), runs the 5-minute demo flow, the cheats and three crashes, and writes
// results/system_test.json with the measured numbers. Run: node tests/system_test.mjs
import { execSync } from 'child_process';
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { call } from '../lib/sys.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const sh = c => execSync(c, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const URL = { registry: 'http://localhost:7000', mill: 'http://localhost:7101', mill2: 'http://localhost:7102', coater: 'http://localhost:7103', eu: 'http://localhost:7200' };
const post = async (who, path, body) => { try { return await call(URL[who], path, body, 120000); } catch (e) { return { httpError: e.code || 'offline', ...(e.body || {}), message: e.message }; } };
const get = (who, path) => call(URL[who], path, undefined, 20000);
const st = who => get(who, '/api/status');
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(what, fn, ms = 90000) {
  const t0 = Date.now();
  for (;;) { const v = await fn().catch(() => null); if (v) return { v, ms: Date.now() - t0 }; if (Date.now() - t0 > ms) throw new Error(`timed out waiting for: ${what}`); await sleep(250); }
}
const R = { at: new Date().toISOString(), node: process.version, checks: [], numbers: {} };
let fails = 0;
function check(name, ok, detail = '') { R.checks.push({ name, ok: !!ok, detail }); if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`); }
const lotsOf = async (who, product) => (await st(who)).lots.filter(l => product == null || l.product === product);

// ---------- 0. fresh chain: keys made per firm, registry enrols public keys, mills draw production ----------
let t0 = Date.now();
sh('bash demo/up.sh --fresh');
R.numbers.startupMs = Date.now() - t0;
const reg0 = await get('registry', '/api/state');
check('Registry up with the CCTS plant list', reg0.plants > 200, `${reg0.plants} plants and certificates`);
check('Mills drew production lots from their pools', (await lotsOf('mill')).length === 1 && (await lotsOf('mill2')).length === 1);

// ---------- 1. planner inside the coater: proven offers vs a cheaper unproven coil ----------
t0 = Date.now();
const plan = await post('coater', '/api/plan', { tonnesOut: 1000, year: 2026 });
R.numbers.plan = { wallMs: Date.now() - t0, quoteMs: plan.quoteMs, solveMs: plan.result?.solveMs, buy: plan.result?.buy.filter(b => b.tonnes > 0).map(b => `${b.tonnes} t ${b.supplier}`),
  giIntensity: plan.result?.plan.giIntensity, saveInrPerT: Math.round(plan.result?.saveInrPerT), cbamPerT: plan.result?.cbamPerT, claimCheckMs: plan.problem?.offers.filter(o => o.proven).map(o => o.checkMs) };
check('Planner solved (HiGHS)', plan.result?.status === 'Optimal', `${plan.result?.solveMs} ms solve, ${plan.quoteMs} ms to collect and check quotes`);
check('Planner picks proven coil over the cheaper unproven offer', plan.result?.buy.every(b => b.proven || b.tonnes === 0), plan.result?.summary);

// ---------- 2. order: each mill's ERP raises an e-invoice, its bridge puts the sale on the ledger, coater receives the lot ----------
t0 = Date.now();
const ord = await post('coater', '/api/order', { planId: plan.id });
const want = ord.filter(o => o.key).length;
const got = await until('coater receives the ordered lots', async () => { const l = await lotsOf('coater', 1); return l.length >= want && l; });
R.numbers.orderToReceiptMs = Date.now() - t0;
check('Ordered coil arrived at the coater through invoice, bridge, proof, registry and delivery', got.v.length === want, `${want} lots in ${R.numbers.orderToReceiptMs} ms`);
const ack = JSON.parse(readFileSync(join(ROOT, 'var/firms/mill/erp/processed', readdirSync(join(ROOT, 'var/firms/mill/erp/processed')).find(f => f.endsWith('.ack.json'))), 'utf8'));
R.numbers.invoiceToLedgerMs = ack.ms;
check('Bridge acknowledgement written with IRN and registry entry', ack.status === 'accepted' && /^[0-9a-f]{64}$/.test(ack.irn), `invoice ${ack.invoice} -> entry #${ack.registryEntry} in ${ack.ms} ms`);

// ---------- 3. invoice dropped into the ERP folder by hand (demo step 1), and a corrupted one ----------
t0 = Date.now();
sh('node demo/make-invoice.mjs mill2 coater 300');
sh('node demo/make-invoice.mjs mill2 coater 10 --bad');
await until('300 t lot reaches the coater', async () => (await lotsOf('coater', 1)).some(l => l.tonnes === 300));
R.numbers.fileDropToReceiptMs = Date.now() - t0;
check('Dropped e-invoice became a sale and reached the buyer', true, `${R.numbers.fileDropToReceiptMs} ms from file to buyer's book`);
const failed = await until('bad invoice set aside', async () => readdirSync(join(ROOT, 'var/firms/mill2/erp/failed')).find(f => f.endsWith('.reason.json')), 20000);
check('Corrupted GSTIN refused by the bridge, nothing sent', /GSTIN check/.test(readFileSync(join(ROOT, 'var/firms/mill2/erp/failed', failed.v), 'utf8')));

// ---------- 4. galvanise and declare for export, EU importer checks the file ----------
const hr = (await lotsOf('coater', 1)).filter(l => l.tonnes !== 300).map(l => ({ at: l.at, use: l.tonnes }));
const step = await post('coater', '/api/process', { ins: hr, outT: 1000, product: 2 });
check('Coater galvanised 1,000 t GI', step.status === 'accepted', `${step.label}; proof ${step.proveMs} ms, registry ${step.entry?.verifyMs} ms`);
R.numbers.processProveMs = step.proveMs;
const gi = (await lotsOf('coater', 2))[0];
R.numbers.giIntensity = gi.I;
const dec = await post('coater', '/api/declare', { lotAt: gi.at, shippingBill: '4821937', year: 2026 });
check('Export declaration accepted by the registry', dec.status === 'accepted', `proof ${dec.proveMs} ms`);
R.numbers.declareProveMs = dec.proveMs;
const decFile = JSON.parse(readFileSync(join(ROOT, 'var/firms/coater/declarations/4821937.json'), 'utf8'));
const eu = await post('eu', '/api/check', decFile);
check('EU checker: green tick', eu.ok, eu.checks?.map(c => c.name + ': ' + c.detail).join('; '));
R.numbers.euVerifyMs = eu.verifyMs;
R.numbers.cbam = { tonnes: eu.cost?.tonnes, declared: eu.cost?.I, defaultEurT: +eu.cost?.defaultEurT.toFixed(1), provenEurT: +eu.cost?.provenEurT.toFixed(1), saveEur: Math.round(eu.cost?.saveEur), saveInrLakh: +(eu.cost?.saveInr / 1e5).toFixed(2) };
check('EU checker sees no mill, price or volumes upstream', !JSON.stringify(eu.sees).match(/Hazira|JSW|51500|50800/), JSON.stringify(eu.sees));
const forged = await post('eu', '/api/check', { ...decFile, declaredIntensity: 1.5 });
check('EU checker: red cross when the file is edited to 1.5', forged.ok === false, forged.checks?.find(c => !c.ok)?.name);

// ---------- 5. cheats ----------
const small = (await lotsOf('coater', 1)).find(l => l.tonnes === 300);
const step2 = await post('coater', '/api/process', { ins: [{ at: small.at, use: 300 }], outT: 285, product: 2 });
check('Second batch: 300 t into 285 t GI', step2.status === 'accepted');
const gi2 = (await lotsOf('coater', 2))[0];
let c = await post('coater', '/api/cheat/edit-book', { lotAt: gi2.at, value: 1.5 });
check('Cheat: edit own book to 1.5 and declare -> no proof can be made', c.refused, c.rule);
c = await post('coater', '/api/cheat/declare-low', { lotAt: gi2.at, value: 1.5 });
check('Cheat: declare 1.5 on a 2.6 lot -> no proof can be made', c.refused, c.rule);
c = await post('coater', '/api/cheat/declare-again', { lotAt: gi.at });
check('Cheat: declare the same lot on a second shipping bill -> registry says Already spent', c.status === 'rejected' && /Already spent/.test(c.entry?.reason), c.entry?.reason);
const m2 = (await lotsOf('mill2', 1))[0];
c = await post('mill2', '/api/cheat/oversell', { lotAt: m2.at });
check('Cheat: sell more tonnes than the lot holds -> no proof can be made', c.refused, c.rule);

// ---------- 6. crash: registry down, coater keeps working, proofs queue, registry back, they go through ----------
const rootBefore = (await get('registry', '/api/state')).root;
sh('bash demo/kill.sh registry');
t0 = Date.now();
const off = await post('coater', '/api/declare', { lotAt: gi2.at, shippingBill: '4821938', year: 2026 });
R.numbers.offlineDeclareMs = Date.now() - t0;
check('Registry down: coater still builds its proof and queues it', off.status === 'queued', `proof ${off.proveMs} ms, kept in the outbox`);
sh('node demo/make-invoice.mjs mill2 coater 200');
await until('mill2 queues the sale while the registry is down', async () => (await st('mill2')).outbox.some(j => j.kind === 'transfer' && j.status === 'queued'), 30000);
check('Registry down: mill e-invoice still turns into a queued sale proof', true);
sh('bash demo/kill.sh node-coater');            // buyer also down: the lot opening must wait at the mill
t0 = Date.now();
sh('bash demo/up.sh');                           // restarts only what is down (registry, coater)
const back = await get('registry', '/api/state');
R.numbers.registryRestart = { replayMs: back.replayMs, entriesReplayed: back.entries };
check('Registry replayed its log', back.entries > 0, `${back.entries} entries in ${back.replayMs} ms`);
check('Replayed state includes every accepted entry from before the crash', back.roots >= 1 && (await get('registry', `/api/root/${rootBefore}`)).known);
const flushed = await until('queued proofs accepted', async () => {
  const a = (await st('coater')).outbox.find(j => j.n === off.n), b = (await st('mill2')).outbox.find(j => j.kind === 'transfer' && j.status !== 'queued' && j.label.includes('200'));
  return a?.status === 'accepted' && b?.status === 'accepted' && { a, b };
});
R.numbers.queueDrainMs = flushed.ms;
check('Queued proofs went through after restart', true, `${flushed.ms} ms after restart`);
const rcv = await until('200 t lot delivered to the restarted coater', async () => (await lotsOf('coater', 1)).some(l => l.tonnes === 200));
check('Lot opening waited at the mill and was delivered once the coater came back', true, `${rcv.ms} ms`);
const decs = readdirSync(join(ROOT, 'var/firms/coater/declarations'));
check('Offline declaration file written once accepted', decs.includes('4821938.json'));
const eu2 = await post('eu', '/api/check', JSON.parse(readFileSync(join(ROOT, 'var/firms/coater/declarations/4821938.json'), 'utf8')));
check('EU checker accepts the declaration made while the registry was down', eu2.ok);

// ---------- 7. crash a node between "registry accepted" and "node saved": it reconciles on restart ----------
const mi = (await lotsOf('mill2', 1))[0];
const before = (await get('registry', '/api/state')).entries;
const p = post('mill2', '/api/issue', { tonnes: 100 });   // mill2 draws more; kill it right after the registry takes the proof
await until('registry records the draw', async () => (await get('registry', '/api/state')).entries > before, 30000);
sh('bash demo/kill.sh node-mill2'); await p;
sh('bash demo/up.sh');
const rec = await until('mill2 reconciles', async () => (await st('mill2')).outbox.some(j => j.kind === 'issue' && j.status === 'accepted') && (await lotsOf('mill2', 1)).some(l => l.tonnes === 100));
check('Node killed after the registry accepted: on restart it finds its entry and applies it once', true, `${rec.ms} ms`);
check('No lot lost or doubled at mill2', (await lotsOf('mill2', 1)).filter(l => l.tonnes === 100).length === 1 && (await lotsOf('mill2', 1)).some(l => l.at === mi.at));

// ---------- audit: registry log verifies end to end ----------
const log = await get('registry', '/api/log');
R.numbers.registry = { entries: log.length, accepted: log.filter(e => e.ok).length, refused: log.filter(e => !e.ok).length,
  meanVerifyMs: +(log.filter(e => e.verifyMs).reduce((s, e) => s + e.verifyMs, 0) / log.filter(e => e.verifyMs).length).toFixed(1) };
const pub = JSON.stringify(log);
check('Registry log holds hashes only: no names, GSTINs, prices or tonnes', !/Hazira|JSW|Uttam|DMOC|51500|50800/.test(pub));
R.passed = R.checks.length - fails; R.failed = fails;
mkdirSync(join(ROOT, 'results'), { recursive: true });
writeFileSync(join(ROOT, 'results/system_test.json'), JSON.stringify(R, null, 1));
console.log(`\n${R.passed}/${R.checks.length} checks passed. Numbers in results/system_test.json`);
console.log(JSON.stringify(R.numbers, null, 1));
process.exit(fails ? 1 : 0);
