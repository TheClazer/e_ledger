// E-Ledger firm node: one process per firm, on the firm's own machine.
//   node node/server.mjs --firm coater            (config from demo/firms.json, data in var/firms/coater)
//   node node/server.mjs --firm coater --init     (make the firm's key, print its public key, exit)
// The node holds the firm's secret key and the openings of the lots it owns. It mirrors the registry's
// public tree, so it can build proofs while the registry is down; finished proofs wait in an outbox on
// disk and go out when the registry is back. Only proofs and hashes leave for the registry. A lot's
// private details go only to its buyer's node, with the invoice.
import { fileURLToPath } from 'url';
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, chmodSync } from 'fs';
import { join } from 'path';
import { spawn } from 'child_process';
import { init, H, rnd, pkOf, toI, toT, fmtI, fmtT, starOf, Tree, D, PD, K, explain, PRODUCT } from '../lib/core.mjs';
import { Wallet } from '../lib/wallet.mjs';
import { nodeProve } from '../lib/local.mjs';
import { LAYOUT } from '../lib/registry.mjs';
import { compare, CN_OF, NAME_OF, INDIA_DEFAULT, markup, BENCHMARK_BFBOF, FREE_SHARE, PRICE_2026, INR_PER_EUR, DIRECT_SHARE, SOURCES } from '../lib/cbam.mjs';
import { args, serve, status, saveJSON, loadJSON, appendLine, readLines, call, fieldOf, sha256 } from '../lib/sys.mjs';
import { buildInvoice, makeGstin, readInvoice, today } from '../lib/einvoice.mjs';

await init();
const A = args(), ROOT = fileURLToPath(new URL('..', import.meta.url));
const CFG = JSON.parse(readFileSync(A.config || join(ROOT, 'demo/firms.json'), 'utf8'));
const NAME = A.firm, F = CFG.firms[NAME];
if (!F) { console.error(`no firm "${NAME}" in config`); process.exit(1); }
const REG = A.registry || CFG.registry, PORT = +(A.port || F.port);
const DIR = A.data || join(ROOT, 'var/firms', NAME);
const P = f => join(DIR, f);
mkdirSync(P('erp/outbox'), { recursive: true }); mkdirSync(P('declarations'), { recursive: true });
const gstinOf = f => makeGstin(f.stcd, f.pan);
const ME = { ...F, gstin: gstinOf(F) };
const dirByGstin = new Map(Object.entries(CFG.firms).map(([k, f]) => [gstinOf(f), { key: k, ...f, gstin: gstinOf(f), url: `http://localhost:${f.port}` }]));

// ---- key: generated on this machine, never sent anywhere ----
let key = loadJSON(P('key.json'));
if (!key) { const sk = rnd(); key = { sk, pk: pkOf(sk) }; saveJSON(P('key.json'), key); try { chmodSync(P('key.json'), 0o600); } catch {} }
writeFileSync(P('pubkey.txt'), key.pk.toString());
if (A.init) { console.log(key.pk.toString()); process.exit(0); }

// ---- activity log shown on the firm's screen ----
const events = readLines(P('events.jsonl')).slice(-200);
function note(kind, text, extra = {}) { const e = { at: new Date().toISOString(), kind, text, ...extra }; events.push(e); appendLine(P('events.jsonl'), e); console.log(`[${NAME}] ${text}`); }

