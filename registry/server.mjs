// E-Ledger public registry, as its own program.
//   node registry/server.mjs --port 7000 --data var/registry --enrol var/enrolment.json
// It keeps the plant list (gazette units and certificates bound to operator keys), the append-only
// tree of lot hashes, the spent tags and every root it has published. It accepts an action only if
// its proof verifies. Every decision is appended to log.jsonl before it is answered, so a restart
// replays the log and comes back with exactly the same roots.
import { fileURLToPath } from 'url';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { init, rnd, pkOf, toI, toT, starOf, H } from '../lib/core.mjs';
import { Registry, LAYOUT, verify } from '../lib/registry.mjs';
import { args, serve, status, saveJSON, loadJSON, appendLine, readLines } from '../lib/sys.mjs';

await init();
const A = args(), ROOT = fileURLToPath(new URL('..', import.meta.url));
const PORT = +(A.port || process.env.REGISTRY_PORT || 7000);
const DATA = A.data || join(ROOT, 'var/registry');
const GENESIS = join(DATA, 'genesis.json'), LOG = join(DATA, 'log.jsonl');

// Genesis: every CCTS gazette unit and every green steel certificate, each bound to a key. Firms that
// enrolled supply their own public key; every other unit gets a key on file this demo does not hold.
function buildGenesis() {
  const enrol = A.enrol && existsSync(A.enrol) ? JSON.parse(readFileSync(A.enrol, 'utf8')) : {};
  const plants = JSON.parse(readFileSync(join(ROOT, 'data/plants.json')));
  const gsc = JSON.parse(readFileSync(join(ROOT, 'data/gsc.json')));
  const recs = [], key = ref => (enrol[ref] ? BigInt(enrol[ref]) : pkOf(rnd()));
  for (const r of plants) recs.push({ ref: r.registration, id: BigInt(r.gz_sl), gei: toI(r.baseline_gei_tco2e_per_t), cap: toT(r.baseline_output_t),
    minI: 0n, pool: r.role === 'makes_own_iron_or_unclassified', pk: key(r.registration),
    meta: { name: r.name, district: r.district, state: r.state, role: r.role } });
  const k = {}; let n = 0;
  for (const r of gsc) {
    if (!r.qty_mt) continue; k[r.sno] = (k[r.sno] || 0) + 1;
    const ref = `GSC26-${String(r.sno).padStart(3, '0')}-${k[r.sno]}`, I = toI(2.2 * (1 - +r.greenness_pct / 100));
    recs.push({ ref, id: BigInt(10000 + n++), gei: I, cap: toT(+r.qty_mt), minI: I, pool: true, pk: key(ref),
      meta: { name: r.unit.replace(/\s+/g, ' ').trim(), state: r.state, product: r.product, star: starOf(I), cert: true } });
  }
  return { createdAt: new Date().toISOString(), enrolled: Object.keys(enrol), records: recs };
}

let genesis = loadJSON(GENESIS);
if (!genesis) { genesis = buildGenesis(); saveJSON(GENESIS, genesis); }

const reg = new Registry();
const byRef = new Map(), byNullifier = new Map(), leafEntry = new Map();
const t0 = performance.now();
for (const r of genesis.records) { const { index, stateAt } = reg.registerPlant(r); byRef.set(r.ref, { ...r, index, stateAt }); }

// Replay: apply every accepted entry exactly as submit() did. Proofs are re-verified only with --audit.
function apply(e) {
  const L = LAYOUT[e.kind], sig = e.signals.map(BigInt);
  L.nul.map(i => sig[i]).filter(x => x !== 0n).forEach(x => { reg.nullifiers.add(x); byNullifier.set(x.toString(), e.n); });
  if (e.kind === 'close') reg.closed.set(sig[5], e.n);
  e.added = L.add.map(i => (sig[i] === 0n ? null : reg.lots.append(sig[i])));
  e.added.forEach(i => i != null && leafEntry.set(i, e.n));
  reg.roots.add(reg.lots.root);
}
let audited = 0, auditFail = 0;
for (const e of readLines(LOG)) {
  if (e.ok) {
    if (A.audit) { const v = await verify(e.kind, e.proof, e.signals); audited++; if (!v.ok) { auditFail++; continue; } }
    apply(e);
  }
  delete e.proof; reg.log.push(e);
}
const replayMs = performance.now() - t0;
console.log(`registry: ${genesis.records.length} plants/certificates, ${reg.log.length} logged actions replayed in ${replayMs.toFixed(0)} ms` +
  (A.audit ? `, ${audited} proofs re-verified, ${auditFail} failed` : '') + `, root ${reg.lots.root.toString().slice(0, 12)}...`);

