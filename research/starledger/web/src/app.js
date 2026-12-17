import plants from '../data/plants.json';
import results from '../data/results.json';
import { flatChain, importChain, BUYER } from '../core/scenario.js';
import { ATTACKS } from '../core/attacks.js';
import { starOf, starText, ATTR, THRESH, UNDECIDED } from '../core/ledger.js';
import { closeIssues } from '../core/fuzz.js';
import gscRows from '../data/gsc.json';
import { Ledger } from '../core/ledger.js';
import { loadCerts, addCertPools, placeOrder, remaining } from '../core/certs.js';
import { makeIrpKey, signInvoice, verifySigned, diffFields } from '../core/irp.js';
import { acceptBatch, demoBatch, tierCheck } from '../core/acceptance.js';
import { BUYER2 } from '../core/scenario.js';
import renewal from '../data/renewal_tmt.json';
import renewalStats from '../data/renewal_stats.json';
import { addExtensions, deliver, settleAll } from '../core/extension.js';
import { Log, disclose, checkBundle } from '../core/disclose.js';
import { irpGate, registryOf } from '../core/gate.js';
import { creditNote } from '../core/returns.js';
import scaleRun from '../../results/scale_550000.json';
import mixRun from '../../results/mixing.json';
import aluRun from '../../results/aluminium_chains.json';
import robRun from '../../results/robustness.json';
import impRun from '../../results/imports.json';
import scrapRun from '../../results/scrap.json';
import depthRun from '../../results/depth.json';
import credRun from '../../results/credits.json';
import yeRun from '../../results/yearend.json';
const irpKey = makeIrpKey().catch(() => null);
let curJwt = null;

const $ = s => document.querySelector(s);
const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) (k === 'class' ? (e.className = v) : k === 'html' ? (e.innerHTML = v) : e.setAttribute(k, v));
  for (const k of kids) e.append(k); return e; };
const f2 = x => x.toFixed(2), f3 = x => x.toFixed(3);
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

// ---------------------------------------------------------------- hero strip
function strip() {
  const S = results.hero.steps, total = S[0].Mt, fig = $('#strip');
  const bar = el('div', { class: 'bar' });
  const parts = S.slice(1);
  const segs = parts.map(p => { const d = el('div', { class: 'seg start' }); d.style.flexGrow = Math.abs(p.Mt); bar.append(d); return d; });
  fig.append(el('div', { class: 'total', html: `<b>${total.toFixed(2)} Mt</b> from 17 units whose gazette intensity is under 1.6 t CO2e per tonne` }), bar);
  const keys = el('div', { class: 'keys' });
  parts.forEach(p => keys.append(el('div', { class: `key ${p.kind}`, html: `<b>${Math.abs(p.Mt).toFixed(2)} Mt</b>${esc(p.label)}, ${p.units} unit${p.units > 1 ? 's' : ''}${p.note ? `<small>${esc(p.note)}</small>` : ''}` })));
  fig.append(keys);
  const go = () => parts.forEach((p, i) => setTimeout(() => { segs[i].className = `seg ${p.kind}`; }, 350 + i * 420));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) parts.forEach((p, i) => (segs[i].className = `seg ${p.kind}`));
  else new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { go(); o.disconnect(); } }).observe(fig);
}