// ---- mirror of the public registry tree (persisted, so proofs can be built with the registry down) ----
const mirror = { lots: new Tree(D), plants: new Tree(PD), online: false, lastSync: null };
const saved = loadJSON(P('mirror.json'));
if (saved) { saved.plants.forEach(l => mirror.plants.append(l)); saved.lots.forEach(l => mirror.lots.append(l)); }
function saveMirror() { saveJSON(P('mirror.json'), { plants: Array.from({ length: mirror.plants.n }, (_, i) => mirror.plants.leaf(i)), lots: Array.from({ length: mirror.lots.n }, (_, i) => mirror.lots.leaf(i)) }); }
async function sync() {
  try {
    if (!mirror.plants.n) { (await call(REG, '/api/plant-leaves')).forEach(l => mirror.plants.append(l)); }
    const r = await call(REG, `/api/leaves?from=${mirror.lots.n}`, undefined, 4000);
    if (r.n < mirror.lots.n) throw new Error('registry has fewer lots than our mirror');
    for (const l of r.leaves) mirror.lots.append(l);
    if (mirror.lots.root !== r.root) {   // a different registry (fresh genesis): start over
      note('warn', 'Registry tree differs from our copy; rebuilding the copy from the registry.');
      mirror.lots = new Tree(D); mirror.plants = new Tree(PD); mirror.online = false; return sync();
    }
    if (r.leaves.length) saveMirror();
    if (!mirror.online) note('net', `Registry reachable (${mirror.lots.n} lot hashes mirrored).`);
    mirror.online = true; mirror.lastSync = new Date().toISOString();
  } catch (e) {
    if (mirror.online || mirror.lastSync === null) note('net', 'Registry unreachable. Proofs are still built here and wait in the outbox.');
    mirror.online = false; mirror.lastSync = mirror.lastSync || 'never';
  }
}
const client = {
  async state() { return { root: mirror.lots.root.toString(), plantRoot: mirror.plants.root.toString() }; },
  async lotPath(i) { if (i >= mirror.lots.n) throw new Error(`lot ${i} is not on our copy of the registry yet`); return mirror.lots.path(i); },
  async plantPath(i) { return mirror.plants.path(i); },
  async closeTarget(id) { const p = W.plant; return { closeT: p.cap, closeC: p.cap * p.gei - p.cap }; },
};

// ---- wallet: plant record from the registry, lots from disk ----
const W = new Wallet(F.name, client, nodeProve);
W.sk = key.sk; W.pk = key.pk;
let book = loadJSON(P('wallet.json'));
async function bindPlant() {
  for (;;) {
    try { const rec = await call(REG, `/api/plant/${F.ref}`); if (rec.pk !== key.pk) throw new Error(`registry binds ${F.ref} to another key: enrol this node first`); return rec; }
    catch (e) { if (!e.offline) { console.error(e.message); process.exit(1); } console.log(`[${NAME}] waiting for the registry at ${REG} ...`); await new Promise(r => setTimeout(r, 1000)); }
  }
}
if (book) {
  W.plant = book.plant; W.state = book.state; W.lots = new Map(book.lots.map(l => [l.at, l]));
  W.applied = book.applied || []; W.spentCopies = book.spentCopies || {};
} else {
  const rec = await bindPlant(); W.setPlant(rec); W.plant.ref = rec.ref; W.plant.name = rec.meta.name; W.plant.role = rec.meta.role;
  book = {}; persist(); note('init', `Bound to ${rec.ref} (${rec.meta.name}), registered ${fmtI(rec.gei)} t CO2/t.`);
}
function persist() { saveJSON(P('wallet.json'), { plant: W.plant, state: W.state, lots: [...W.lots.values()], applied: W.applied || [], spentCopies: W.spentCopies || {} }); }

// ---- outbox: a finished proof waits here until the registry has decided on it ----
let outbox = loadJSON(P('outbox.json'), []), deliveries = loadJSON(P('deliveries.json'), []);
const saveOut = () => saveJSON(P('outbox.json'), outbox), saveDel = () => saveJSON(P('deliveries.json'), deliveries);
const locked = () => new Set(outbox.filter(j => j.status === 'queued').flatMap(j => j.locks));
const stateBusy = () => outbox.some(j => j.status === 'queued' && j.usesState);
let jobN = Math.max(0, ...outbox.map(j => j.n || 0));

