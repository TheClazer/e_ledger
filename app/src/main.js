import { init, H, rnd, toI, toT, fmtI, fmtT, starOf, STARS, PRODUCT, explain } from '../../lib/core.mjs';
import { Wallet } from '../../lib/wallet.mjs';
import { httpClient } from '../../lib/http.mjs';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const short = v => { const h = BigInt(v).toString(16).padStart(64, '0'); return h.slice(0, 6) + '…' + h.slice(-4); };
const ms = x => (x == null ? '' : x < 100 ? `${x.toFixed(1)} ms` : `${Math.round(x)} ms`);
const stars = I => { const s = starOf(I); return s ? `<span class="star" title="${s}-star">${'★'.repeat(s)}</span>` : '<span class="nostar">none</span>'; };
const PUBLIC_ONLY = location.pathname === '/registry';
if (PUBLIC_ONLY) document.body.classList.add('public');

// ---------- proving in a worker, on this machine ----------
const worker = new Worker('/prover.worker.js');
let seq = 0; const pending = new Map();
worker.onmessage = ({ data }) => { const p = pending.get(data.id); pending.delete(data.id); data.ok ? p.res(data) : p.rej(new Error(data.error)); };
const call = msg => new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); worker.postMessage({ ...msg, id }); });
const S = x => (Array.isArray(x) ? x.map(S) : typeof x === 'bigint' ? x.toString() : x);
const sessionTimes = [];

// ---------- the action pipeline: witness on the firm's machine, 256-byte proof, registry check ----------
const pipe = { what: 'Nothing has run yet', firm: '', stages: [{}, {}, {}], verdict: null, leaves: null };
function stage(i, cls, s2, s3) { pipe.stages[i] = { cls, s2, s3 }; drawPipe(); }
async function prove(name, input) {
  stage(0, 'run', 'Checking every rule', 'on ' + pipe.firm + "'s machine");
  try {
    const r = await call({ op: 'prove', name, input: Object.fromEntries(Object.entries(input).map(([k, v]) => [k, S(v)])) });
    sessionTimes.push({ name, ms: r.ms });
    stage(0, 'ok', 'All rules hold', 'on ' + pipe.firm + "'s machine");
    stage(1, 'ok', 'Proof made: 256 bytes', `${ms(r.ms)} · ${r.publicSignals.length} public values`);
    return { name, proof: r.proof, publicSignals: r.publicSignals, ms: r.ms };
  } catch (e) {
    const x = explain(e);
    stage(0, 'no', 'A rule fails', x.rule); stage(1, 'skip', 'No proof can exist', 'nothing is sent'); stage(2, 'skip', 'Registry', 'never contacted');
    throw e;
  }
}
const base = httpClient('');
const client = {
  ...base,
  async submit(kind, p, note) {
    stage(2, 'run', 'Registry checking', 'root, spent tags, proof');
    const e = await base.submit(kind, p, note);
    stage(2, e.ok ? 'ok' : 'no', e.ok ? 'Accepted' : 'Stopped', e.ok ? `proof verified in ${ms(e.verifyMs)}` : e.reason);
    return e;
  },
  async checkClaim(p) {
    stage(2, 'run', 'Auditor checking', 'root and proof');
    const e = await base.checkClaim(p);
    stage(2, e.ok ? 'ok' : 'no', e.ok ? 'Claim verified' : 'Claim rejected', e.ok ? `in ${ms(e.verifyMs)}` : e.reason);
    return e;
  },
};

// ---------- firms ----------
const ROLE = { mill: 'INSOE0001GJ', coat: 'INSOE0252MH', cert: 'GSC26-001-1', test: 'TEST-POOL-A', test2: 'TEST-POOL-B' };
let W = {}, world = null, ui = { tab: 'mill', step: 0, busy: false, log: [], reg: null, cheats: {}, story: {}, flow: null };
const LABEL = { mill: 'AM/NS Hazira', coat: 'Uttam Galva Khopoli', cert: 'ARS Steels', buyer: 'Buyer', test: 'Test pool A', test2: 'Test pool B', thief: 'Outsider' };
let invN = 0;
function invoice(seller, buyer) {
  const n = ++invN, irn = rnd().toString(16).slice(0, 16);
  return { n, irn, seller, buyer, hash: H(BigInt('0x' + irn), 2026n, BigInt(n)) };
}

