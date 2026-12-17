// StarLedger registry server. It serves the app and the proving files, keeps the public
// registry, and verifies every proof the firm wallets send. Run: node app/server.mjs
import { fileURLToPath } from 'url';
import http from 'http';
import { readFileSync, existsSync, createReadStream, statSync } from 'fs';
import { join, extname } from 'path';
import { init, rnd, pkOf, toI, toT, starOf } from '../lib/core.mjs';
import { Registry, BUILD } from '../lib/registry.mjs';

await init();
const ROOT = fileURLToPath(new URL('..', import.meta.url)), PUB = join(ROOT, 'app/public');
const PORT = +(process.env.PORT || 8080);
const PLANTS = JSON.parse(readFileSync(join(ROOT, 'data/plants.json')));
const GSC = JSON.parse(readFileSync(join(ROOT, 'data/gsc.json')));

// Green steel certificates (NISST list, FY 2026-27): greenness g% means I = 2.2 x (1 - g/100).
function certs() {
  const out = [], k = {};
  for (const r of GSC) {
    if (!r.qty_mt) continue; k[r.sno] = (k[r.sno] || 0) + 1;
    const I = 2.2 * (1 - +r.greenness_pct / 100);
    out.push({ ref: `GSC26-${String(r.sno).padStart(3, '0')}-${k[r.sno]}`, unit: r.unit.replace(/\s+/g, ' ').trim(), state: r.state,
      product: r.product, qty: +r.qty_mt, I: +I.toFixed(4), star: starOf(toI(I)) });
  }
  return out;
}
const CERTS = certs();
const world = {
  plants: PLANTS.map(r => ({ ref: r.registration, id: r.gz_sl, name: r.name, district: r.district, state: r.state, gei: r.baseline_gei_tco2e_per_t,
    cap: r.baseline_output_t, role: r.role, pool: r.role === 'makes_own_iron_or_unclassified', inputs: r.inputs })),
  certs: CERTS.map((c, k) => ({ ...c, id: 10000 + k, pool: true })),
};

let reg, events = [];
const J = x => JSON.stringify(x, (k, v) => (typeof v === 'bigint' ? v.toString() : v));
const clients = new Set();
function emit(type, data) { const line = `data: ${J({ type, data })}\n\n`; for (const c of clients) c.write(line); }

// Regulator: register every gazette plant and every certificate. A firm in the demo supplies its
// own public key; every other plant gets a key on file the demo does not hold.
function reset(roles = {}) {
  reg = new Registry(); events = [];
  const out = {}, t0 = performance.now();
  const add = (ref, rec, meta) => {
    const pk = roles[ref] ? BigInt(roles[ref]) : pkOf(rnd());
    const r = reg.registerPlant({ ...rec, pk });
    if (roles[ref]) out[ref] = { ...rec, ...r, meta };
  };
  for (const p of world.plants) add(p.ref, { id: BigInt(p.id), gei: toI(p.gei), cap: toT(p.cap), minI: 0n, pool: p.pool }, { ref: p.ref, name: p.name, district: p.district, state: p.state, role: p.role });
  for (const c of world.certs) add(c.ref, { id: BigInt(c.id), gei: toI(c.I), cap: toT(c.qty), minI: toI(c.I), pool: true }, { ref: c.ref, name: c.unit, state: c.state, product: c.product, star: c.star, cert: true });
  // Two test pools the demo's cheat console uses, so the attacks never touch the real firms' pools.
  for (const [ref, id, cap] of [['TEST-POOL-A', 90001, 100000], ['TEST-POOL-B', 90002, 10000]])
    if (roles[ref]) add(ref, { id: BigInt(id), gei: toI(2.2701), cap: toT(cap), minI: 0n, pool: true }, { ref, name: 'Test pool for the cheat demos', test: true });
  const ms = performance.now() - t0;
  emit('reset', reg.public());
  return { roles: out, setupMs: Math.round(ms), registry: reg.public() };
}
reset();

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm',
  '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.zkey': 'application/octet-stream' };
const CIRCUITS = new Set(['issue', 'step', 'transfer', 'claim', 'close', 'declare']);
function sendFile(res, file) {
  if (!existsSync(file) || !statSync(file).isFile()) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream', 'content-length': statSync(file).size, 'cache-control': 'no-cache' });
  createReadStream(file).pipe(res);
}
const json = (res, code, x) => { const b = J(x); res.writeHead(code, { 'content-type': 'application/json' }); res.end(b); };
async function body(req) {
  let n = 0; const chunks = [];
  for await (const c of req) { n += c.length; if (n > 2e6) throw new Error('too large'); chunks.push(c); }
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {};
}
const pathOf = t => ({ path: t.path.map(String), idx: t.idx });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'), p = url.pathname;
  try {
    if (p === '/' || p === '/registry') return sendFile(res, join(PUB, 'index.html'));
    if (p.startsWith('/build/')) {
      const m = /^\/build\/(\w+?)(?:_js\/\1\.wasm|\.zkey)$/.exec(p);
      if (!m || !CIRCUITS.has(m[1])) { res.writeHead(404); return res.end(); }
      return sendFile(res, join(BUILD, p.slice(7)));
    }
    if (!p.startsWith('/api/')) {
      const f = join(PUB, p.replace(/\.\.+/g, ''));
      if (!f.startsWith(PUB)) { res.writeHead(403); return res.end(); }
      return sendFile(res, f);
    }
    if (p === '/api/world' && req.method === 'GET') return json(res, 200, { ...world, registry: reg.public(), log: reg.log.slice(-200) });
    if (p === '/api/reset' && req.method === 'POST') { const b = await body(req); return json(res, 200, reset(b.roles || {})); }
    if (p === '/api/state') return json(res, 200, reg.public());
    let m;
    if ((m = /^\/api\/path\/(lots|plants)\/(\d+)$/.exec(p))) {
      const tree = m[1] === 'lots' ? reg.lots : reg.plants, i = +m[2];
      if (i >= tree.n) return json(res, 404, { error: 'no such leaf' });
      return json(res, 200, pathOf(tree.path(i)));
    }
    if ((m = /^\/api\/close\/(\d+)$/.exec(p))) return json(res, 200, reg.closeTarget(BigInt(m[1])));
    if (p === '/api/submit' && req.method === 'POST') {
      const b = await body(req);
      const e = await reg.submit(String(b.kind), { proof: b.proof, publicSignals: b.publicSignals }, String(b.note || '').slice(0, 120));
      emit('entry', { entry: e, registry: reg.public() });
      return json(res, 200, e);
    }
    if (p === '/api/claim' && req.method === 'POST') {
      const b = await body(req), r = await reg.checkClaim({ proof: b.proof, publicSignals: b.publicSignals });
      emit('claim', r); return json(res, 200, r);
    }
    if (p === '/api/events') {
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' });
      res.write(`data: ${J({ type: 'hello', data: reg.public() })}\n\n`); clients.add(res); req.on('close', () => clients.delete(res)); return;
    }
    if (p === '/api/bench') { const f = join(ROOT, 'results/bench.json'); return existsSync(f) ? sendFile(res, f) : json(res, 404, {}); }
    json(res, 404, { error: 'unknown route' });
  } catch (e) { json(res, 400, { error: String(e.message || e) }); }
});
server.listen(PORT, () => console.log(`StarLedger registry on http://localhost:${PORT}  (${world.plants.length} gazette plants, ${world.certs.length} certificates)`));