// ---------------------------------------------------------------- live chain
let S = null;
function opts() { const c = $('#certI').value; return { certify: c === 'none' ? null : +c, yieldF: +$('#yield').value }; }
function node(who, name, I, extra, math) {
  const s = starOf(I);
  return el('div', { class: 'node' },
    el('div', { class: 'who' }, who), el('div', { class: 'name' }, name),
    el('div', { class: 'I', html: `${f3(I)}<span>t CO2e per t</span>` }),
    el('span', { class: `star s${s}` }, extra ?? starText(s)),
    el('div', { class: 'math', html: math }));
}
function runImport(verified) {
  const yieldF = opts().yieldF, T = importChain(plants, { verified, yieldF }), { L, galv } = T, G = L.plants.get(galv);
  const flow = $('#flow'); flow.innerHTML = '';
  const und = !verified;
  const n3 = node('What the galvanised coil really carries', 'GI coil sold to the buyer', T.gi.I, und ? 'Undecided' : null,
    `${f3(G.gei)} own + ${yieldF.toFixed(2)} × ${f3(T.I)} coil = <b>${f3(T.gi.I)}</b>`);
  if (und) n3.querySelector('.star').className = 'star und';
  flow.append(
    node('Imported hot-rolled coil', '1,000 t on customs bill of entry BE-DEMO-0001', T.I, verified ? 'Foreign figure: verified' : 'Foreign figure: declared only',
      `The bill of entry names Khopoli as importer and caps the tonnes. 1.90 t/t is an illustrative figure, not a real supplier's.`),
    node('Coating line, imports its coil', `${G.name}`, G.gei, 'Gazette read alone: 5-star', `What the gazette shows for Khopoli: its own furnaces and power only.`),
    n3);
  const v = L.verifyInvoice(T.sale.inv), s = starOf(v.I), vd = $('#verdict');
  const field = T.sale.inv.ItemList[0].AttribDtls.find(a => a.Nm === ATTR.STAR).Val;
  vd.className = `verdict ${und ? '' : s ? 'ok' : 'no'}`;
  vd.innerHTML = und
    ? `<p><b>Buyer's check: the record is consistent at ${f3(v.I)} t/t, and the star is undecided.</b></p>
       <p>The invoice's star field reads "${esc(field)}". The carbon is counted, but no rating rests on a figure nobody checked. A seller writing a star here is refused at purchase.</p>`
    : `<p><b>Buyer's check: the record is consistent, and this coil is ${starText(s)} at ${f3(v.I)} t/t.</b></p>
       <p>The rating rests on the foreign mill's verified figure, and the record says so. More tonnes than the bill of entry holds, or someone else's bill, are refused.</p>`;
  const j = JSON.stringify(T.sale.inv, null, 2);
  $('#invjson').innerHTML = esc(j).replace(/("(?:BchDtls|AttribDtls|Nm|Val|Irn)")/g, '<span class="hl">$1</span>');
}
function runChain() {
  const src = $('#src').value; $('#certI').disabled = src !== 'dom';
  if (src !== 'dom') return runImport(src === 'impV');
  S = flatChain(plants, opts());
  const { L, mill, galv } = S, M = L.plants.get(mill), G = L.plants.get(galv);
  const yieldF = opts().yieldF;
  const flow = $('#flow'); flow.innerHTML = '';
  flow.append(
    node('Steel mill, makes its own iron', `${M.name}, Hazira`, S.hrGreen.I, `Certified lot: ${starText(starOf(S.hrGreen.I))}`,
      `Gazette plant average ${f3(M.gei)}. Every other coil from Hazira now carries <b>${f3(L.shadow(mill))}</b> so the plant total still adds up.`),
    node('Coating line, buys its coil', `${G.name}`, G.gei, 'Gazette read alone: 5-star',
      `What the gazette shows for Khopoli: its own furnaces and power only.`),
    node('What the galvanised coil really carries', 'GI coil sold to the buyer', S.giG.I, null,
      `${f3(G.gei)} own + ${yieldF.toFixed(2)} × ${f3(S.hrGreen.I)} coil = <b>${f3(S.giG.I)}</b>`));
  const v = L.verifyInvoice(S.sale.inv), s = starOf(v.I);
  const vd = $('#verdict');
  vd.className = `verdict ${s ? 'ok' : 'no'}`;
  vd.innerHTML = `<p><b>Buyer's check: the record is consistent, and this coil is ${starText(s)} at ${f3(v.I)} t/t.</b></p>
    <p>${s ? `It can be bought as ${starText(s)} steel.` : `It cannot be bought as green steel. Rated on Khopoli's gazette number alone, it would have passed as 5-star.`} The check walked ${v.path.length} records back to Hazira's yearly total.</p>`;
  const j = JSON.stringify(S.sale.inv, null, 2);
  $('#invjson').innerHTML = esc(j).replace(/("(?:BchDtls|AttribDtls|Nm|Val|Irn)")/g, '<span class="hl">$1</span>');
}

// ---------------------------------------------------------------- attacks
const WORDS = { CLAIM: 'Number on the invoice differs from the chain', STAR: 'Star on the invoice differs from the chain', MASS: 'More tonnes sold than exist',
  POOL: "Mill's lots no longer add up to its verified total", HASH: 'A record was changed after it was signed', SIG: 'The invoice no longer matches the signed copy',
  CARBON: "Carbon disappeared inside a plant", ROOT: 'A unit that makes no iron issued fresh steel', UNKNOWN: 'A cited input is not in the record', YEAR: 'Year close: steel missing from the record' };
function attackButtons() {
  const g = $('#attackGrid');
  for (const [k, A] of Object.entries(ATTACKS)) {
    const b = el('button', { 'aria-pressed': 'false', 'data-k': k }, A.label);
    b.addEventListener('click', () => { g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); runAttack(k); });
    g.append(b);
  }
}
function runAttack(k) {
  const T = flatChain(plants, { certify: 1.5, yieldF: 1.05 }), { L } = T, A = ATTACKS[k];
  const ctx = { buyer: 'BUYER-2', mill: T.mill, proc: T.galv };
  if (k === 'claim') ctx.lot = T.giP.id;
  if (k === 'double') ctx.lot = T.giG.id;
  if (k === 'own') ctx.lot = T.s2.lot.id;
  if (['edit', 'rewrite', 'resign'].includes(k)) ctx.lot = T.hrGreen.id;
  const out = A.run(L, ctx);
  const inv = out.inv || T.sale.inv;
  const v = L.verifyInvoice(inv);
  const year = k === 'offledger' ? closeIssues(L).filter(i => i.msg.startsWith(L.plants.get(T.mill).name)) : [];
  const box = $('#attackOut'); box.innerHTML = '';
  const claimed = `${inv.ItemList[0].AttribDtls.find(a => a.Nm === ATTR.STAR).Val} at ${(+inv.ItemList[0].AttribDtls.find(a => a.Nm === ATTR.I).Val).toFixed(3)} t/t`;
  if (!v.ok) {
    box.append(el('p', { class: 'head caught' }, `Caught at purchase. The invoice says ${claimed}; the buyer's check refuses it.`));
    const ul = el('ul'); v.issues.forEach(i => ul.append(el('li', { html: `<b>${esc(WORDS[i.code] || i.code)}.</b> ${esc(i.msg)}` }))); box.append(ul);
  } else if (year.length) {
    box.append(el('p', { class: 'head missed' }, `Passes at purchase as ${claimed}. Caught at year close.`));
    box.append(el('p', {}, 'Every record is consistent, so the buyer cannot see it. The mill handed out half its year at 1.55 t/t and never put the rest on the record.'));
    const ul = el('ul'); year.forEach(i => ul.append(el('li', { html: `<b>${WORDS.YEAR}.</b> ${esc(i.msg)}` }))); box.append(ul);
    const M = L.plants.get(T.mill), q = L.poolOf(T.mill), rest = q.tonnes - q.usedT, R = registryOf(L);
    const bare = sup => ({ TranDtls: { SupTyp: sup }, SellerDtls: { Gstin: M.gstin }, ItemList: [{ SlNo: '1', HsnCd: '72085100', Qty: rest }] });
    const g = irpGate(bare('B2B'), R), c = irpGate(bare('B2C'), R);
    box.append(el('p', { class: 'hint' }, `Where the hidden ${Math.round(rest).toLocaleString('en-IN')} t could go. ` +
      `On a B2B e-invoice without the carbon fields: ${g.ok ? 'passes' : 'stopped by the IRP rule we propose, at the invoice'}${g.ok ? '' : ` ("${g.issues[0].msg}")`}. ` +
      `Sold to unregistered buyers (B2C): ${c.reported ? 'reported' : 'never e-invoiced, so only the year-end output report shows it'}.`));
  } else box.append(el('p', { class: 'head' }, 'Not caught.'));
}