async function resetWorld() {
  W = {}; for (const k of Object.keys(LABEL)) W[k] = new Wallet(LABEL[k], client, prove);
  const roles = {}; for (const [k, ref] of Object.entries(ROLE)) roles[ref] = W[k].pk.toString();
  const r = await base.reset(roles);
  for (const [k, ref] of Object.entries(ROLE)) W[k].setPlant(r.roles[ref]);
  ui = { ...ui, step: 0, log: [], cheats: {}, story: {}, flow: null, reg: r.registry, setupMs: r.setupMs };
  pipe.what = 'Nothing has run yet'; pipe.stages = [{}, {}, {}]; pipe.verdict = null; pipe.leaves = null;
  drawAll();
}

// One action, shown in the pipeline. fn returns a wallet trace (or a registry entry).
async function act(firm, what, fn, { flow = null } = {}) {
  pipe.firm = LABEL[firm] || firm; pipe.what = what; pipe.stages = [{}, {}, {}]; pipe.verdict = null; pipe.leaves = null; drawPipe();
  let tr;
  try { tr = await fn(); }
  catch (e) { tr = { ok: false, reason: String(e.message || e) }; }
  if (tr && tr.publicSignals == null && tr.signals) tr.publicSignals = tr.signals;
  pipe.verdict = tr; pipe.leaves = tr?.publicSignals || null;
  if (tr?.ok && flow) ui.flow = flow;
  drawAll();
  return tr;
}

// ---------- the story ----------
const STORY = [
  { firm: 'mill', t: 'AM/NS Hazira draws 1,000 t of HR coil at 1.9700 from its pool. Its registered average is 2.2701, so the rest of its year must carry the difference.',
    run: async () => { const r = await W.mill.issue({ I: toI(1.97), t: toT(1000), product: 1n, note: 'Hazira draws 1,000 t HR coil from its pool' }); ui.story.hr = r.lot?.at; return r; } },
  { firm: 'mill', t: 'Hazira sells the coil to Uttam Galva Khopoli on an e-invoice. The lot opening travels with the invoice.', flow: 'mill-coat',
    run: async () => { const inv = invoice('Hazira', 'Khopoli'); const r = await W.mill.sell({ at: ui.story.hr, toPk: W.coat.pk, tSold: toT(1000), invoiceHash: inv.hash, note: `Hazira sells 1,000 t to Khopoli, IRN ${inv.irn}` });
      if (r.ok) { W.coat.receive(r.opening); ui.story.hrAtCoat = r.opening.at; } return r; } },
  { firm: 'coat', t: 'Khopoli galvanises 800 t into 761.9 t of GI coil, adding its own registered 0.1739.',
    run: async () => { const r = await W.coat.process({ ins: [{ at: ui.story.hrAtCoat, use: toT(800) }], outT: toT(800 / 1.05), product: 2n, note: 'Khopoli galvanises 800 t into GI coil' }); ui.story.gi = r.lot?.at; return r; } },
  { firm: 'coat', t: 'Khopoli sells 500 t of GI coil to the buyer.', flow: 'coat-buyer',
    run: async () => { const inv = invoice('Khopoli', 'Buyer'); ui.story.giInv = inv; const r = await W.coat.sell({ at: ui.story.gi, toPk: W.buyer.pk, tSold: toT(500), invoiceHash: inv.hash, note: `Khopoli sells 500 t GI coil, IRN ${inv.irn}` });
      if (r.ok) { W.buyer.receive(r.opening); ui.story.giAtBuyer = r.opening.at; } return r; } },
  { firm: 'buyer', expect: false, t: 'The buyer tries to prove a 3-star claim on the GI coil. No proof can exist: the coil is at 2.2423, above the 2.2 line.',
    run: () => W.buyer.claim({ at: ui.story.giAtBuyer, threshold: 22000n, tMin: toT(500), invoiceHash: ui.story.giInv.hash, note: 'Buyer: 3-star claim on GI coil' }) },
  { firm: 'cert', t: 'ARS Steels draws 200 t of TMT bars from its 5-star certificate (0.5830) and sells them to the buyer.', flow: 'cert-buyer',
    run: async () => { const a = await W.cert.issue({ I: W.cert.plant.gei, t: toT(200), product: 3n, note: 'ARS draws 200 t TMT from its certificate' }); if (!a.ok) return a;
      const inv = invoice('ARS', 'Buyer'); ui.story.tmtInv = inv;
      const r = await W.cert.sell({ at: a.lot.at, toPk: W.buyer.pk, tSold: toT(200), invoiceHash: inv.hash, note: `ARS sells 200 t TMT, IRN ${inv.irn}` });
      if (r.ok) { W.buyer.receive(r.opening); ui.story.tmt = r.opening.at; } return r; } },
  { firm: 'buyer', t: 'The buyer proves "at least 200 t below 1.6" on that invoice. The checker learns nothing else: not the supplier, the chain or the exact figure.',
    run: () => W.buyer.claim({ at: ui.story.tmt, threshold: 16000n, tMin: toT(200), invoiceHash: ui.story.tmtInv.hash, note: 'Buyer: 5-star claim on TMT' }) },
  { firm: 'mill', expect: false, t: 'Year end. Hazira tries to close its year with only 1,000 t on the ledger.',
    run: () => W.mill.close() },
  { firm: 'mill', t: 'Hazira puts the rest of its verified output on the ledger at the intensity that balances its year.',
    run: async () => { const I = W.mill.remainderI(), t = W.mill.plant.cap - W.mill.state.drawnT;
      return W.mill.issue({ I, t, product: 1n, note: `Hazira: remaining ${fmtT(t)} t at ${fmtI(I)}` }); } },
  { firm: 'mill', t: 'Hazira closes its year: tonnes match its verified output and carbon covers its verified emissions.',
    run: () => W.mill.close() },
];
async function runStep() {
  if (ui.busy || ui.step >= STORY.length) return;
  ui.busy = true; ui.tab = STORY[ui.step].firm; drawAll();
  const s = STORY[ui.step];
  const tr = await act(s.firm, s.t, s.run, { flow: s.flow });
  // the story moves on only when the step ends the way it should (two steps are meant to fail)
  if (!!tr?.ok === (s.expect !== false)) ui.step++;
  ui.busy = false; drawAll();
}