async function proveOrRefuse(kind, input) {
  try { return await nodeProve(kind, input); }
  catch (e) { const x = explain(e); const err = new Error('No proof can be made: ' + x.rule); err.refused = true; err.rule = x.rule; err.at = x.at; throw err; }
}
async function enqueue(kind, input, fx, { locks = [], usesState = false, label }) {
  const p = await proveOrRefuse(kind, input);
  const job = { n: ++jobN, kind, label, proof: p.proof, publicSignals: p.publicSignals, proveMs: Math.round(p.ms), fx, locks, usesState,
    status: 'queued', createdAt: new Date().toISOString() };
  outbox.push(job); saveOut();
  note('proof', `${label}: proof built here in ${job.proveMs} ms (256 bytes), sending to the registry.`, { job: job.n });
  await flush();
  return outbox.find(j => j.n === job.n);
}

let flushing = false;
async function flush() {
  if (flushing) return; flushing = true;
  try {
    for (const job of outbox.filter(j => j.status === 'queued')) {
      let e;
      try { e = await call(REG, '/api/submit', { kind: job.kind, proof: job.proof, publicSignals: job.publicSignals }); }
      catch (err) {
        if (err.offline) { if (!job.waiting) { job.waiting = true; saveOut(); note('queue', `${job.label}: registry unreachable, proof kept in the outbox.`, { job: job.n }); } mirror.online = false; break; }
        e = { ok: false, reason: err.message };
      }
      // Already spent can mean our own earlier submission was accepted before a crash: look it up.
      if (!e.ok && /Already spent/.test(e.reason || '')) {
        const nul = LAYOUT[job.kind].nul.map(i => job.publicSignals[i]).find(x => x !== '0');
        try { const prior = await call(REG, `/api/nullifier/${nul}`);
          if (prior.ok && prior.signals.join() === job.publicSignals.map(String).join()) { e = prior; job.reconciled = true; } } catch {}
      }
      job.entry = { n: e.n, ok: e.ok, reason: e.reason, stage: e.stage, verifyMs: e.verifyMs, added: e.added };
      job.status = e.ok ? 'accepted' : 'rejected'; job.doneAt = new Date().toISOString(); delete job.waiting;
      if (e.ok) { await sync(); apply(job, e.added); note('ok', `${job.label}: registry accepted it as entry #${e.n}${job.reconciled ? ' (found after a restart)' : ''}, checked in ${e.verifyMs ?? '?'} ms.`, { job: job.n }); }
      else note('rejected', `${job.label}: registry refused it: ${e.reason}.`, { job: job.n });
      job.proof = undefined; saveOut();
    }
  } finally { flushing = false; }
  await deliver();
}

function apply(job, added) {
  // Idempotent: a crash between saving the book and saving the outbox must not apply a job twice.
  if ((W.applied ||= []).includes(job.n)) return;
  const fx = job.fx;
  if (job.kind === 'issue') { W.state = { ...fx.next, at: added[0] }; W.lots.set(added[1], { ...fx.lot, at: added[1], from: 'own pool' }); }
  if (job.kind === 'step') {
    fx.ins.forEach((x, k) => { const L = W.lots.get(x.at); W.lots.delete(x.at);
      if (fx.changeT[k] > 0n) W.lots.set(added[k], { ...L, t: fx.changeT[k], salt: fx.changeSalt[k], at: added[k] }); });
    W.lots.set(added[K], { ...fx.out, at: added[K], from: 'own batch', inputs: fx.ins.map(x => x.at) });
  }
  if (job.kind === 'transfer') {
    const L = W.lots.get(fx.at); W.lots.delete(fx.at);
    if (L.t - fx.bl.t > 0n) W.lots.set(added[1], { ...L, t: L.t - fx.bl.t, salt: fx.changeSalt, at: added[1] });
    deliveries.push({ to: fx.buyer, opening: { ...fx.bl, at: added[0], invoiceHash: fx.invoiceHash }, invoice: fx.invoice, status: 'pending' }); saveDel();
  }
  if (job.kind === 'declare') {
    const L = W.lots.get(fx.at); W.lots.delete(fx.at);
    const file = { format: 'e-ledger-cbam-declaration/1', registry: REG, cn: CN_OF[Number(L.product)], product: NAME_OF[Number(L.product)],
      tonnes: Number(L.t) / 1000, declaredIntensity: Number(fx.declaredI) / 1e4, shippingBill: fx.shippingBill, shippingBillHash: String(fx.invoiceHash),
      exporter: F.name, year: fx.year, registryEntry: job.entry.n, publicSignals: job.publicSignals, proof: fx.proofCopy };
    const name = `${fx.shippingBill.replace(/[^\w-]/g, '_')}.json`;
    writeFileSync(P(`declarations/${name}`), JSON.stringify(file, null, 1)); job.declaration = name;
    W.spentCopies = { ...(W.spentCopies || {}), [fx.at]: L };
  }
  if (job.kind === 'close') W.state = { ...W.state, closed: true };
  W.applied.push(job.n);
  persist();
}