// ---------------------------------------------------------------- plant table
const ROLE = { flat_processor: 'Coats or cold-rolls bought hot-rolled coil', flat_processor_stainless: 'Finishes bought stainless coil',
  melt_bought_inputs: 'Melts bought scrap, DRI or alloys', rolling_processor: 'Rolls bought billets', intermediate_dri: 'Makes DRI for a sister plant' };
const FLAT = Object.fromEntries(results.flat.filter(r => r.year === 'baseline').map(r => [r.unit, r]));
function table() {
  const tb = $('#tbl tbody'), q = $('#q').value.toLowerCase(), rf = $('#roleF').value;
  const rows = plants.filter(p => {
    const buys = p.role && p.role !== 'makes_own_iron_or_unclassified';
    if (rf === 'buy' && !buys) return false;
    if (rf === 'five' && !(p.baseline_gei_tco2e_per_t < THRESH.five)) return false;
    return !q || `${p.name} ${p.district} ${p.state}`.toLowerCase().includes(q);
  });
  tb.innerHTML = '';
  for (const p of rows) {
    const g = p.baseline_gei_tco2e_per_t, s = starOf(g), buys = p.role && p.role !== 'makes_own_iron_or_unclassified';
    const fl = FLAT[p.name];
    const allow = th => buys ? (fl ? f2(th === 'three' ? fl.max_input_for_3star : fl.max_input_for_5star) : f2(Math.max(0, (THRESH[th] - g) / 1.05))) : '';
    tb.append(el('tr', { class: buys ? 'buy' : '' },
      el('td', { html: `${esc(p.name || p.registration)}<small>${esc(p.district || '')}</small>` }), el('td', {}, p.state),
      el('td', { class: 'n' }, (p.baseline_output_t / 1e6).toFixed(2)), el('td', { class: 'n' }, f3(g)),
      el('td', { html: `<span class="pill s${s}">${starText(s)}</span>` }),
      el('td', {}, buys ? ROLE[p.role] : 'Makes its own iron, or not yet classified'),
      el('td', { class: 'n' }, allow('three')), el('td', { class: 'n' }, allow('five'))));
  }
  $('#count').textContent = `${rows.length} of ${plants.length} units`;
}