const pub = r => ({ ref: r.ref, id: r.id, gei: r.gei, cap: r.cap, minI: r.minI, pool: r.pool, pk: r.pk, index: r.index, stateAt: r.stateAt, meta: r.meta });
let queue = Promise.resolve();
async function decide(body) {
  if (!body || !Array.isArray(body.publicSignals) || typeof body.kind !== 'string') return status(400, { error: 'malformed submission' });
  const e = await reg.submit(body.kind, { proof: body.proof, publicSignals: body.publicSignals }, '');
    // Persist before answering: the firm is told "accepted" only once the decision is on disk.
    appendLine(LOG, { ...e, proof: e.ok ? body.proof : undefined });
    if (e.ok) { LAYOUT[e.kind].nul.map(i => e.signals[i]).filter(x => x !== '0').forEach(x => byNullifier.set(x, e.n));
      e.added.forEach(i => i != null && leafEntry.set(i, e.n)); }
    emit('entry', { entry: e, registry: reg.public() });
    return e;
}
const brief = e => { const { proof, ...x } = e; return x; };
const { emit } = serve(PORT, [
  ['GET', /^\/api\/state$/, () => ({ ...reg.public(), entries: reg.log.length, replayMs: +replayMs.toFixed(0), startedAt: STARTED })],
  ['GET', /^\/api\/plants$/, () => genesis.records.map(r => pub(byRef.get(r.ref)))],
  ['GET', /^\/api\/plant\/([\w-]+)$/, ({ m }) => (byRef.has(m[1]) ? pub(byRef.get(m[1])) : status(404, { error: 'no such plant' }))],
  ['GET', /^\/api\/plant-leaves$/, () => Array.from({ length: reg.plants.n }, (_, i) => reg.plants.leaf(i))],
  // Lot hashes from index `from`: a firm node mirrors the tree with these and builds proofs offline.
  ['GET', /^\/api\/leaves$/, ({ url }) => { const from = +(url.searchParams.get('from') || 0);
    return { n: reg.lots.n, root: reg.lots.root, leaves: Array.from({ length: Math.max(0, reg.lots.n - from) }, (_, k) => reg.lots.leaf(from + k)) }; }],
  ['GET', /^\/api\/path\/(lots|plants)\/(\d+)$/, ({ m }) => { const t = m[1] === 'lots' ? reg.lots : reg.plants, i = +m[2];
    return i >= t.n ? status(404, { error: 'no such leaf' }) : t.path(i); }],
  // A buyer checks that the lot it was sent is on the ledger and which sale (and invoice hash) created it.
  ['GET', /^\/api\/leaf\/(\d+)$/, ({ m }) => { const i = +m[1]; if (i >= reg.lots.n) return status(404, { error: 'no such leaf' });
    const n = leafEntry.get(i); return { leaf: reg.lots.leaf(i), entry: n ? brief(reg.log[n - 1]) : { kind: 'genesis' } }; }],
  ['GET', /^\/api\/root\/(\d+)$/, ({ m }) => ({ known: reg.roots.has(BigInt(m[1])) })],
  ['GET', /^\/api\/close\/(\d+)$/, ({ m }) => reg.closeTarget(BigInt(m[1]))],
  ['GET', /^\/api\/nullifier\/(\d+)$/, ({ m }) => { const n = byNullifier.get(m[1]); return n ? brief(reg.log[n - 1]) : status(404, { error: 'not spent' }); }],
  ['GET', /^\/api\/log$/, ({ url }) => { const since = +(url.searchParams.get('since') || 0); return reg.log.slice(since).map(brief); }],
  // Submissions are decided one at a time, in arrival order: the spent-tag check, the entry number and
  // the new root must all come from the same registry state, even when two firms submit at once.
  ['POST', /^\/api\/submit$/, ({ body }) => (queue = queue.then(() => decide(body), () => decide(body)))],
  ['POST', /^\/api\/claim$/, async ({ body }) => { const r = await reg.checkClaim({ proof: body.proof, publicSignals: body.publicSignals }); emit('claim', r); return r; }],
], { pub: join(ROOT, 'registry/public'), onListen: () => console.log(`registry: http://localhost:${PORT}`) });
const STARTED = new Date().toISOString();