// Lot openings travel to the buyer's node with the invoice. If the buyer is down they wait here.
let delivering = false;
async function deliver() {
  if (delivering) return; delivering = true;
  try {
    for (const d of deliveries.filter(x => x.status === 'pending')) {
      try { await call(d.to.url, '/api/receive', { opening: d.opening, invoice: d.invoice, from: F.name }); d.status = 'delivered'; d.at = new Date().toISOString();
        note('deliver', `Lot details sent to ${d.to.name} with invoice ${d.invoice.DocDtls.No}.`); }
      catch (e) { if (!e.offline) { d.status = 'refused'; d.reason = e.message; note('rejected', `${d.to.name} refused the lot: ${e.message}`); } else if (!d.waiting) { d.waiting = true; note('queue', `${d.to.name} unreachable; lot details wait here.`); } }
    }
    saveDel();
  } finally { delivering = false; }
}

// ---- actions ----
const lotOf = at => { const L = W.lots.get(+at); if (!L) throw new Error(`no lot #${at} in this firm's book`); if (locked().has(+at)) throw new Error(`lot #${at} has a proof waiting in the outbox`); return L; };
const view = L => ({ at: L.at, product: Number(L.product), productName: PRODUCT[Number(L.product)], tonnes: Number(L.t) / 1000, I: Number(L.I) / 1e4, star: starOf(L.I), from: L.from, locked: locked().has(L.at) });