// ---------- cheats: each one is a real attempt against the live registry ----------
async function freshLot(holder = 'coat') {   // setup: the test pool issues 50 t and sells it to the holder
  const a = await W.test.issue({ I: W.test.plant.gei, t: toT(50), product: 1n, note: 'setup: test pool issues 50 t' });
  const inv = invoice('Test pool', LABEL[holder]);
  const r = await W.test.sell({ at: a.lot.at, toPk: W[holder].pk, tSold: toT(50), invoiceHash: inv.hash, note: 'setup: test pool sells 50 t' });
  W[holder].receive(r.opening); return r.opening.at;
}
const firstLot = (w, product) => [...w.lots.entries()].find(([, L]) => product == null || L.product === product)?.[0];
const CHEATS = [
  { group: 'The processor', items: [
    { id: 'understate', firm: 'coat', t: 'Declares its GI coil lighter than the carbon carried in',
      run: async () => { const at = await freshLot(); return W.coat.process({ ins: [{ at, use: toT(50) }], outT: toT(47), note: 'cheat: understated output' }, { tamper: x => { x.outI = BigInt(x.outI) - 500n; } }); } },
    { id: 'gei', firm: 'coat', t: 'Uses 0.1000 for its own intensity instead of the registered 0.1739',
      run: async () => { const at = await freshLot(); return W.coat.process({ ins: [{ at, use: toT(50) }], outT: toT(47), note: 'cheat: lower own intensity' }, { tamper: x => { x.gei = 1000n; } }); } },
    { id: 'input', firm: 'coat', t: 'Says the coil it bought was 1.5000, lighter than it was invoiced',
      run: async () => { const at = await freshLot(); return W.coat.process({ ins: [{ at, use: toT(50) }], outT: toT(47), note: 'cheat: lighter input' }, { tamper: x => { x.inI[0] = 15000n; } }); } },
    { id: 'mass', firm: 'coat', t: 'Makes 60 t of product from 50 t of coil',
      run: async () => { const at = await freshLot(); return W.coat.process({ ins: [{ at, use: toT(50) }], outT: toT(60), note: 'cheat: more out than in' }); } },
    { id: 'oversell', firm: 'coat', t: 'Sells 51 t from a 50 t lot',
      run: async () => { const at = await freshLot(); return W.coat.sell({ at, toPk: W.buyer.pk, tSold: toT(51), invoiceHash: invoice('Khopoli', 'Buyer').hash, note: 'cheat: oversell' }); } },
  ] },
  { group: 'A mill', items: [
    { id: 'double', firm: 'coat', t: 'Sells the same lot twice, on two invoices',
      run: async () => { const at = await freshLot(); const { input } = await W.coat.transferInput({ at, toPk: W.buyer.pk, tSold: toT(50), invoiceHash: invoice('Khopoli', 'Buyer').hash });
        const p1 = await prove('transfer', input); const e1 = await client.submit('transfer', p1, 'cheat setup: first sale of the lot');
        if (e1.ok) W.coat.lots.delete(at);
        const p2 = await prove('transfer', { ...input, buyerSalt: rnd(), invoiceHash: invoice('Khopoli', 'Buyer 2').hash });
        const e2 = await client.submit('transfer', p2, 'cheat: second sale of the same lot'); return { ...e2, publicSignals: p2.publicSignals }; } },
    { id: 'replay', firm: 'test', t: 'Reuses an old pool state to get its tonnes back',
      run: async () => { const w = W.test, { input, lot, next } = await w.issueInput({ I: w.plant.gei, t: toT(10), product: 1n });
        const p1 = await prove('issue', input); const e1 = await client.submit('issue', p1, 'cheat setup: issue 10 t');
        if (e1.ok) { w.state = { ...next, at: e1.added[0] }; lot.at = e1.added[1]; w.lots.set(lot.at, lot); }
        const p2 = await prove('issue', { ...input, salt: rnd(), newStSalt: rnd() });
        const e2 = await client.submit('issue', p2, 'cheat: replay old pool state'); return { ...e2, publicSignals: p2.publicSignals }; } },
    { id: 'closecheap', firm: 'test2', t: 'Sells its whole year at 1.9700, below its 2.2701 average, then closes',
      run: async () => { const w = W.test2, left = w.plant.cap - w.state.drawnT;
        if (left > 0n) { const a = await w.issue({ I: toI(1.97), t: left, product: 1n, note: 'cheat setup: whole year at 1.9700' }); if (!a.ok) return a; }
        return w.close(); } },
  ] },
  { group: 'A certificate holder', items: [
    { id: 'certover', firm: 'cert', t: 'Sells more tonnes than its certificate covers',
      run: () => W.cert.issue({ I: W.cert.plant.gei, t: W.cert.plant.cap - W.cert.state.drawnT + toT(1), product: 3n, note: 'cheat: beyond certified tonnes' }) },
    { id: 'certlow', firm: 'cert', t: 'Issues a lot below its certified intensity',
      run: () => W.cert.issue({ I: W.cert.plant.gei - 500n, t: toT(10), product: 3n, note: 'cheat: below certified intensity' }) },
  ] },
  { group: 'Anyone', items: [
    { id: 'steal', firm: 'thief', t: "Tries to sell the processor's lot with its own key",
      run: async () => { const at = await freshLot(); const { input } = await W.coat.transferInput({ at, toPk: W.thief.pk, tSold: toT(50), invoiceHash: invoice('?', 'Outsider').hash });
        input.sk = W.thief.sk; return W.thief.run('transfer', input, {}, 'cheat: sell a lot it does not own'); } },
    { id: 'invoice', firm: 'coat', t: 'Changes the invoice after the proof is made',
      run: async () => { const at = await freshLot(); return W.coat.sell({ at, toPk: W.buyer.pk, tSold: toT(50), invoiceHash: invoice('Khopoli', 'Buyer').hash, note: 'cheat: invoice edited after proof' },
        { post: p => { p.publicSignals[5] = (BigInt(p.publicSignals[5]) + 1n).toString(); } }); } },
    { id: 'redirect', firm: 'coat', t: 'Sends the sale to another buyer after the proof is made',
      run: async () => { const at = await freshLot(); return W.coat.sell({ at, toPk: W.buyer.pk, tSold: toT(50), invoiceHash: invoice('Khopoli', 'Buyer').hash, note: 'cheat: buyer swapped after proof' },
        { post: p => { p.publicSignals[4] = W.thief.pk.toString(); } }); } },
    { id: 'forge', firm: 'coat', t: 'Sends a made-up proof',
      run: async () => { const at = await freshLot(); return W.coat.sell({ at, toPk: W.buyer.pk, tSold: toT(50), invoiceHash: invoice('Khopoli', 'Buyer').hash, note: 'cheat: forged proof' },
        { post: p => { p.proof.pi_a[0] = (BigInt(p.proof.pi_a[0]) ^ 12345n).toString(); } }); } },
  ] },
  { group: 'The buyer', items: [
    { id: 'claimstar', firm: 'buyer', t: 'Claims 5 stars on a lot at 2.2701',
      run: async () => { const at = await freshLot('buyer'); return W.buyer.claim({ at, threshold: 16000n, tMin: toT(50), invoiceHash: invoice('Test pool', 'Buyer').hash, note: 'cheat: star the lot lacks' }); } },
    { id: 'claimedit', firm: 'buyer', t: 'Edits its own copy of the lot to 1.5000, then claims 5 stars',
      run: async () => { const at = await freshLot('buyer'); return W.buyer.claim({ at, threshold: 16000n, tMin: toT(50), invoiceHash: invoice('Test pool', 'Buyer').hash, note: 'cheat: edited lot' }, { tamper: x => { x.I = 15000n; } }); } },
  ] },
];
async function runCheat(c) {
  if (ui.busy) return;
  ui.busy = true; ui.tab = ['mill', 'coat', 'cert', 'buyer', 'test', 'test2'].includes(c.firm) ? c.firm : ui.tab; drawAll();
  const tr = await act(c.firm, 'Cheat: ' + c.t, c.run);
  ui.cheats[c.id] = tr; ui.busy = false; drawAll();
}

