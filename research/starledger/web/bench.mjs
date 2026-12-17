// Verify-time benchmark: long chains and big ledgers, built with the honest API.
import fs from 'fs';
import { Ledger } from './core/ledger.js';
import { sha256 } from './core/sha256.js';
import { createHash } from 'crypto';
const out = {};
function chain(depth) {   // mill -> depth processors in a row -> buyer
  const L = new Ledger();
  L.addPlant({ reg: 'M', name: 'Mill', gei: 2.27, annualOutput: 1e9, gstin: 'X', stcd: '24', pool: true });
  for (let i = 0; i < depth; i++) L.addPlant({ reg: 'P' + i, name: 'P' + i, gei: 0.1, annualOutput: 0, gstin: 'X', stcd: '27', pool: false });
  L.addPlant({ reg: 'B', name: 'B', gei: 0, annualOutput: 0, gstin: 'X', stcd: '27', pool: false });
  let lot = L.makeFromPool('M', 'HR coil', 1000, 1.9), owner = 'M';
  for (let i = 0; i < depth; i++) { const s = L.invoice(lot.id, 'P' + i, lot.t); [lot] = L.process('P' + i, [{ lot: s.lot.id, t: lot.t }], [{ product: 'CR coil', t: lot.t * 0.99 }]); }
  const s = L.invoice(lot.id, 'B', lot.t); return { L, inv: s.inv };
}
function wide(nLots) {   // many independent lots from 5 mills through 20 processors
  const L = new Ledger(); const M = [], P = [];
  for (let i = 0; i < 5; i++) M.push(L.addPlant({ reg: 'M' + i, name: 'M' + i, gei: 2.2 + 0.2 * i, annualOutput: 1e9, gstin: 'X', stcd: '24', pool: true }));
  for (let i = 0; i < 20; i++) P.push(L.addPlant({ reg: 'P' + i, name: 'P' + i, gei: 0.15, annualOutput: 0, gstin: 'X', stcd: '27', pool: false }));
  L.addPlant({ reg: 'B', name: 'B', gei: 0, annualOutput: 0, gstin: 'X', stcd: '27', pool: false });
  let last;
  while (L.lots.size < nLots) {
    const m = M[L.lots.size % 5], p = P[L.lots.size % 20];
    const a = L.makeFromPool(m, 'HR coil', 100, L.lots.size % 3 ? null : 1.8);
    const s = L.invoice(a.id, p, 100); const [o] = L.process(p, [{ lot: s.lot.id, t: 100 }], [{ product: 'GI coil', t: 95 }]);
    last = L.invoice(o.id, 'B', 95).inv;
  }
  return { L, inv: last };
}
const time = (f, n = 5) => { const t0 = performance.now(); let r; for (let i = 0; i < n; i++) r = f(); return { ms: (performance.now() - t0) / n, r }; };
out.chain = [];
for (const d of [1, 5, 10, 25, 50, 100]) {
  const { L, inv } = chain(d); const X = L.index();
  const v = time(() => L.verifyInvoice(inv, X), 20);
  out.chain.push({ depth: d, lots: L.lots.size, verify_ms: +v.ms.toFixed(3), ok: v.r.ok });
}
out.wide = [];
for (const n of [1e3, 1e4, 1e5]) {
  const t0 = performance.now(); const { L, inv } = wide(n); const build = performance.now() - t0;
  const ix = time(() => L.index(), 3); const X = ix.r;
  const v = time(() => L.verifyInvoice(inv, X), 10);
  const a = time(() => L.audit(), 1);
  out.wide.push({ lots: L.lots.size, invoices: L.invoices.size, build_s: +(build / 1000).toFixed(2), index_ms: +ix.ms.toFixed(1),
    verify_one_invoice_ms: +v.ms.toFixed(3), full_audit_s: +(a.ms / 1000).toFixed(2), audit_issues: a.r.length });
}
// own SHA-256 vs Node's built-in, per hash
const msg = 'x'.repeat(300);
const own = time(() => { for (let i = 0; i < 2000; i++) sha256(msg + i); }, 3).ms / 2000;
const nat = time(() => { for (let i = 0; i < 2000; i++) createHash('sha256').update(msg + i).digest('hex'); }, 3).ms / 2000;
out.sha256_us_per_300B = { ours: +(own * 1000).toFixed(2), node_crypto: +(nat * 1000).toFixed(2) };
// size added to an e-invoice by the carbon fields
const { inv } = chain(1); const it = inv.ItemList[0];
const withA = JSON.stringify(inv).length; const noA = JSON.stringify({ ...inv, ItemList: [{ ...it, AttribDtls: undefined, BchDtls: undefined }] }).length;
out.invoice_bytes = { with_carbon_fields: withA, without: noA, added: withA - noA, longest_attr_val: Math.max(...it.AttribDtls.map(a => a.Val.length)) };
console.log(JSON.stringify(out, null, 1));
fs.writeFileSync(new URL('../results/bench.json', import.meta.url), JSON.stringify(out, null, 1));