async function issue({ tonnes, I }) {
  if (!W.plant.pool) throw new Error('only an iron-making plant or certificate draws lots from a pool');
  if (stateBusy()) throw new Error('the previous pool draw is still waiting in the outbox');
  const Ii = I != null ? toI(+I) : W.plant.gei;
  const { input, lot, next } = await W.issueInput({ I: Ii, t: toT(+tonnes), product: BigInt(F.product) });
  return enqueue('issue', input, { lot, next }, { usesState: true, label: `Draw ${fmtT(lot.t)} t ${PRODUCT[F.product]} at ${fmtI(lot.I)}` });
}
async function processBatch({ ins, outT, product }) {
  ins.forEach(x => lotOf(x.at));
  const { input, out } = await W.stepInput({ ins: ins.map(x => ({ at: +x.at, use: toT(+x.use) })), outT: toT(+outT), product: BigInt(product || F.product) });
  const fx = { ins: ins.map(x => ({ at: +x.at })), changeT: input.changeT.map(BigInt), changeSalt: input.changeSalt.map(BigInt), out };
  return enqueue('step', input, fx, { locks: ins.map(x => +x.at), label: `Process ${ins.map(x => `${x.use} t of lot #${x.at}`).join(' + ')} into ${fmtT(out.t)} t ${PRODUCT[Number(out.product)]} at ${fmtI(out.I)}` });
}
async function sell({ invoice, lotAt }) {
  const r = readInvoice(invoice);
  if (r.seller !== ME.gstin) throw new Error(`invoice seller ${r.seller} is not this firm (${ME.gstin})`);
  const buyer = dirByGstin.get(r.buyer); if (!buyer) throw new Error(`buyer GSTIN ${r.buyer} is not on the ledger directory`);
  const t = toT(r.tonnes), held = locked();
  const at = lotAt != null ? +lotAt : [...W.lots.values()].filter(L => Number(L.product) === r.product && L.t >= t && !held.has(L.at)).sort((a, b) => a.at - b.at)[0]?.at;
  if (at == null) { const e = new Error(`no ${PRODUCT[r.product]} lot with ${r.tonnes} t free on the ledger yet`); e.retry = true; throw e; }
  const rec = await call(REG, `/api/plant/${buyer.ref}`).catch(() => null) || loadJSON(P(`peers/${buyer.ref}.json`));
  if (!rec) { const e = new Error(`buyer key unknown and registry unreachable`); e.retry = true; throw e; }
  saveJSON(P(`peers/${buyer.ref}.json`), rec);
  const { input, bl } = await W.transferInput({ at, toPk: rec.pk, tSold: t, invoiceHash: r.invoiceHash });
  return enqueue('transfer', input, { at, bl, changeSalt: BigInt(input.changeSalt), invoiceHash: r.invoiceHash, invoice, buyer: { name: buyer.name, url: buyer.url } },
    { locks: [at], label: `Sell ${r.tonnes} t of lot #${at} to ${buyer.name} on invoice ${r.docNo}` });
}
async function receive({ opening, invoice, from }) {
  const r = readInvoice(invoice);
  if (r.buyer !== ME.gstin) throw new Error('invoice is addressed to another GSTIN');
  if (opening.pk !== W.pk) throw new Error('lot is not bound to this firm\'s key');
  if (opening.invoiceHash !== r.invoiceHash) throw new Error('lot was sold on a different invoice');
  if (Number(opening.product) !== r.product || opening.t !== toT(r.tonnes)) throw new Error('lot does not match the invoice line');
  const leaf = H(opening.I, opening.t, opening.pk, opening.product, opening.salt);
  const reg = await call(REG, `/api/leaf/${opening.at}`);
  if (reg.leaf !== leaf) throw new Error('the registry holds a different hash at this position');
  if (reg.entry.kind !== 'transfer' || BigInt(reg.entry.signals[5]) !== r.invoiceHash) throw new Error('the registry entry that made this lot is not a sale on this invoice');
  await sync();
  W.lots.set(opening.at, { I: opening.I, t: opening.t, pk: opening.pk, product: opening.product, salt: opening.salt, at: opening.at, from: from, invoice: r.docNo });
  persist();
  note('receive', `Received lot #${opening.at} from ${from}: ${r.tonnes} t ${PRODUCT[r.product]} at ${fmtI(opening.I)} t CO2/t (checked against the registry, invoice ${r.docNo}).`);
  return { ok: true, at: opening.at };
}
const roundUp2 = I => (I + 99n) / 100n * 100n;   // a declarant states two decimals, rounded up
async function declare({ lotAt, shippingBill, year = 2026, declaredI, tamper }) {
  const L = lotOf(lotAt), dI = declaredI != null ? toI(+declaredI) : roundUp2(L.I);
  const invoiceHash = fieldOf(sha256(`SB|${shippingBill}`));
  const input = await W.declareInput({ at: +lotAt, cn: L.product, declaredI: dI, invoiceHash });
  if (tamper) Object.assign(input, tamper(input));
  const fx = { at: +lotAt, declaredI: input.declaredI, shippingBill, invoiceHash, year };
  const p = await proveOrRefuse('declare', input);   // proved once; the same proof goes in the outbox and the file
  const job = { n: ++jobN, kind: 'declare', label: `Declare lot #${lotAt} (${fmtT(L.t)} t ${PRODUCT[Number(L.product)]}) for export at ${fmtI(input.declaredI)}`,
    proof: p.proof, publicSignals: p.publicSignals, proveMs: Math.round(p.ms), fx: { ...fx, proofCopy: p.proof }, locks: [+lotAt], status: 'queued', createdAt: new Date().toISOString() };
  outbox.push(job); saveOut(); note('proof', `${job.label}: proof built here in ${job.proveMs} ms.`, { job: job.n });
  await flush(); return outbox.find(j => j.n === job.n);
}
async function close() {
  if (stateBusy()) throw new Error('a pool draw is still waiting in the outbox');
  return enqueue('close', await W.closeInput(), {}, { usesState: true, label: 'Close the year' });
}
// A supplier's quote carries a claim proof: "I hold at least t tonnes below intensity X". The buyer checks
// it at the registry before planning, so the planner only uses figures that are proven.
async function quote({ product, tonnes }) {
  const held = locked();
  const L = [...W.lots.values()].filter(x => Number(x.product) === +product && !held.has(x.at)).sort((a, b) => Number(b.t - a.t))[0];
  if (!L) return { supplier: F.name, gstin: ME.gstin, available: 0 };
  const offerT = L.t < toT(+tonnes) ? L.t : toT(+tonnes), threshold = L.I + 1n, quoteId = `${F.docPrefix}-Q${Date.now() % 1e6}`;
  const input = await W.claimInput({ at: L.at, threshold, tMin: offerT, invoiceHash: fieldOf(sha256(quoteId)) });
  const p = await proveOrRefuse('claim', input);
  note('quote', `Quoted ${fmtT(offerT)} t ${PRODUCT[+product]} below ${fmtI(threshold)} with a claim proof (${Math.round(p.ms)} ms).`);
  return { supplier: F.name, key: NAME, gstin: ME.gstin, available: Number(offerT) / 1000, priceInrPerT: F.priceInrPerT, threshold: Number(threshold) / 1e4,
    quoteId, claim: { proof: p.proof, publicSignals: p.publicSignals } };
}

// ---- planner (processor nodes): which coil to buy for an EU order ----
function runPlanner(problem) {
  return new Promise((res, rej) => {
    const py = spawn(process.env.PYTHON || 'python3', ['-I', join(ROOT, 'planner/plan.py')]);
    let out = '', err = ''; py.stdout.on('data', d => (out += d)); py.stderr.on('data', d => (err += d));
    py.on('error', e => rej(new Error(`planner could not start (${e.message}); set PYTHON to a Python with highspy`)));
    py.on('close', c => {
      if (c !== 0) return rej(new Error('planner failed: ' + err.slice(-400)));
      // the answer is the last JSON line; anything a solver library printed before it is ignored
      const line = out.trim().split(/\r?\n/).reverse().find(l => l.startsWith('{'));
      try { res(JSON.parse(line)); } catch { rej(new Error('planner gave no JSON answer: ' + out.slice(-200))); }
    });
    py.stdin.end(JSON.stringify(problem));
  });
}
let lastPlan = loadJSON(P('last_plan.json'));
async function plan({ tonnesOut, year = 2026, maxI }) {
  if (F.kind !== 'processor') throw new Error('only a processor plans coil purchases');
  const need = +tonnesOut * F.yield, offers = [], t0 = performance.now();
  for (const s of F.suppliers) {
    const sup = CFG.firms[s], url = `http://localhost:${sup.port}`;
    try {
      const q = await call(url, '/api/quote', { product: 1, tonnes: need }, 20000);
      if (!q.available) { offers.push({ supplier: sup.name, key: s, proven: false, available: 0, note: 'no coil on the ledger' }); continue; }
      const chk = await call(REG, '/api/claim', q.claim);
      const okT = chk.ok && BigInt(chk.threshold) === toI(q.threshold) && BigInt(chk.tMin) === toT(q.available);
      offers.push({ supplier: q.supplier, key: s, gstin: q.gstin, available: q.available, priceInrPerT: q.priceInrPerT,
        proven: okT, I: okT ? q.threshold : null, quoteId: q.quoteId, checkMs: chk.verifyMs, note: okT ? 'claim proof checked at the registry' : `claim proof failed: ${chk.reason}` });
    } catch (e) { offers.push({ supplier: sup.name, key: s, proven: false, available: 0, note: `no quote: ${e.message}` }); }
  }
  for (const m of F.marketOffers || []) offers.push({ ...m, proven: false, I: null, available: m.tonnes, note: 'no ledger: the EU default value applies' });
  const cn = CN_OF[F.product], y = Math.min(Math.max(year, 2026), 2034);
  const problem = { tonnesOut: +tonnesOut, yield: F.yield, ownI: Number(W.plant.gei) / 1e4, maxI: maxI ?? null, offers,
    cbam: { year, cn, priceEur: PRICE_2026, inrPerEur: INR_PER_EUR, directShare: DIRECT_SHARE,
      defaultE: INDIA_DEFAULT[cn] * (1 + markup(year)), benchmarkFree: BENCHMARK_BFBOF[cn] * FREE_SHARE[y] } };
  const result = await runPlanner(problem);
  lastPlan = { id: `PLAN-${Date.now() % 1e7}`, at: new Date().toISOString(), problem, result, quoteMs: Math.round(performance.now() - t0) };
  saveJSON(P('last_plan.json'), lastPlan);
  note('plan', `Planned ${tonnesOut} t GI coil for the EU in ${year}: ${result.summary}`);
  return lastPlan;
}
// Place the planned orders: each proven supplier's node raises the e-invoice in its own ERP folder.
async function order({ planId }) {
  if (!lastPlan || lastPlan.id !== planId) throw new Error('plan not found; plan again');
  const out = [];
  for (const line of lastPlan.result.buy.filter(b => b.tonnes > 0)) {
    if (!line.key) { out.push({ ...line, status: 'buy outside the ledger (no node to order from)' }); continue; }
    const r = await call(`http://localhost:${CFG.firms[line.key].port}`, '/api/po', { buyer: NAME, tonnes: line.tonnes, poNo: `${F.docPrefix}-PO${Date.now() % 1e5}` });
    out.push({ ...line, status: `invoice ${r.docNo} raised by ${line.supplier}` });
  }
  note('order', `Ordered: ${out.map(o => `${o.tonnes} t from ${o.supplier}`).join(', ')}.`);
  return out;
}
// The firm's ERP raising a sales invoice: the file lands in erp/outbox, where the bridge picks it up.
let docSeq = Math.max(0, ...readdirSync(P('erp/outbox')).concat(existsSync(P('erp/processed')) ? readdirSync(P('erp/processed')) : [])
  .map(f => +(/(\d+)\.json$/.exec(f)?.[1] || 0)));
function raiseInvoice({ buyer, tonnes, product, poNo }) {
  const b = CFG.firms[buyer]; if (!b) throw new Error(`unknown buyer ${buyer}`);
  const docNo = `${F.docPrefix}/2627/${String(++docSeq).padStart(4, '0')}`;
  const inv = buildInvoice({ seller: ME, buyer: { ...b, gstin: gstinOf(b) }, docNo, product: +(product || F.product), tonnes: +tonnes, priceInrPerT: F.priceInrPerT, poNo });
  const file = P(`erp/outbox/${docNo.replace(/\//g, '-')}.json`);
  writeFileSync(file, JSON.stringify(inv, null, 1));
  note('erp', `ERP raised invoice ${docNo}: ${tonnes} t to ${b.name}.`);
  return { docNo, file };
}

// ---- HTTP API and the firm's screen ----
const statusView = () => ({
  firm: { key: NAME, name: F.name, ref: F.ref, kind: F.kind, gstin: ME.gstin, port: PORT, pk: W.pk.toString().slice(0, 16) + '...' },
  plant: { ref: W.plant.ref, gei: Number(W.plant.gei) / 1e4, cap: Number(W.plant.cap) / 1000, pool: W.plant.pool },
  pool: W.state ? { drawnT: Number(W.state.drawnT) / 1000, drawnI: W.state.drawnT ? Number(W.state.drawnC / W.state.drawnT) / 1e4 : null, closed: !!W.state.closed } : null,
  registry: { url: REG, online: mirror.online, lastSync: mirror.lastSync, mirroredLots: mirror.lots.n },
  lots: [...W.lots.values()].sort((a, b) => b.at - a.at).map(view),
  outbox: outbox.slice(-30).reverse().map(({ proof, fx, ...j }) => j),
  deliveries: deliveries.slice(-10).reverse().map(d => ({ to: d.to.name, invoice: d.invoice.DocDtls.No, status: d.status, waiting: d.waiting })),
  declarations: readdirSync(P('declarations')),
  plan: lastPlan, events: events.slice(-60).reverse(),
  suppliers: F.suppliers || [], buyers: Object.keys(CFG.firms).filter(k => k !== NAME).map(k => ({ key: k, name: CFG.firms[k].name })),
});
const wrap = fn => async ({ body }) => { try { return await fn(body); } catch (e) { return status(e.refused ? 422 : e.retry ? 409 : 400, { error: e.message, refused: !!e.refused, rule: e.rule, retry: !!e.retry }); } };

serve(PORT, [
  ['GET', /^\/api\/status$/, () => statusView()],
  ['POST', /^\/api\/issue$/, wrap(issue)],
  ['POST', /^\/api\/process$/, wrap(processBatch)],
  ['POST', /^\/api\/sell$/, wrap(sell)],
  ['POST', /^\/api\/receive$/, wrap(receive)],
  ['POST', /^\/api\/declare$/, wrap(b => declare(b))],
  ['POST', /^\/api\/close$/, wrap(close)],
  ['POST', /^\/api\/quote$/, wrap(quote)],
  ['POST', /^\/api\/plan$/, wrap(plan)],
  ['POST', /^\/api\/order$/, wrap(order)],
  ['POST', /^\/api\/po$/, wrap(b => raiseInvoice({ buyer: b.buyer, tonnes: b.tonnes, poNo: b.poNo }))],
  ['POST', /^\/api\/erp\/invoice$/, wrap(raiseInvoice)],
  ['GET', /^\/api\/declarations\/([\w.-]+)$/, ({ m }) => JSON.parse(readFileSync(P(`declarations/${m[1]}`), 'utf8'))],
  // Cheats for the demo. Each runs the real code path; what stops it is the circuit or the registry.
  ['POST', /^\/api\/cheat\/declare-low$/, wrap(b => declare({ ...b, tamper: x => ({ declaredI: toI(+(b.value ?? 1.5)) }) }))],
  // Edit the lot in this firm's own book (its intensity) and declare at the edited figure.
  ['POST', /^\/api\/cheat\/edit-book$/, wrap(b => declare({ ...b, declaredI: +(b.value ?? 1.5), tamper: x => ({ I: toI(+(b.value ?? 1.5)) }) }))],
  ['POST', /^\/api\/cheat\/declare-again$/, wrap(async b => {
    const L = (W.spentCopies || {})[b.lotAt]; if (!L) throw new Error('declare a lot first; this replays its kept opening');
    W.lots.set(+b.lotAt, L); try { return await declare({ lotAt: b.lotAt, shippingBill: b.shippingBill || `SB-AGAIN-${Date.now() % 1e5}` }); }
    finally { if (outbox.at(-1)?.status !== 'accepted') { W.lots.delete(+b.lotAt); persist(); } }
  })],
  ['POST', /^\/api\/cheat\/oversell$/, wrap(async b => {
    const L = lotOf(b.lotAt), buyer = CFG.firms[b.buyer || Object.keys(CFG.firms).find(k => k !== NAME)];
    const rec = await call(REG, `/api/plant/${buyer.ref}`);
    const { input } = await W.transferInput({ at: +b.lotAt, toPk: rec.pk, tSold: L.t + toT(1), invoiceHash: 1n });
    await proveOrRefuse('transfer', input);
  })],
], { pub: join(ROOT, 'node/public'), onListen: () => console.log(`[${NAME}] ${F.name}: http://localhost:${PORT}  (registry ${REG})`) });

await sync();
setInterval(async () => { await sync(); if (mirror.online) await flush(); else await deliver(); }, 1000);
