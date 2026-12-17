// Drives the real browser app (app/public/app.js) inside jsdom against the real server.
// The Web Worker is replaced by the same snarkjs prover running in Node.
import { fileURLToPath } from 'url';
import { JSDOM } from 'jsdom';
import { spawn } from 'child_process';
import { readFileSync, writeFileSync } from 'fs';
import { nodeProve } from '../lib/local.mjs';
const PORT = 8098, BASE = `http://localhost:${PORT}`;
const srv = spawn('node', [fileURLToPath(new URL('../app/server.mjs', import.meta.url))], { env: { ...process.env, PORT } });
await new Promise(r => srv.stdout.once('data', r));
const dom = new JSDOM(readFileSync(new URL('../app/public/index.html', import.meta.url)).toString().replace(/<script.*<\/script>/, ''), { url: BASE + (process.argv[2] || '/'), runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window;
w.fetch = (u, o) => fetch(new URL(u, BASE), o);
w.crypto.getRandomValues = a => globalThis.crypto.getRandomValues(a);
class FakeWorker { constructor() { this.onmessage = null; }
  async postMessage(m) { let data;
    if (m.op === 'warm') data = { id: m.id, ok: true, bytes: 0 };
    else try { const r = await nodeProve(m.name, m.input); data = { id: m.id, ok: true, proof: r.proof, publicSignals: r.publicSignals, ms: r.ms }; }
      catch (e) { data = { id: m.id, ok: false, error: String(e.message || e) }; }
    setTimeout(() => this.onmessage({ data }), 0); } }
w.Worker = FakeWorker;
class FakeES { constructor(u) { this.ctl = new AbortController(); (async () => { const r = await fetch(new URL(u, BASE), { signal: this.ctl.signal }); const dec = new TextDecoder(); let buf = '';
  try { for await (const c of r.body) { buf += dec.decode(c); let i; while ((i = buf.indexOf('\n\n')) >= 0) { const ev = buf.slice(0, i); buf = buf.slice(i + 2); const d = ev.replace(/^data: /, ''); this.onmessage?.({ data: d }); } } } catch {} })(); }
  close() { this.ctl.abort(); } }
w.EventSource = FakeES;
const src = readFileSync(new URL('../app/public/app.js', import.meta.url)).toString();
// run the ESM bundle as a module-less script: strip a trailing export, if any
w.eval(src.replace(/export\s*\{[^}]*\};?\s*(\/\/# sourceMappingURL=.*)?$/, ''));
const sleep = t => new Promise(r => setTimeout(r, t));
const q = s => w.document.querySelector(s);
const waitIdle = async () => { for (let i = 0; i < 400; i++) { await sleep(100); const b = q('#next'); if (b && !/Working/.test(b.textContent) && !q('#reset')?.disabled) return; } throw new Error('timeout'); };
for (let i = 0; i < 100 && !q('#next'); i++) await sleep(100);
await waitIdle();
const out = [];
if (process.argv[3] !== 'none') {
  for (let s = 0; s < 10; s++) { q('#next').click(); await sleep(50); await waitIdle();
    out.push(`STEP ${s + 1}: ${q('.pipe .what')?.textContent.slice(0, 70)} => ${q('.verdict')?.textContent.slice(0, 140)}`); }
  for (const b of [...w.document.querySelectorAll('[data-cheat]')].map(b => b.dataset.cheat)) {
    w.document.querySelector(`[data-cheat="${b}"]`).click(); await sleep(50); await waitIdle();
    const o = w.document.querySelector(`[data-cheat="${b}"]`).parentElement.querySelector('.out');
    out.push(`CHEAT ${b}: ${o?.textContent}`);
  }
}
await sleep(400);
console.log(out.join('\n'));
writeFileSync('/tmp/ui_snapshot.html', '<!doctype html>' + w.document.documentElement.outerHTML);
console.log('header:', q('header.top .counters')?.textContent.replace(/\s+/g, ' '));
console.log('log entries:', w.document.querySelectorAll('.entry').length, 'stopped:', w.document.querySelectorAll('.entry .res.bad').length);
let bad = 0;
if (process.argv[3] !== 'none') {
  out.forEach(l => {
    const m = /^STEP (\d+):.*=> (.*)$/.exec(l);
    if (m) { const stop = /^Stopped/.test(m[2]), want = m[1] === '5' || m[1] === '8'; if (stop !== want) { bad++; console.log('UNEXPECTED', l); } }
    else if (l.startsWith('CHEAT') && !/Stopped/.test(l)) { bad++; console.log('UNEXPECTED', l); }
  });
  console.log(bad ? `${bad} unexpected outcome(s)` : 'UI: all 10 story steps and every cheat behaved as expected');
}
srv.kill(); process.exit(bad ? 1 : 0);
