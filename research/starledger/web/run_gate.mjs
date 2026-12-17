// Measures the proposed IRP-side rule (core/gate.js) on the fuzz networks.
// Honest: every invoice of 300 networks, plus one slag invoice (HSN 2618, no fields) per mill.
// Dishonest: a mill moves green lots, then sells the rest without the carbon fields, in five ways.
import fs from 'fs';
import { buildNetwork, closeIssues, closeYear } from './core/fuzz.js';
import { ATTACKS } from './core/attacks.js';
import { irpGate, registryOf } from './core/gate.js';
import { ATTR } from './core/ledger.js';
const rows = JSON.parse(fs.readFileSync(new URL('./data/plants.json', import.meta.url)));
const N = +process.argv[2] || 300;

function plain(L, from, to, t, { sup = 'B2B', hsn = '72142090', copy = null, bch = null } = {}) {
  const S = L.plants.get(from), B = L.plants.get(to);
  return { Version: '1.1', TranDtls: { TaxSch: 'GST', SupTyp: sup, RegRev: 'N' },
    SellerDtls: { Gstin: S.gstin }, BuyerDtls: { Gstin: sup === 'B2C' ? 'URP' : B.gstin },
    ItemList: [{ SlNo: '1', IsServc: 'N', PrdDesc: 'steel', HsnCd: hsn, Qty: t, Unit: 'MTS',
      ...(bch ? { BchDtls: { Nm: bch } } : {}), ...(copy ? { AttribDtls: copy } : {}) }] };
}

const honest = { runs: 0, invoices: 0, flagged: 0, slag: 0, slagFlagged: 0, ms: 0 };
for (let s = 1; s <= N; s++) {
  const { L, M, T } = buildNetwork(rows, s); const R = registryOf(L); honest.runs++;
  const t0 = performance.now();
  for (const { inv } of L.invoices.values()) { honest.invoices++; if (!irpGate(inv, R).ok) honest.flagged++; }
  honest.ms += performance.now() - t0;
  for (const m of M) { honest.slag++; if (!irpGate(plain(L, m, T[0], 100, { hsn: '26180000' }), R).ok) honest.slagFlagged++; }
}

const ways = {
  b2b_bare:      { label: 'Rest sold on a B2B e-invoice, no carbon fields', mk: (L, c) => plain(L, c.mill, c.trader, c.t) },
  b2b_pipe_ch72: { label: 'Same, billed as pipes (HSN 7306) against a chapter-72-only rule', mk: (L, c) => plain(L, c.mill, c.trader, c.t, { hsn: '73069019' }), list: ['72'] },
  b2b_pipe_full: { label: 'Same, billed as pipes (HSN 7306) against the full heading list', mk: (L, c) => plain(L, c.mill, c.trader, c.t, { hsn: '73069019' }) },
  b2b_borrowed:  { label: 'Fields copied from another seller\'s real lot', mk: (L, c) => plain(L, c.mill, c.trader, c.t, { copy: c.other.attr, bch: c.other.id }) },
  b2b_invented:  { label: 'Fields filled with a lot that is not in the log', mk: (L, c) => plain(L, c.mill, c.trader, c.t, { copy: c.other.attr, bch: 'L-NOT-THERE' }) },
  b2c:           { label: 'Rest sold to unregistered buyers (B2C, not e-invoiced)', mk: (L, c) => plain(L, c.mill, c.trader, c.t, { sup: 'B2C' }) },
  slag_misclass: { label: 'Rest billed as slag (HSN 2618)', mk: (L, c) => plain(L, c.mill, c.trader, c.t, { hsn: '26180000' }) },
};
const res = {};
for (const [name, W] of Object.entries(ways)) {
  const r = res[name] = { label: W.label, runs: 0, gate: 0, yearClose: 0, either: 0 };
  for (let s = 1; s <= N; s++) {
    const net = buildNetwork(rows, 1000 + s, { close: false }); const { L, M, T, B } = net;
    const ok = M.filter(m => L.poolOf(m).tonnes - L.poolOf(m).usedT > 600); if (!ok.length || !T.length) continue;
    const mill = ok[s % ok.length];
    const q = L.poolOf(mill); const before = q.tonnes - q.usedT;
    ATTACKS.offledger.run(L, { mill, buyer: B[0] });                 // green lots handed out first
    closeYear(net, mill);                                             // everyone else closes honestly
    const R = registryOf(L);
    const other = [...L.invoices.values()].find(x => x.inv.SellerDtls.Gstin !== L.plants.get(mill).gstin);
    const ctx = { mill, trader: T[0], t: q.tonnes - q.usedT,
      other: { id: other.inv.ItemList[0].BchDtls.Nm, attr: other.inv.ItemList[0].AttribDtls } };
    const inv = W.mk(L, ctx); r.runs++;
    const g = !irpGate(inv, R, W.list ? { hsnList: W.list } : {}).ok;
    const y = closeIssues(L).some(i => i.code === 'YEAR');
    r.gate += g; r.yearClose += y; r.either += g || y;
    void before;
  }
}
const out = { generated: new Date().toISOString().slice(0, 10), networks: N, honest: { ...honest, usPerInvoice: +(1000 * honest.ms / honest.invoices).toFixed(2) }, cheats: res };
delete out.honest.ms;
fs.mkdirSync(new URL('../results/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('../results/gate_sim.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
