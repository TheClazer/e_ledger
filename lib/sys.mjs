// Shared helpers for the separate programs (registry, firm node, bridge, EU checker):
// JSON that keeps BigInts, atomic file writes, a tiny HTTP server/client, and the e-invoice IRN.
import { readFileSync, writeFileSync, renameSync, existsSync, mkdirSync, appendFileSync, openSync, fsyncSync, closeSync, createReadStream, statSync } from 'fs';
import { createHash } from 'crypto';
import { dirname, join, extname } from 'path';
import http from 'http';

// BigInts travel as "n:<digits>" so nothing loses precision on disk or on the wire.
export const enc = x => JSON.stringify(x, (k, v) => (typeof v === 'bigint' ? 'n:' + v.toString() : v));
export const dec = s => JSON.parse(s, (k, v) => (typeof v === 'string' && /^n:-?\d+$/.test(v) ? BigInt(v.slice(2)) : v));

export function writeAtomic(file, text) {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  const fd = openSync(tmp, 'w'); writeFileSync(fd, text); fsyncSync(fd); closeSync(fd);
  renameSync(tmp, file);
}
export const saveJSON = (file, x) => writeAtomic(file, enc(x));
export const loadJSON = (file, dflt = null) => (existsSync(file) ? dec(readFileSync(file, 'utf8')) : dflt);
export function appendLine(file, x) {
  mkdirSync(dirname(file), { recursive: true });
  const fd = openSync(file, 'a'); appendFileSync(fd, enc(x) + '\n'); fsyncSync(fd); closeSync(fd);
}
export const readLines = file => (existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean).map(dec) : []);

export function args(argv = process.argv.slice(2)) {
  const o = {};
  for (let i = 0; i < argv.length; i++) if (argv[i].startsWith('--')) { const k = argv[i].slice(2); o[k] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; }
  return o;
}

// BN254 scalar field: hashes that enter a circuit are reduced into it.
export const FIELD = 21888242871839275222246405745257275088548364400416034343698204186575808495617n;
export const sha256 = s => createHash('sha256').update(s).digest('hex');

// IRN as the GST Invoice Registration Portal describes it: a SHA-256 hash over the seller GSTIN,
// financial year, document type and document number. In production the bridge would take the IRN the
// IRP returns; here it is computed the same way so the demo runs offline.
export function financialYear(ddmmyyyy) {
  const [d, m, y] = ddmmyyyy.split('/').map(Number);
  const start = m >= 4 ? y : y - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
}
export function irnOf(inv) {
  return sha256(`${inv.SellerDtls.Gstin}${financialYear(inv.DocDtls.Dt)}${inv.DocDtls.Typ}${inv.DocDtls.No}`);
}
export const fieldOf = hex => BigInt('0x' + hex) % FIELD;

// Minimal JSON HTTP server with static files and server-sent events.
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
export function serve(port, routes, { pub, onListen } = {}) {
  const sse = new Set();
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x'), p = url.pathname;
    const send = (code, x) => { const b = enc(x); res.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': '*' }); res.end(b); };
    try {
      if (p === '/api/events') {
        res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive', 'access-control-allow-origin': '*' });
        res.write('data: {"type":"hello"}\n\n'); sse.add(res); req.on('close', () => sse.delete(res)); return;
      }
      for (const [method, re, fn] of routes) {
        if (method !== req.method) continue;
        const m = re.exec(p); if (!m) continue;
        let body = {};
        if (req.method === 'POST') {
          let n = 0; const chunks = [];
          for await (const c of req) { n += c.length; if (n > 5e6) throw new Error('request too large'); chunks.push(c); }
          body = chunks.length ? dec(Buffer.concat(chunks).toString()) : {};
        }
        const out = await fn({ m, body, url, req });
        return send(out?.__code || 200, out?.__code ? out.body : out);
      }
      if (pub && req.method === 'GET') {
        const f = join(pub, p === '/' ? 'index.html' : p.replace(/\.\.+/g, ''));
        if (f.startsWith(pub) && existsSync(f) && statSync(f).isFile()) {
          res.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' });
          return createReadStream(f).pipe(res);
        }
      }
      send(404, { error: 'unknown route' });
    } catch (e) { send(400, { error: String(e.message || e) }); }
  });
  server.listen(port, onListen);
  return { server, emit: (type, data) => { const line = `data: ${enc({ type, data })}\n\n`; for (const c of sse) c.write(line); } };
}
export const status = (code, body) => ({ __code: code, body });

// JSON client with a timeout. Throws {offline:true} when the other side cannot be reached.
export async function call(base, path, body, ms = 8000) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
  try {
    const r = await fetch(base + path, body === undefined ? { signal: ac.signal }
      : { method: 'POST', headers: { 'content-type': 'application/json' }, body: enc(body), signal: ac.signal });
    const x = dec(await r.text());
    if (!r.ok) { const e = new Error(x?.error || `${path}: ${r.status}`); e.code = r.status; e.body = x; throw e; }
    return x;
  } catch (e) {
    if (e.code) throw e;
    const err = new Error(`cannot reach ${base}`); err.offline = true; throw err;
  } finally { clearTimeout(t); }
}