// ---------------------------------------------------------------- pools and evidence
function shadow() {
  const box = $('#shadow'), max = 4.5;
  for (const r of results.shadow) {
    const bars = el('div', { class: 'bars' });
    const red = el('div', { class: 'r' }); red.style.width = `${(r['rest_if_25pct_at_1.6'] / max) * 100}%`;
    const g = el('div', { class: 'g' }); g.style.width = `${(r.gei / max) * 100}%`;
    bars.append(red, g, el('span', { class: 'lab' }, `${f2(r.gei)} → ${f2(r['rest_if_25pct_at_1.6'])}`));
    box.append(el('div', { class: 'srow' }, el('div', {}, `${r.name}, ${r.district}`), bars));
  }
  box.append(el('p', { class: 'slegend', html: '<i style="background:var(--coil)"></i>Gazette plant average &nbsp; <i style="background:var(--bad)"></i>What the other three quarters must then carry, t CO2e per t' }));
}
function evidence() {
  const ev = $('#ev'), B = results.bench, F = results.fuzz;
  if (F) {
    const t = el('table'); t.append(el('tr', {}, el('th', {}, 'Cheat'), el('th', { class: 'n' }, 'Caught by audit'), el('th', { class: 'n' }, 'Caught by the buyer')));
    for (const a of Object.values(F.attacks)) t.append(el('tr', {}, el('td', {}, a.label), el('td', { class: 'n' }, `${a.audit}/${a.runs}`), el('td', { class: 'n' }, `${a.buyer}/${a.runs}`)));
    ev.append(el('div', {}, el('h3', {}, `${F.honest.runs} random supply networks on real plants`),
      el('p', {}, `${F.honest.lots.toLocaleString()} honest lots and ${F.honest.invoices.toLocaleString()} invoices: ${F.honest.falseAudit} false alarms. Then one cheat per network:`), t));
  }
  const t2 = el('table'); t2.append(el('tr', {}, el('th', { class: 'n' }, 'Lots'), el('th', { class: 'n' }, 'Check one invoice, ms'), el('th', { class: 'n' }, 'Audit everything, s')));
  for (const w of B.wide) t2.append(el('tr', {}, el('td', { class: 'n' }, w.lots.toLocaleString()), el('td', { class: 'n' }, w.verify_one_invoice_ms), el('td', { class: 'n' }, w.full_audit_s)));
  const deep = B.chain.at(-1);
  ev.append(el('div', {}, el('h3', {}, 'Speed, in a browser-grade JavaScript engine'), t2,
    el('p', {}, `A chain 100 processors deep checks in ${deep.verify_ms} ms. The carbon fields add ${B.invoice_bytes.added} bytes to an e-invoice; the longest value is ${B.invoice_bytes.longest_attr_val} characters, inside the schema's 100.`)));
  const S = scaleRun, M = mixRun, A = aluRun, R = robRun['e=0.1'];
  const t3 = el('table'); t3.append(el('tr', {}, el('th', {}, 'Test'), el('th', {}, 'Result')));
  const rows = [
    [`One month of India's steel invoices (${S.invoices.toLocaleString()})`, `recorded in ${Math.round(S.recordSeconds)} s; a buyer's check ${S.msPerCheck} ms; full audit ${(S.fullAuditSeconds / 60).toFixed(1)} min; ${S.auditIssues} false alarms; one core`],
    [`Coil from two mills mixed in ${M.batches} coating batches`, `carbon conserved in every batch; overclaims, negative remainders and reused coil each refused ${M.overclaimRefused}/${M.tries}`],
    [`Aluminium rolling, ${A.chains} smelter-to-roller chains, same code`, `${A.honestPass}/${A.chains} honest chains pass; a roller writing its own listed number refused ${A.claimCaught}/${A.chains}`],
    ['Coil imported on a customs bill of entry', `verified foreign value: ${impRun.verified.star}; declared only: star left undecided; ${impRun.cheatsCaught}/${impRun.cheatsTried} bill-of-entry cheats refused`],
    ['Melt shop charged with recorded scrap (self-invoices get an IRN from 1 Jan 2027)', `${f3(scrapRun.melt.I)} t/t, ${starText(starOf(scrapRun.melt.I))}; ${scrapRun.cheatsCaught}/${scrapRun.cheatsTried} scrap-document cheats refused`],
    [`Chain ${depthRun.rows.at(-1).tiers} tiers deep, every step a 3-way mixed batch`, `${depthRun.rows.at(-1).recordsWalked} records walked in ${Math.round(depthRun.rows.at(-1).msFullInvoiceCheck)} ms; cost grows in a straight line`],
    ['Mill also sells its CCTS carbon credits (optional rule, achieved value assumed)', `plain steel goes from ${f3(credRun.achieved)} to ${f3(credRun.allSold.shadow)}, so the cut counts once; credits sold after the steel are caught at replay`],
    ['Coil still in the yard at year end', `recorded as the mill's own stock, the year closes clean; it is sold and coated next year at ${f3(yeRun.stock.giI)}`],
    ['Every gazette number off by up to 10% (10,000 draws)', `no coater reaches 3-star; confirmable 5-star at most ${R.confirmable_5star_Mt_max} Mt; missing carbon moves ${Math.round((1 - R.missing_carbon_vs_baseline_p5_p95[0]) * 100)}% either way`],
  ];
  for (const [k, v] of rows) t3.append(el('tr', {}, el('td', {}, k), el('td', {}, v)));
  ev.append(el('div', {}, el('h3', {}, 'Stress tests'), t3, el('p', { class: 'source' }, 'Scripts: web/scale.mjs, web/test_mixing.mjs, web/test_aluminium.mjs, web/test_imports.mjs, web/test_scrap.mjs, web/bench_depth.mjs, web/test_credits.mjs, web/test_yearend.mjs, robustness.py. Timings from one core of a cloud machine; they vary by machine.')));
}

function cbam() {
  const box = $('#cbamRows'), rows = results.cbam.filter(r => r.year === 2026), max = 6.2;
  for (const r of rows) {
    const bar = (v, cls) => { const d = el('div', { class: `cb ${cls}` }); d.style.width = `${(v / max) * 100}%`; d.append(el('span', {}, v.toFixed(2))); return d; };
    box.append(el('div', { class: 'crow' },
      el('div', { class: 'cname', html: `${esc(r.unit)}<small>coil from a mill at ${f2(r.supplier_gei)} t/t</small>` }),
      el('div', { class: 'cbars' }, bar(r.E_precursor_default, 'def'), bar(r.E_invoice_carried, 'car')),
      el('div', { class: 'csave', html: `<b>EUR ${Math.round(r.save_vs_precursor_default_eur_t)}</b> less per tonne` })));
  }
  box.append(el('p', { class: 'slegend', html: '<i style="background:var(--line)"></i>Coil at India default value &nbsp; <i style="background:var(--coil)"></i>Coil value carried on the invoice, t CO2e per t of coated steel' }));
}

