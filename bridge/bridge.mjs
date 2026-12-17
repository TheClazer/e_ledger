// E-Ledger bridge: sits next to a firm's ERP. It watches the folder the ERP exports GST e-invoice JSON
// into, checks each invoice, and asks the firm's node to prove the sale. The ERP needs no change.
//   node bridge/bridge.mjs --firm mill                (watches var/firms/mill/erp/outbox)
//   node bridge/bridge.mjs --firm mill --watch DIR --node http://localhost:7101
// Outcomes: processed/<file> + <file>.ack.json (IRN, registry entry), failed/<file> + reason,
// or the file stays put and is retried (node busy, lot not on the ledger yet, registry down).
import { fileURLToPath } from 'url';
import { readFileSync, writeFileSync, readdirSync, renameSync, mkdirSync, existsSync, watch } from 'fs';
import { join } from 'path';
import { args, call } from '../lib/sys.mjs';
import { readInvoice } from '../lib/einvoice.mjs';

const A = args(), ROOT = fileURLToPath(new URL('..', import.meta.url));
const CFG = JSON.parse(readFileSync(A.config || join(ROOT, 'demo/firms.json'), 'utf8'));
const F = CFG.firms[A.firm];
if (!F) { console.error(`no firm "${A.firm}"`); process.exit(1); }
const NODE = A.node || `http://localhost:${F.port}`;
const IN = A.watch || join(ROOT, 'var/firms', A.firm, 'erp/outbox');
const DONE = join(IN, '../processed'), FAIL = join(IN, '../failed');
[IN, DONE, FAIL].forEach(d => mkdirSync(d, { recursive: true }));
const log = m => console.log(`[bridge ${A.firm}] ${m}`);
const tries = new Map();

let busy = false;
async function scan() {
  if (busy) return; busy = true;
  try {
    for (const f of readdirSync(IN).filter(f => f.endsWith('.json')).sort()) {
      const file = join(IN, f);
      let inv, r;
      try { inv = JSON.parse(readFileSync(file, 'utf8')); r = readInvoice(inv); }
      catch (e) {
        if (e instanceof SyntaxError && (tries.get(f) || 0) < 3) { tries.set(f, (tries.get(f) || 0) + 1); continue; }   // ERP may still be writing
        fail(f, `not a valid e-invoice: ${e.message}`); continue;
      }
      try {
        log(`${f}: invoice ${r.docNo}, ${r.tonnes} t (HSN ${inv.ItemList[0].HsnCd}), IRN ${r.irn.slice(0, 12)}... -> node`);
        const t0 = Date.now(), job = await call(NODE, '/api/sell', { invoice: inv }, 60000);
        const ack = { invoice: r.docNo, irn: r.irn, job: job.n, status: job.status, registryEntry: job.entry?.n ?? null, reason: job.entry?.reason ?? null, ms: Date.now() - t0 };
        if (job.status === 'rejected') { fail(f, `registry refused the proof: ${ack.reason}`, ack); continue; }
        writeFileSync(join(DONE, f.replace(/\.json$/, '.ack.json')), JSON.stringify(ack, null, 1));
        renameSync(file, join(DONE, f));
        log(`${f}: ${job.status === 'accepted' ? `on the ledger as entry #${ack.registryEntry}` : 'proof built, waiting in the node outbox for the registry'} (${ack.ms} ms)`);
      } catch (e) {
        if (e.offline || e.code === 409) { if (!tries.has(f + ':wait')) { log(`${f}: ${e.offline ? 'node unreachable' : e.message}; will retry`); tries.set(f + ':wait', 1); } continue; }
        fail(f, e.message);
      }
    }
  } finally { busy = false; }
}
function fail(f, reason, extra = {}) {
  writeFileSync(join(FAIL, f.replace(/\.json$/, '.reason.json')), JSON.stringify({ reason, ...extra }, null, 1));
  if (existsSync(join(IN, f))) renameSync(join(IN, f), join(FAIL, f));
  log(`${f}: FAILED: ${reason}`);
}

log(`watching ${IN} for e-invoice JSON, node ${NODE}`);
watch(IN, () => setTimeout(scan, 150));
setInterval(scan, 1500);
scan();