// ---------- drawing ----------
function drawHeader() {
  const r = ui.reg || {};
  return `<header class="top"><div><h1>StarLedger</h1><p>${PUBLIC_ONLY ? 'The public registry: everything anyone can see.' : 'Green steel claims that anyone can check, without seeing the supply chain. Every firm proves its step on its own machine; the registry only checks proofs.'}</p></div>
  <div class="counters"><div class="counter root"><b title="${esc(r.root)}">${r.root ? short(r.root) : '…'}</b><span>registry root</span></div>
  <div class="counter"><b>${r.plants ?? '…'}</b><span>plants and certificates</span></div>
  <div class="counter"><b>${r.lots ?? '…'}</b><span>commitments</span></div>
  <div class="counter"><b>${r.nullifiers ?? '…'}</b><span>spent tags</span></div>
  <div class="counter"><b>${r.accepted ?? 0}</b><span>accepted</span></div>
  <div class="counter bad"><b>${r.rejected ?? 0}</b><span>stopped at registry</span></div></div></header>`;
}
function node(k, kind, extra) {
  const w = W[k], p = w?.plant;
  return `<button class="node ${ui.tab === k ? 'sel' : ''}" data-tab="${k}"><div class="k">${kind}</div><div class="n">${esc(LABEL[k])}</div>
    <div class="m">${p ? `${esc(p.ref || '')} · ${fmtI(p.gei)} t/t` : 'no plant'}${extra ? ' · ' + extra : ''} · ${w ? w.lots.size : 0} lots</div></button>`;
}
function drawChain() {
  const f = ui.flow;
  return `<div class="chain">
    <div class="stack">${node('mill', 'Mill, own iron-making', 'pool')}${node('cert', '5-star certificate, TMT bars', 'sells to buyer')}</div>
    <div class="edge ${f === 'mill-coat' ? 'flow' : ''}"></div>
    ${node('coat', 'Coater, buys HR coil')}
    <div class="edge ${f === 'coat-buyer' || f === 'cert-buyer' ? 'flow' : ''}"></div>
    ${node('buyer', 'Buyer, public works')}</div>`;
}
function drawWallet() {
  const k = ui.tab, w = W[k]; if (!w) return '';
  const p = w.plant, tabs = ['mill', 'coat', 'cert', 'buyer', 'test', 'test2'].map(t => `<button class="${t === k ? 'on' : ''}" data-tab="${t}">${esc(LABEL[t])}</button>`).join('');
  let pool = '';
  if (p?.pool && w.state) {
    const s = w.state, fT = Number(s.drawnT) / Number(p.cap), budget = p.cap * p.gei, fC = Number(s.drawnC) / Number(budget), rem = w.remainderI();
    pool = `<div class="pool"><b>${p.cert ? 'Certificate pool' : 'Pool for this year'}${s.closed ? ': closed' : ''}</b>
      <div>Tonnes on the ledger: ${fmtT(s.drawnT)} of ${fmtT(p.cap)} t</div><div class="bar"><i style="width:${(100 * fT).toFixed(2)}%"></i></div>
      <div>Carbon on the ledger: ${(Number(s.drawnC) / 1e7).toLocaleString('en-IN', { maximumFractionDigits: 0 })} of ${(Number(budget) / 1e7).toLocaleString('en-IN', { maximumFractionDigits: 0 })} t CO₂</div><div class="bar"><i style="width:${(100 * fC).toFixed(2)}%"></i></div>
      ${!p.cert && rem != null && !s.closed ? `<div class="rem">The rest of the year must average at least ${fmtI(rem)} t/t</div>` : ''}</div>`;
  }
  const lots = [...w.lots.values()].sort((a, b) => a.at - b.at);
  const rows = lots.map(L => `<tr><td>#${L.at}</td><td>${esc(PRODUCT[Number(L.product)] || 'Steel')}</td><td class="num">${fmtT(L.t)}</td><td class="num">${fmtI(L.I)}</td><td>${stars(L.I)}</td><td>${esc(L.from || '')}</td></tr>`).join('');
  return `<div class="tabs">${tabs}</div><div class="wallet">
    <h3>${esc(LABEL[k])}</h3><div class="sub">${p ? esc([p.name, p.district, p.state].filter(Boolean).join(', ')) : 'Holds lots it bought; makes no steel'}${p?.test ? ' (test pool for the cheat demos)' : ''}</div>
    <dl class="kv"><dt>Secret key</dt><dd class="mono secret">${short(w.sk)} · never leaves this machine</dd><dt>Public key</dt><dd class="mono">${short(w.pk)}</dd>
    ${p ? `<dt>Registered</dt><dd>${esc(p.ref || '')} · ${fmtI(p.gei)} t CO₂/t · ${fmtT(p.cap)} t a year</dd>` : ''}</dl>
    ${pool}
    ${lots.length ? `<table class="lots"><thead><tr><th>Lot</th><th>Product</th><th class="num">Tonnes</th><th class="num">t CO₂/t</th><th>Star</th><th>From</th></tr></thead><tbody>${rows}</tbody></table>` : '<div class="empty">No lots yet.</div>'}
    </div>`;
}
function drawPipe() {
  const el = $('#pipe'); if (!el) return;
  const st = pipe.stages, labels = ['1 · On the firm’s machine', '2 · What leaves the firm', '3 · Registry'];
  const v = pipe.verdict;
  let verdict = '';
  if (v) {
    const c = v.entry?.threshold ? v.entry : v;
    if (v.ok && c.threshold) verdict = `<div class="verdict ok"><b>Claim checks out.</b> The checker learns only: at least ${fmtT(BigInt(c.tMin))} t below ${fmtI(BigInt(c.threshold))} t CO₂/t, tied to invoice ${short(c.invoiceHash)}. Not the supplier, the chain or the exact intensity.</div>`;
    else if (v.ok && (v.kind === 'close' || v.entry?.kind === 'close')) verdict = `<div class="verdict ok"><b>Year closed.</b> The tonnes on the ledger equal the verified output and the carbon covers the verified emissions. The registry spent the pool's last state, so nothing more can be drawn this year. It learned no lot, buyer or price.</div>`;
    else if (v.ok) verdict = `<div class="verdict ok"><b>Accepted.</b> The registry added ${v.entry?.added?.filter(x => x != null).length ?? v.added?.filter(x => x != null).length ?? 0} commitment(s) and recorded ${v.entry ? 'its' : 'the'} spent tag(s). It learned no tonnes, intensity, supplier or buyer.</div>`;
    else verdict = `<div class="verdict no"><b>Stopped${v.stage === 'witness' ? ' before any proof existed' : v.stage === 'verify' ? ' at proof check' : ' at the registry'}.</b> ${esc((v.reason || '').replace(/^No proof can be made: /, ''))}</div>`;
  }
  const sig = pipe.leaves ? `<div class="leaves">Public values sent: ${pipe.leaves.map(x => `<span class="chip" title="${esc(x)}">${short(x)}</span>`).join('')}</div>` : '';
  el.innerHTML = `<div class="what">${esc(pipe.what)}</div><div class="stages">${st.map((s, i) => `<div class="stage ${s.cls || ''}"><div class="s1">${labels[i]}</div><div class="s2">${esc(s.s2 || 'Waiting')}</div><div class="s3">${esc(s.s3 || '')}</div></div>`).join('')}</div>${verdict}${sig}`;
}
const KIND = { issue: 'Lot drawn from a pool', step: 'Processing batch', transfer: 'Sale on an e-invoice', close: 'Year close', claim: 'Green claim checked' };
function drawLog() {
  const rows = ui.log.slice().reverse().map(e => {
    const setup = /^(setup|cheat setup)/.test(e.note || '');
    return `<div class="entry ${setup ? 'setup' : ''} ${e.fresh ? 'fresh' : ''}"><div class="no">${e.n ?? ''}</div>
    <div><span class="kind">${KIND[e.kind] || esc(e.kind)}</span> <span class="note">${esc(e.note || '')}</span></div>
    <div class="res ${e.ok ? 'ok' : 'bad'}">${e.ok ? 'accepted' : 'stopped'} ${e.verifyMs != null ? '· ' + ms(e.verifyMs) : ''}</div>
    <div class="sig">${e.ok ? '' : `<span class="note">${esc(e.reason)}</span> `}${(e.signals || []).slice(0, 6).map(x => `<span class="chip" title="${esc(x)}">${short(x)}</span>`).join('')}</div></div>`;
  }).join('');
  return rows || '<div class="pad empty">Nothing submitted yet. Proofs that fail on the firm’s machine never reach this list.</div>';
}
function drawStory() {
  const items = STORY.map((s, i) => `<li class="${i < ui.step ? 'done' : i === ui.step ? 'next' : ''}"><span>${esc(s.t)}</span></li>`).join('');
  return `<div class="story pad"><ol>${items}</ol><div class="btns"><button class="btn" id="next" ${ui.busy || ui.step >= STORY.length ? 'disabled' : ''}>${ui.step >= STORY.length ? 'Story done' : ui.busy ? 'Working…' : 'Run step ' + (ui.step + 1)}</button>
    <button class="btn quiet" id="reset" ${ui.busy ? 'disabled' : ''}>Start over</button></div></div>`;
}
function drawCheats() {
  return `<div class="cheats">${CHEATS.map(g => `<h4>${esc(g.group)}</h4>${g.items.map(c => {
    const r = ui.cheats[c.id];
    const out = r ? (r.ok ? `<div class="out leak">Got through. This would be a bug.</div>` : `<div class="out caught">Stopped ${r.stage === 'witness' ? 'on its own machine' : r.stage === 'verify' ? 'at proof check' : 'at the registry'}: ${esc((r.reason || '').replace(/^No proof can be made: /, ''))}</div>`) : '';
    return `<div class="cheat"><span>${esc(c.t)}</span><button data-cheat="${c.id}" ${ui.busy ? 'disabled' : ''}>Try it</button>${out}</div>`; }).join('')}`).join('')}</div>`;
}
let bench = null;
function drawMeasured() {
  if (!bench) return '';
  const b = bench, live = sessionTimes.length ? Math.round(sessionTimes.reduce((s, x) => s + x.ms, 0) / sessionTimes.length) : null;
  return `<footer class="measured">
    <div><b>${b.prove.transfer.medianMs}–${b.prove.step.medianMs} ms</b><span>median time to prove a sale or a batch (benchmark)</span></div>
    <div><b>${b.verify.transfer.medianMs} ms</b><span>median time to check a proof</span></div>
    <div><b>256 B</b><span>proof size, any action</span></div>
    <div><b>${b.attacksTotal.gotThrough} of ${b.attacksTotal.tries}</b><span>cheat attempts that got through (${b.attacks.length} kinds)</span></div>
    <div><b>${b.setup.gazettePlants} + ${b.setup.certificates}</b><span>gazette plants and green steel certificates registered</span></div>
    <div><b>${live != null ? live + ' ms' : '–'}</b><span>average proof time in this browser so far</span></div>
    <p>Benchmark: ${esc(b.machine)}, ${esc(b.when.slice(0, 10))}. Groth16 on BN254 with a single-party setup for this demo; a deployment would use a public multi-party setup.</p></footer>`;
}
function drawAll() {
  const app = $('#app');
  app.innerHTML = `${drawHeader()}${PUBLIC_ONLY ? '' : drawChain()}<main>
    <section class="col private"><h2>Private to the firm <em>this column never leaves its machine</em></h2>${drawWallet()}</section>
    <section class="col"><h2>Last action <em>${PUBLIC_ONLY ? '' : '<a href="/registry" target="_blank">open the public screen</a>'}</em></h2><div id="pipe" class="pipe"></div><h2>Public registry <em>what everyone sees</em></h2><div class="log">${drawLog()}</div></section>
    <section class="col side"><h2>The story <em>click through it</em></h2>${drawStory()}<h2>Try to cheat <em>each is a real attempt</em></h2>${drawCheats()}</section>
  </main>${drawMeasured()}`;
  drawPipe();
  ui.log.forEach(e => { e.fresh = false; });
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-tab],[data-cheat],#next,#reset'); if (!t) return;
  if (t.dataset.tab) { ui.tab = t.dataset.tab; drawAll(); }
  else if (t.dataset.cheat) { const c = CHEATS.flatMap(g => g.items).find(x => x.id === t.dataset.cheat); runCheat(c); }
  else if (t.id === 'next') runStep();
  else if (t.id === 'reset' && !ui.busy) { ui.busy = true; drawAll(); resetWorld().finally(() => { ui.busy = false; drawAll(); }); }
});