// Green procurement desk on the real certificate register
const CERTS = loadCerts(gscRows), nf = x => Math.round(x).toLocaleString('en-IN');
let DL, lastDraw = null, orderN = 0;
function deskReset() {
  DL = new Ledger(); addCertPools(DL, CERTS); DL.addPlant(BUYER); lastDraw = null; orderN = 0;
  $('#orderOut').innerHTML = '<p class="hint">No order yet.</p>'; $('#cheatOut').innerHTML = ''; $('#invJ').value = ''; $('#invOut').innerHTML = ''; curJwt = null; $('#invSig').textContent = 'none yet'; regTable();
}
function regTable(drawn = new Set()) {
  const fam = $('#oFam').value, tb = $('#regT tbody'); tb.innerHTML = '';
  for (const c of CERTS.filter(c => c.family === fam).sort((a, b) => a.I - b.I)) {
    const tr = el('tr', drawn.has(c.id) ? { class: 'drawn' } : {});
    tr.innerHTML = `<td>${esc(c.unit)}<br><small>${esc(c.state)}</small></td><td>${esc(c.product)}</td><td class="n">${f3(c.I)}</td><td>${starText(c.starCalc)}</td><td class="n">${nf(c.qty)}</td><td class="n">${nf(remaining(DL, c.id))}</td>`;
    tb.append(tr);
  }
}
function deskOrder() {
  const o = placeOrder(DL, CERTS, { family: $('#oFam').value, minStar: +$('#oStar').value, tonnes: +$('#oT').value,
    state: $('#oState').value || null, buyer: BUYER.reg, maxPerSupplier: +$('#oMax').value || Infinity });
  orderN++;
  const out = $('#orderOut'); out.innerHTML = '';
  if (!o.lines.length) { out.append(el('p', { class: 'sum' }, 'Nothing left on the register at that star for this product.')); regTable(); return; }
  out.append(el('p', { class: 'sum' }, `Order ${orderN}: ${nf(o.filled)} t from ${o.lines.length} certificate${o.lines.length > 1 ? 's' : ''}, average ${f3(o.I)} t/t` + (o.short > 0 ? `. ${nf(o.short)} t could not be filled.` : '.')));
  const X = DL.index();
  const t = el('table'); t.innerHTML = '<thead><tr><th>Supplier</th><th class="n">Tonnes</th><th class="n">t/t</th><th>Star</th><th>Invoice IRN</th><th>Buyer check</th></tr></thead>';
  const tb = el('tbody');
  for (const l of o.lines) {
    const v = DL.verifyInvoice(l.inv, X);
    const tr = el('tr'); tr.innerHTML = `<td>${esc(l.cert.unit)}<br><small>${esc(l.cert.id)}</small></td><td class="n">${nf(l.t)}</td><td class="n">${f3(l.cert.I)}</td><td>${starText(l.cert.starCalc)}</td><td><code>${l.irn.slice(0, 12)}</code></td><td class="${v.ok ? 'ok' : 'bad'}">${v.ok ? 'Passes' : esc(v.issues[0].msg)}</td>`;
    tb.append(tr);
  }
  t.append(tb); out.append(el('div', { class: 'tablewrap short' }, t));
  lastDraw = o.lines[o.lines.length - 1].cert;
  $('#invJ').value = JSON.stringify(o.lines[0].inv, null, 2); $('#invOut').innerHTML = '';
  curJwt = null; $('#invSig').textContent = 'signing...';
  const inv0 = o.lines[0].inv;
  irpKey.then(k => k ? signInvoice(k, inv0) : null).then(j => { curJwt = j; $('#invSig').textContent = j ? j.slice(0, 40) + '... (' + j.length + ' characters)' : 'not available in this browser'; });
  regTable(new Set(o.lines.map(l => l.cert.id)));
}
function deskCheat() {
  const box = $('#cheatOut'); box.innerHTML = '';
  if (!lastDraw) { box.append(el('p', { class: 'hint' }, 'Place an order first.')); return; }
  const c = lastDraw, q = DL.poolOf(c.id), t = remaining(DL, c.id) + 5000;
  const ev = { n: ++DL.evN, id: DL.id('EV'), kind: 'pool', reg: c.id, ownC: c.I * t, inputs: [], outputs: [] };
  q.usedT += t; q.usedC += c.I * t;
  const lot = DL._lot({ id: DL.id('L'), producer: c.id, owner: c.id, product: c.product, t, I: c.I, basis: 'pool-shadow', event: ev.id, parents: [] });
  ev.outputs.push({ lot: lot.id, t, I: c.I }); DL.events.set(ev.id, ev);
  const s = DL.invoice(lot.id, BUYER.reg, t);
  const v = DL.verifyInvoice(s.inv);
  box.append(el('p', { class: 'sum' }, `${c.unit} invoices ${nf(t)} t of ${c.product} as ${starText(c.starCalc)}.`));
  box.append(el('p', { class: v.ok ? 'ok' : 'bad' }, v.ok ? 'The buyer check passes.' : 'The buyer check refuses it:'));
  const ul = el('ul'); v.issues.forEach(i => ul.append(el('li', {}, i.msg))); box.append(ul);
  box.append(el('p', { class: 'hint' }, 'Start the register again to clear this.'));
  regTable(new Set([c.id]));
}
async function invCheck() {
  const box = $('#invOut'); box.innerHTML = ''; let inv;
  try { inv = JSON.parse($('#invJ').value); } catch (e) { box.append(el('p', { class: 'bad' }, 'That is not valid JSON, so no buyer system would accept it.')); box.dataset.done = '1'; return; }
  if (!inv || !inv.ItemList || !inv.ItemList[0]) { box.append(el('p', { class: 'bad' }, 'There is no item line in this invoice.')); box.dataset.done = '1'; return; }
  const k = await irpKey;
  if (k && curJwt) {
    const s = await verifySigned(k, curJwt);
    const d = s.valid ? diffFields(s.data, inv) : [];
    if (!s.valid) box.append(el('p', { class: 'bad' }, 'The IRP signature itself does not verify.'));
    else if (d.length) {
      box.append(el('p', { class: 'bad' }, 'The IRP signature (RS256) is valid, but it covers a different invoice from this one:'));
      const ul = el('ul'); d.forEach(x => ul.append(el('li', {}, `${x.path}: signed ${JSON.stringify(x.signed)}, shown ${JSON.stringify(x.shown)}`))); box.append(ul);
    } else box.append(el('p', { class: 'ok' }, 'IRP signature (RS256, test key) verifies and covers exactly this invoice.'));
  }
  const v = DL.verifyInvoice(inv);
  box.append(el('p', { class: v.ok ? 'ok' : 'bad' }, v.ok
    ? `Passes. ${v.path.length} lot${v.path.length > 1 ? 's' : ''} traced back to the certificate, ${f3(v.I)} t/t, ${starText(v.star)}.`
    : 'The buyer check refuses it:'));
  if (!v.ok) { const ul = el('ul'); v.issues.forEach(i => ul.append(el('li', {}, i.msg))); box.append(ul); }
  if (DL.invoices.has(inv.Irn)) {   // what a buyer would actually be handed: its own path, with proofs
    const log = new Log().sync(DL), b = disclose(DL, log, inv.Irn); b.inv = inv;
    const G = new Map([...DL.plants].map(([k, p]) => [k, { gei: p.gei, pool: !!p.pool, name: p.name }]));
    const cb = checkBundle(b, G, log.root()), kb = (JSON.stringify(b).length / 1024).toFixed(1);
    const who = [...new Set(b.lots.map(x => DL.plants.get(x.producer)?.name || x.producer))].join(', ');
    box.append(el('p', { class: 'hint', id: 'invBundle' }, `What this buyer is handed: ${b.lots.length} of the ${nf(DL.lots.size)} records in the registry (${kb} KB), each with a proof against the root the registry publishes. It names ${who} and no other buyer. With only that, the buyer's own check ${cb.ok ? 'passes' : 'refuses it (' + [...new Set(cb.issues.map(i => i.code))].join(', ') + ')'}. The certificate cap and double sales are checked by the registry, which holds every record.`));
  }
  box.dataset.done = '1';
}
function desk() {
  const fams = [...new Set(CERTS.map(c => c.family))], famT = Object.fromEntries(fams.map(f => [f, CERTS.filter(c => c.family === f).reduce((s, c) => s + c.qty, 0)]));
  fams.sort((a, b) => famT[b] - famT[a]);
  for (const f of fams) $('#oFam').append(el('option', { value: f }, `${f} (${(famT[f] / 1e6).toFixed(2)} Mt certified)`));
  $('#oState').append(el('option', { value: '' }, 'Anywhere'));
  for (const st of [...new Set(CERTS.map(c => c.state))].sort()) $('#oState').append(el('option', { value: st }, st));
  $('#oState').value = 'Maharashtra';
  const tot = CERTS.reduce((s, c) => s + c.qty, 0), holders = new Set(CERTS.map(c => c.unit)).size;
  $('#regN').textContent = `${CERTS.length} product certificates from ${holders} producers, ${(tot / 1e6).toFixed(1)} million tonnes`;
  const R = results.certs;
  $('#regNote').innerHTML = esc(`Intensity is read from the list's greenness level: I = 2.2 x (1 - greenness/100), which reproduces every star on the list except one row at exactly 2.0 t/t. ${(famT['TMT bars'] / tot * 100).toFixed(0)}% of certified tonnes are TMT bars for construction. Flat steel, the product the CBAM section above is about, has one certified producer, and its three quantities (400,000, 400,000 and 200,000 t) are the only round figures on the list. Stress test: ${R.runs} runs of ${R.orders / R.runs} random orders each, ${nf(R.invoices)} invoices, ${R.falseAlarms} false alarms; selling past a cap, claiming a better number than the certificate and reselling the same tonnes were each caught ${R.oversell}/${R.runs}, ${R.underclaim}/${R.runs} and ${R.resold}/${R.runs}. Source: nisst.org, Green Steel Certificates issued, FY 2026-27, as on 30.11.2026. Lots and buyers are illustrative; the certificates are real.`);
  $('#oFam').addEventListener('change', () => regTable());
  $('#oGo').addEventListener('click', deskOrder);
  $('#oReset').addEventListener('click', deskReset);
  $('#oCheat').addEventListener('click', deskCheat);
  $('#invGo').addEventListener('click', () => { $('#invOut').dataset.done = ''; invCheck(); });
  deskReset();
}

// Delivery acceptance for one public project
let AL, AB;
const VERD = { green: 'Accept as green', ordinary: 'Accept, not green', reject: 'Reject' };
function accReset() {
  AL = new Ledger(); addCertPools(AL, CERTS); AL.addPlant(BUYER); AL.addPlant(BUYER2);
  AB = demoBatch(AL, CERTS, BUYER, BUYER2);
  $('#aOut').innerHTML = `<p class="hint">${AB.batch.length} invoices are waiting for the project at a 26% green share, 3-star or better.</p>`;
  $('#aFill').disabled = true; delete $('#aOut').dataset.done; ARet = null; $('#aRet').disabled = false;
}
function accRun() {
  const r = acceptBatch(AL, AB.batch, { gstin: BUYER.gstin, claimed: AB.claimed, share: 0.26, minStar: 3 });
  const out = $('#aOut'); out.innerHTML = '';
  const pc = x => (x * 100).toFixed(1) + '%';
  out.append(el('p', { class: 'sum' }, r.meets
    ? `The project meets the share: ${nf(r.greenT)} t of ${nf(r.totalT)} t checked green, ${pc(r.shareNow)}.`
    : `The project is ${nf(r.needT)} t of green steel short: ${nf(r.greenT)} t of ${nf(r.totalT)} t checked green, ${pc(r.shareNow)}.`));
  out.append(el('p', {}, `Counting the claims on paper gives ${nf(r.naive.greenT)} t of ${nf(r.naive.totalT)} t, ${pc(r.naive.share)}, which would pass.`));
  const tn = tierCheck(r, undefined, 'nested'), ts = tierCheck(r, undefined, 'separate');
  const short = tc => tc.tiers.filter(x => x.needT > 0).map(x => `${nf(x.needT)} t of ${x.star}-star or better`).join(' and ');
  out.append(el('p', { id: 'aTier' }, tn.meets === ts.meets
    ? `The split reported for the Ministry's draft (20% 3-star, 5% 4-star, 1% 5-star) gives the same answer under both readings: ${tn.meets ? 'it passes' : 'short ' + short(ts)}.`
    : `The split reported for the Ministry's draft (20% 3-star, 5% 4-star, 1% 5-star) decides this batch by a detail it does not state. If a 5-star tonne counts toward every tier it meets, the batch ${tn.meets ? 'passes' : 'is short ' + short(tn)}; if each tonne counts once, it ${ts.meets ? 'passes' : 'is short ' + short(ts)}.`));
  const t = el('table'); t.innerHTML = '<thead><tr><th>Supplier</th><th class="n">Tonnes</th><th>Claims</th><th>Decision</th><th>Why</th></tr></thead>';
  const tb = el('tbody');
  for (const x of r.rows) { const tr = el('tr'); tr.innerHTML = `<td>${esc(x.seller)}<br><small><code>${esc(String(x.irn).slice(0, 12))}</code></small></td><td class="n">${nf(x.t)}</td><td>${esc(x.claim)}</td><td class="${x.verdict === 'reject' ? 'bad' : x.verdict === 'green' ? 'ok' : ''}">${VERD[x.verdict]}</td><td>${esc(x.why)}</td>`; tb.append(tr); }
  t.append(tb); out.append(el('div', { class: 'tablewrap short' }, t));
  if (ARet) out.append(el('p', { id: 'aRetNote' }, `${ARet.seller} took back 400 t on credit note ${ARet.crn}. The project now counts that invoice at its quantity minus the 400 t, the credit note is refused as a delivery, and the 400 t go back to ${ARet.seller} at the same intensity without freeing any tonnes on its certificate, so they cannot be invoiced as green a second time.`));
  $('#aFill').disabled = r.meets; $('#aFill').dataset.need = r.needT;
  out.dataset.done = '1';
}
let ARet = null;
function accReturn() {
  if (ARet) return;
  const first = AB.batch.find(i => (i.ItemList[0].AttribDtls || []).length && AL.invoices.has(i.Irn));
  if (!first) return;
  const { doc } = creditNote(AL, first.Irn, 400, { why: 'quality rejection' });
  ARet = { seller: first.SellerDtls.LglNm || first.SellerDtls.Gstin, irn: first.Irn, crn: doc.DocDtls.No };
  AB.batch.push(doc);   // the credit note also reaches the site office, as if it were one more delivery
  $('#aRet').disabled = true;
  accRun();
}
function accFill() {
  const need = +$('#aFill').dataset.need; if (!need) return;
  const o = placeOrder(AL, CERTS, { family: 'TMT bars', minStar: 3, tonnes: need, state: 'Maharashtra', buyer: BUYER.reg, maxPerSupplier: Infinity });
  // the shortfall replaces the same tonnes of the last ordinary delivery
  const ord = [...AB.batch].reverse().find(i => !(i.ItemList[0].AttribDtls || []).length);
  if (ord) ord.ItemList[0].Qty = Math.max(0, ord.ItemList[0].Qty - o.filled);
  AB.batch.push(...o.lines.map(l => l.inv));
  accRun();
}
function accept() {
  $('#aGo').addEventListener('click', accRun); $('#aReset').addEventListener('click', accReset); $('#aFill').addEventListener('click', accFill); $('#aRet').addEventListener('click', accReturn);
  accReset();
}