// live feed of the registry, so a second screen shows the same thing
function listen() {
  const es = new EventSource('/api/events');
  es.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.type === 'hello') { ui.reg = m.data; }
    if (m.type === 'reset') { ui.reg = m.data; ui.log = []; }
    if (m.type === 'entry') { ui.reg = m.data.registry; ui.log.push({ ...m.data.entry, fresh: true }); }
    if (m.type === 'claim') { ui.log.push({ kind: 'claim', ok: m.data.ok, reason: m.data.reason, verifyMs: m.data.verifyMs, note: m.data.ok ? `holds at least ${fmtT(BigInt(m.data.tMin))} t below ${fmtI(BigInt(m.data.threshold))}` : 'claim rejected', signals: [], fresh: true }); }
    if (PUBLIC_ONLY || !ui.busy) drawAll(); else { const h = document.querySelector('header.top'); if (h) h.outerHTML = drawHeader(); const lg = document.querySelector('.log'); if (lg) lg.innerHTML = drawLog(); }
  };
}

(async () => {
  await init();
  world = await base.world(); ui.reg = world.registry; ui.log = world.log || [];
  fetch('/api/bench').then(r => (r.ok ? r.json() : null)).then(b => { bench = b; drawAll(); }).catch(() => {});
  listen();
  if (PUBLIC_ONLY) { drawAll(); return; }
  ui.busy = true; drawAll();
  await resetWorld();
  ui.busy = false; drawAll();
  for (const n of ['transfer', 'step', 'issue', 'claim', 'close']) call({ op: 'warm', name: n }).catch(() => {});
})();