// A certificate extended into April to June, then settled by the next rating
let XL, XE, XD, XS = false;
const XPICK = ['Geetai', 'MS Metals', 'German Green', 'Bhagyalaxmi', 'Gajkesari', 'Rathi'];
function extReset() {
  XL = new Ledger(); XL.addPlant(BUYER);
  XE = addExtensions(XL, XPICK.map(k => renewal.units.find(u => u.unit.startsWith(k))));
  XD = deliver(XL, XE, BUYER.reg, 1000);
  XS = false; extShow(false);
  $('#xRule').disabled = false; $('#xLate').disabled = false;
}
function extShow(settled) {
  const r = acceptBatch(XL, XD.map(x => x.inv), { gstin: BUYER.gstin, share: 0.26, minStar: 3 });
  const out = $('#xOut'); out.innerHTML = '';
  out.append(el('p', { class: 'sum' }, settled
    ? `After the rating: ${nf(r.greenT)} t of the ${nf(r.totalT)} t delivered still counts as certified green. ${nf(r.totalT - r.greenT)} t lost its certificate after the project had already accepted it.`
    : `Delivered in April to June 2026: all ${nf(r.totalT)} t passes today, on certificates extended until the next rating. Every invoice says so in a field of its own.`));
  const t = el('table'); t.innerHTML = '<thead><tr><th>Supplier (real certificate)</th><th class="n">Certificate for FY 2025-26</th><th class="n">Certificate for FY 2026-27</th><th>Decision</th><th>Why</th></tr></thead>';
  const tb = el('tbody');
  r.rows.forEach((x, i) => {
    const u = XD[i].u, tr = el('tr');
    tr.innerHTML = `<td>${esc(u.unit.split(',')[0])}</td><td class="n">${u.fy26_printed}-star, ${u.fy26_I.toFixed(3)}</td><td class="n">${settled ? `${u.fy27_printed}-star, ${u.fy27_I.toFixed(3)}` : 'not rated yet'}</td><td class="${x.lapsed ? 'bad' : x.verdict === 'green' ? 'ok' : ''}">${x.lapsed ? 'No longer green' : VERD[x.verdict]}</td><td>${esc(x.why)}</td>`;
    tb.append(tr);
  });
  t.append(tb); out.append(el('div', { class: 'tablewrap short' }, t));
  out.dataset.done = settled ? '2' : '1';
}
function extRule() { settleAll(XL, XE); XS = true; extShow(true); $('#xRule').disabled = true; }
function extLate() {
  const k = XE.findIndex(x => x.u.unit.startsWith('Rathi'));
  XD.push(...deliver(XL, [XE[k]], BUYER.reg, 1000, '2026-08-10'));
  extShow(XS); $('#xLate').disabled = true;
}
function extension() {
  $('#xRule').addEventListener('click', extRule); $('#xLate').addEventListener('click', extLate); $('#xReset').addEventListener('click', extReset);
  const S = renewalStats;
  $('#xNote').textContent = `Across the whole register: of ${S.held} FY 2025-26 holders with tonnes, ${S.renewed} were renewed with tonnes by 30 Nov 2026; ${S.lowerPrinted} of those dropped a printed star in the same product (${S.lowerBand} by the gazette bands), and ${S.notListed} were not on the new list at all. ${S.after30Jun} of ${S.withDates} renewals were issued after 30 June, a median ${S.medianDays} days after the extension window closed. Stars and intensities are from the NISST lists as on 31.03.2026 and 30.11.2026 (TMT bar rows); deliveries and the project are illustrative. Gajkesari's new row sits at 9.09% greenness, exactly 2.0 t/t: the register prints 4-star there and 3-star for Bhagyalaxmi at the same value, while the gazette band for 4-star is "below 2.0". We follow the printed star. Each certificate rates the year before it is issued: the one certificate we read in full (Ambica Steel Unit-2, No. GS0050/01) covers FY 2024-25 output, was issued 3 Dec 2025 and is valid to 31 Mar 2026. Across the 30.11.2026 list, the star a buyer sees describes steel made, at the middle of each certificate's window, a median of about 14 months earlier. The gazette text does not say whether a certificate issued in August covers steel made in July; at last year's output those gaps hold about ${(S.gapT / 1e6).toFixed(1)} Mt across the ${S.after30Jun} units. The ledger writes each certificate's window into the invoice and checks the sale date against it, so the buyer sees which rule was applied.`;
  extReset();
}

strip(); cbam(); desk(); accept(); extension(); attackButtons(); runChain(); table(); shadow(); evidence();
$('#run').addEventListener('click', runChain);
$('#certI').addEventListener('change', runChain); $('#src').addEventListener('change', runChain); $('#yield').addEventListener('change', runChain);
$('#q').addEventListener('input', table); $('#roleF').addEventListener('change', table);
