// StarLedger core: embodied carbon carried lot by lot on GST e-invoices, with
// conservation checks, so a Green Steel Taxonomy star survives (or honestly
// degrades) through a supply chain. No dependencies; runs in browser and Node.
import { addrFor } from './einv_schema.js';
import { sha256 } from './sha256.js';

export const THRESH = { five: 1.6, four: 2.0, three: 2.2 };       // tCO2e per t finished steel
export const FINISHED = new Set(['HR coil', 'CR coil', 'GI coil', 'Colour coated', 'TMT bar',
  'Wire rod', 'Plate', 'Stainless CR', 'Stainless HR', 'Sections', 'Tin plate']);
export function starOf(I) {
  if (I < THRESH.five) return 5; if (I < THRESH.four) return 4; if (I < THRESH.three) return 3; return 0;
}
export const starText = s => (s ? `${s}-star` : 'not eligible');
// Star text for steel with an imported input whose value no verifier stands behind.
// Carbon a mill's pool must hand out over the year. CCTS credits a mill sells are its
// below-target reduction (BEE Detailed Procedure v1.0, Jul 2024, Sec 8 cl 1(i)): credits =
// (target GEI - achieved GEI) x output. The buyer of those credits uses that reduction, so a
// mill that also sells low-carbon steel would claim it twice. With creditsSold set (t CO2e),
// the sold reduction goes back into the pool, the same way the residual rule works.
// Default 0: no rule says yet which of the two claims gives way.
export function poolCarbon(p) { return p.gei * p.annualOutput + (p.creditsSold || 0); }
export const UNDECIDED = 'undecided: imported input without a verified value';
const r6 = x => Math.round(x * 1e6) / 1e6;
const canon = o => JSON.stringify(o, Object.keys(o).sort());
const TOL = 1e-6;
// Attribute names used inside the e-invoice ItemList[].AttribDtls (Nm 1-100, Val 1-100).
export const ATTR = { I: 'EMB-CO2E-T-PER-T', STAR: 'GST-TAXONOMY-STAR', BASIS: 'EMB-BASIS',
  HASH: 'EMB-LOT-HASH', BOUND: 'EMB-BOUNDARY', PROV: 'GSC-PROVISIONAL' };

export class Ledger {
  // processorFloor (off by default, a policy choice): a lower number put on part of a processing
  // batch may not go below the processor's own step plus the cleanest input lot actually used.
  // scrapI: embodied carbon given to bought scrap (0 by default; the Taxonomy does not say).
  constructor({ processorFloor = false, scrapI = 0 } = {}) {
    this.processorFloor = processorFloor; this.scrapI = scrapI;
    this.plants = new Map(); this.lots = new Map(); this.events = new Map();
    this.invoices = new Map(); this.pools = new Map(); this.settlements = new Map(); this.seq = 0; this.invSeq = 0; this.evN = 0;
  }
  id(p) { return `${p}${(++this.seq).toString(36).toUpperCase().padStart(5, '0')}`; }

  addPlant(p) {   // {reg, name, gei (gate-to-gate, verified under CCTS), annualOutput, state, role}
    this.plants.set(p.reg, { ...p });
    return p.reg;
  }
  _lot(fields) {
    const lot = { spent: 0, children: [], ...fields };
    lot.hash = sha256(canon({ id: lot.id, producer: lot.producer, product: lot.product, t: lot.t,
      I: lot.I, basis: lot.basis, event: lot.event, parents: lot.parents.map(p => [p.hash, p.t]) }));
    this.lots.set(lot.id, lot);
    return lot;
  }

  // Integrated mill that makes its own iron: lots drawn from a yearly pool whose
  // total carbon must equal verified GEI x annual output. A lot may be allocated a
  // lower intensity (product-wise certification); the rest of the pool then carries more.
  poolOf(reg) {
    if (!this.pools.has(reg)) {
      const p = this.plants.get(reg);
      this.pools.set(reg, { reg, total: poolCarbon(p), tonnes: p.annualOutput, usedT: 0, usedC: 0 });
    }
    return this.pools.get(reg);
  }
  shadow(reg) {   // intensity every unallocated tonne must carry for the pool to close
    const q = this.poolOf(reg);
    return (q.total - q.usedC) / (q.tonnes - q.usedT);
  }
  makeFromPool(reg, product, t, claim = null) {
    if (!this.plants.get(reg).pool) throw new Error('this unit does not make its own iron');
    if (this.plants.get(reg).cert && claim != null) throw new Error('a certificate fixes one intensity for all its tonnes');
    const q = this.poolOf(reg);
    if (q.usedT + t > q.tonnes + TOL) throw new Error('pool exhausted: more tonnes than the verified annual output');
    const I = claim == null ? this.shadow(reg) : claim;
    const after = (q.total - q.usedC - I * t) / Math.max(q.tonnes - q.usedT - t, 1e-9);
    if (claim != null && q.tonnes - q.usedT - t > TOL && after < 0)
      throw new Error('allocation would leave negative carbon for the rest of the year');
    // A batch certificate inside an annual one (6 Apr 2026 corrigendum, para 12(i)) draws on the
    // same tonnes: the annual pool is charged too, so its later lots carry the residual.
    const par = this.plants.get(reg).within, q2 = par ? this.poolOf(par) : null;
    if (q2 && q2.usedT + t > q2.tonnes + TOL) throw new Error('pool exhausted: the batch would exceed the annual certificate it sits inside');
    const ev = { n: ++this.evN, id: this.id('EV'), kind: 'pool', reg, ownC: I * t, inputs: [], outputs: [] };
    q.usedT += t; q.usedC += I * t;
    if (q2) { q2.usedT += t; q2.usedC += I * t; }
    const lot = this._lot({ id: this.id('L'), producer: reg, owner: reg, product, t, I,
      basis: claim == null ? 'pool-shadow' : 'allocated', event: ev.id, parents: [] });
    ev.outputs.push({ lot: lot.id, t, I: lot.I }); this.events.set(ev.id, ev);
    return lot;
  }

  // Imported input. There is no Indian e-invoice upstream, so the lot enters on the importer's
  // bill of entry; the registry holds each bill's quantity from customs (as it holds the gazette).
  // Lots drawn on one bill may not exceed it. A value backed by a verifier's reference is
  // 'import-verified:<ref>'; otherwise 'import-declared', and everything made from it is
  // undecided for a star (as with melt shops on bought scrap) while its carbon still adds up.
  addBillOfEntry({ no, importer, t, hsn = '', origin = '' }) {
    this.boes ??= new Map();
    if (this.boes.has(no)) throw new Error(`bill of entry ${no} is already on record`);
    this.boes.set(no, { no, importer, t, hsn, origin });
  }
  importLot(reg, product, t, { boe, I, ref = null }) {
    const B = this.boes?.get(boe);
    if (!B) throw new Error(`bill of entry ${boe} is not on record`);
    if (B.importer !== reg) throw new Error(`bill of entry ${boe} belongs to ${B.importer}, not ${reg}`);
    const used = [...this.events.values()].filter(e => e.kind === 'import' && e.boe === boe).reduce((a, e) => a + e.outputs[0].t, 0);
    if (used + t > B.t + TOL) throw new Error(`bill of entry ${boe} covers ${B.t} t; ${used} t already drawn`);
    if (!(I >= 0)) throw new Error('an imported lot needs a non-negative intensity');
    const ev = { n: ++this.evN, id: this.id('EV'), kind: 'import', reg, boe, ownC: 0, inputs: [], outputs: [] };
    const lot = this._lot({ id: this.id('L'), producer: reg, owner: reg, product, t, I,
      basis: ref ? `import-verified:${ref}`.slice(0, 100) : 'import-declared', event: ev.id, parents: [] });
    ev.outputs.push({ lot: lot.id, t, I }); this.events.set(ev.id, ev);
    return lot;
  }
  // Bought scrap. From 1 Jan 2027 a recipient above the e-invoice threshold must get an IRN for its
  // reverse-charge self-invoice on scrap bought from unregistered dealers (Notification 04/2026-CT);
  // scrap from registered dealers already comes on their e-invoice. The registry holds each document's
  // tonnes; scrap lots drawn on one may not exceed it, and only its recipient may draw on it.
  addScrapDoc({ no, recipient, t, hsn = '72044900', via = 'RCM self-invoice' }) {
    this.sdocs ??= new Map();
    if (this.sdocs.has(no)) throw new Error(`scrap document ${no} is already on record`);
    this.sdocs.set(no, { no, recipient, t, hsn, via });
  }
  scrapLot(reg, t, { doc }) {
    const D = this.sdocs?.get(doc);
    if (!D) throw new Error(`scrap document ${doc} is not on record`);
    if (D.recipient !== reg) throw new Error(`scrap document ${doc} belongs to ${D.recipient}, not ${reg}`);
    const used = [...this.events.values()].filter(e => e.kind === 'scrap' && e.doc === doc).reduce((a, e) => a + e.outputs[0].t, 0);
    if (used + t > D.t + TOL) throw new Error(`scrap document ${doc} covers ${D.t} t; ${used} t already drawn`);
    const ev = { n: ++this.evN, id: this.id('EV'), kind: 'scrap', reg, doc, ownC: 0, inputs: [], outputs: [] };
    const lot = this._lot({ id: this.id('L'), producer: reg, owner: reg, product: 'Scrap', t, I: this.scrapI,
      basis: `scrap:${doc}`.slice(0, 100), event: ev.id, parents: [] });
    ev.outputs.push({ lot: lot.id, t, I: this.scrapI }); this.events.set(ev.id, ev);
    return lot;
  }
  // True if the lot, or anything it was made from, is an import without a verified value.
  declared(lotId, memo = new Map()) {
    if (memo.has(lotId)) return memo.get(lotId);
    const L = this.lots.get(lotId);
    const r = !!L && (L.basis === 'import-declared' || L.parents.some(x => this.declared(x.id, memo)));
    memo.set(lotId, r); return r;
  }
  starTextOf(lotId) { const L = this.lots.get(lotId); return this.declared(lotId) ? UNDECIDED : starText(starOf(L.I)); }

  // A unit that processes bought lots (rolling, coating, melting): own gate-to-gate
  // emissions (verified GEI x output) plus everything embodied in the inputs.
  process(reg, inputs, outputs) {
    const p = this.plants.get(reg);
    const tin = inputs.reduce((s, x) => s + x.t, 0), tout = outputs.reduce((s, x) => s + x.t, 0);
    if (tout > tin + TOL && inputs.length) throw new Error('mass: more output than input');
    let embC = 0; const parents = [];
    for (const { lot: lid, t } of inputs) {
      const L = this.lots.get(lid);
      if (!L) throw new Error(`unknown lot ${lid}`);
      if (L.owner !== reg) throw new Error(`lot ${lid} is not owned by ${reg}`);
      if (L.spent + t > L.t + TOL) throw new Error(`lot ${lid} over-consumed`);
      L.spent += t; embC += t * L.I; parents.push({ id: L.id, hash: L.hash, t });
    }
    const ownC = p.gei * tout, total = ownC + embC;
    const fixed = outputs.filter(o => o.claim != null);
    if (this.processorFloor && fixed.length && inputs.length) {
      const floor = p.gei + Math.min(...inputs.map(x => this.lots.get(x.lot).I));
      if (fixed.some(o => o.claim < floor - TOL)) throw new Error(`allocation below the physical floor ${floor.toFixed(3)}`);
    }
    const fixedC = fixed.reduce((s, o) => s + o.claim * o.t, 0), freeT = tout - fixed.reduce((s, o) => s + o.t, 0);
    if (freeT <= TOL && Math.abs(fixedC - total) > TOL * total) throw new Error('allocation does not add up to the batch carbon');
    const freeI = freeT > TOL ? (total - fixedC) / freeT : 0;
    if (freeI < 0) throw new Error('allocation leaves negative carbon for the rest of the batch');
    const ev = { n: ++this.evN, id: this.id('EV'), kind: 'process', reg, ownC, inputs: parents.map(x => ({ lot: x.id, t: x.t })), outputs: [] };
    const made = outputs.map(o => {
      const share = tout ? o.t / tout : 0;
      const lot = this._lot({ id: this.id('L'), producer: reg, owner: reg, product: o.product, t: o.t,
        I: o.claim ?? freeI, basis: o.claim != null ? 'allocated' : 'batch-average', event: ev.id,
        parents: parents.map(x => ({ ...x, t: x.t * share })) });
      for (const x of parents) this.lots.get(x.id).children.push(lot.id);
      ev.outputs.push({ lot: lot.id, t: o.t, I: lot.I });
      return lot;
    });
    this.events.set(ev.id, ev);
    return made;
  }

  // Sell part of a lot: the child lot keeps the parent's intensity; an e-invoice
  // (NIC schema v1.1 shape) carries it in ItemList[].BchDtls and AttribDtls.
  invoice(lotId, buyer, t, { price = 0, hsn = '72085100', report = null, date = '2026-12-16' } = {}) {
    const L = this.lots.get(lotId);
    const seller = this.plants.get(L.owner), B = this.plants.get(buyer);
    if (L.spent + t > L.t + TOL) throw new Error(`lot ${lotId} oversold`);
    L.spent += t;
    const ev = { n: ++this.evN, id: this.id('EV'), kind: 'sale', reg: seller.reg, date, ownC: 0, inputs: [{ lot: L.id, t }], outputs: [] };
    const child = this._lot({ id: this.id('L'), producer: L.producer, owner: buyer, product: L.product, t,
      I: L.I, basis: L.basis, event: ev.id, parents: [{ id: L.id, hash: L.hash, t }] });
    L.children.push(child.id); ev.outputs.push({ lot: child.id, t, I: child.I }); this.events.set(ev.id, ev);
    const rep = { I: child.I, star: starOf(child.I), ...(report || {}) };   // what the seller writes on the invoice
    const und = report?.starText ?? (this.declared(child.id) ? UNDECIDED : null);
    const no = `SL/${(++this.invSeq).toString().padStart(5, '0')}`;
    const gst = r6(price * t * 0.18), tax = String(seller.stcd) !== String(B.stcd) ? { IgstAmt: gst } : { CgstAmt: r6(gst / 2), SgstAmt: r6(gst / 2) };
    const inv = {
      Version: '1.1',
      TranDtls: { TaxSch: 'GST', SupTyp: 'B2B', RegRev: 'N' },
      DocDtls: { Typ: 'INV', No: no, Dt: date.split('-').reverse().join('/') },
      SellerDtls: { Gstin: seller.gstin, LglNm: seller.name, ...addrFor(seller.stcd), Stcd: seller.stcd },
      BuyerDtls: { Gstin: B.gstin, LglNm: B.name, ...addrFor(B.stcd), Stcd: B.stcd, Pos: B.stcd },
      ItemList: [{ SlNo: '1', IsServc: 'N', PrdDesc: L.product, HsnCd: hsn, Qty: r6(t), Unit: 'MTS',
        UnitPrice: price, TotAmt: r6(price * t), AssAmt: r6(price * t), GstRt: 18, ...tax, TotItemVal: r6(price * t * 1.18),
        BchDtls: { Nm: child.id },
        AttribDtls: [
          { Nm: ATTR.I, Val: rep.I.toFixed(6) },
          { Nm: ATTR.STAR, Val: und ?? starText(rep.star) },
          { Nm: ATTR.BASIS, Val: child.basis },
          { Nm: ATTR.BOUND, Val: 'MoS Green Steel Taxonomy 2024: scope 1+2+embodied inputs' },
          { Nm: ATTR.HASH, Val: child.hash },
          ...(seller.cert ? [{ Nm: 'GSC-CERT-ID', Val: seller.of || seller.reg }] : []),
          ...(seller.provisional ? [{ Nm: ATTR.PROV, Val: seller.provisional }] : [])] }],
      ValDtls: { AssVal: r6(price * t), ...(tax.IgstAmt !== undefined ? { IgstVal: tax.IgstAmt } : { CgstVal: tax.CgstAmt, SgstVal: tax.SgstAmt }), TotInvVal: r6(price * t * 1.18) },
    };
    // IRN as NIC computes it: SHA-256 of supplier GSTIN + financial year + doc type + doc number.
    inv.Irn = sha256(`${seller.gstin}2026-27INV${no}`);
    this.invoices.set(inv.Irn, { inv, lot: child.id, sig: sha256(canon2(inv)) });
    return { inv, lot: child };
  }

  // ------------------------------------------------- provisional certificates
  // MoS corrigendum, 6 Apr 2026, para 12(ii)-(v): a certificate may be extended
  // provisionally until June of the next FY for a unit that applied again. If the
  // unit "fails to qualify or qualifies only for a lower category", the extension
  // "will cease to exist retrospectively". Signed invoices cannot be edited, so the
  // ruling is appended as a settlement and every lot that descends from the
  // extended pool is re-read by replay: kept as invoiced if the new rating is the
  // same or better, uncertified (I = null) if it is lower or missing.
  // newStar: the star the register prints for the new rating, if known; it decides
  // over the star computed from newI (the register is the official rating).
  settle(reg, newI, { newStar = null, note = '' } = {}) {
    const p = this.plants.get(reg);
    if (!p || !p.provisional) throw new Error(`${reg} is not a provisionally extended certificate`);
    if (this.settlements.has(reg)) throw new Error(`${reg} is already settled`);
    const oldStar = p.starPrinted ?? starOf(p.gei), nowStar = newI === null ? 0 : (newStar ?? starOf(newI));
    const lapsed = nowStar < oldStar;
    this.settlements.set(reg, { newI, newStar: nowStar, lapsed, note, n: ++this.evN });
    return lapsed;
  }
  // Effective intensity after settlements. A lot built on a lapsed lot is
  // uncertified too (null); otherwise the carbon carried is unchanged.
  effective(lotId, memo = new Map()) {
    if (memo.has(lotId)) return memo.get(lotId);
    const L = this.lots.get(lotId), ev = L && this.events.get(L.event);
    if (!ev) return { I: null, prov: false, settled: false, roots: [] }; // unknown lot: verify already reports it
    let r;
    if (ev.kind === 'pool') {
      const p = this.plants.get(L.producer), s = this.settlements.get(L.producer);
      r = { I: s && s.lapsed ? null : L.I, prov: !!p.provisional && !s, settled: !!s, roots: p.provisional ? [L.producer] : [] };
    } else {
      const par = L.parents.map(x => ({ x, e: this.effective(x.id, memo), P: this.lots.get(x.id) }));
      const lost = par.some(z => z.e.I === null);
      const dC = par.reduce((a, z) => a + (z.e.I === null ? 0 : z.x.t * (z.e.I - z.P.I)), 0);
      r = { I: lost ? null : L.I + dC / L.t, prov: par.some(z => z.e.prov), settled: par.some(z => z.e.settled),
        roots: [...new Set(par.flatMap(z => z.e.roots))] };
    }
    memo.set(lotId, r);
    return r;
  }

  // ---------------------------------------------------------------- checks
  // An auditor or buyer trusts nothing stored as a running total. Everything is
  // rebuilt from the append-only record: lots, events, the public gazette GEIs,
  // and the IRP-signed invoices (whose lot hash freezes the chain at every sale).
  rehash(L) {
    return sha256(canon({ id: L.id, producer: L.producer, product: L.product, t: L.t, I: L.I,
      basis: L.basis, event: L.event, parents: L.parents.map(p => [p.hash, p.t]) }));
  }
  index() {   // derived views, rebuilt on demand (O(events))
    const cons = new Map(), poolEv = new Map(), invOfLot = new Map(), boeUse = new Map(), scrapUse = new Map();
    const evs = [...this.events.values()].sort((a, b) => a.n - b.n);
    for (const ev of evs) {
      for (const x of ev.inputs) cons.set(x.lot, (cons.get(x.lot) || 0) + x.t);
      if (ev.kind === 'import') boeUse.set(ev.boe, (boeUse.get(ev.boe) || 0) + ev.outputs.reduce((a, o) => a + o.t, 0));
      if (ev.kind === 'scrap') scrapUse.set(ev.doc, (scrapUse.get(ev.doc) || 0) + ev.outputs.reduce((a, o) => a + o.t, 0));
      if (ev.kind === 'pool') for (const r of [ev.reg, this.plants.get(ev.reg)?.within].filter(Boolean)) { if (!poolEv.has(r)) poolEv.set(r, []); poolEv.get(r).push(ev); }
    }
    for (const [irn, r] of this.invoices) invOfLot.set(r.lot, irn);
    return { cons, poolEv, invOfLot, boeUse, scrapUse };
  }
  // Replay one mill's pool: every unallocated lot must carry the shadow intensity
  // at the moment it was made, and handed-out carbon can never exceed GEI x output.
  replayPool(reg, X, issues) {
    const p = this.plants.get(reg);
    if (!p || !p.pool) { issues.push({ code: 'ROOT', msg: `${p ? p.name : reg} does not make its own iron, so it cannot issue steel from a pool` }); return; }
    const total = poolCarbon(p); let uT = 0, uC = 0;
    for (const ev of X.poolEv.get(reg) || []) {
      const o = ev.outputs[0], L = this.lots.get(o.lot);
      const shadow = (total - uC) / Math.max(p.annualOutput - uT, 1e-9);
      if (ev.reg !== reg) {   // a batch certificate's lot drawn from this annual pool: counts here, checked in its own replay
        uT += L.t; uC += L.t * L.I;
        if (uT > p.annualOutput + 1e-6) issues.push({ code: 'POOL', lot: L.id, msg: `${p.name}: batch and annual certificates together sold more than the ${Math.round(p.annualOutput).toLocaleString('en-IN')} t certified` });
        continue;
      }
      if (p.cert && L.basis === 'allocated' && Math.abs(L.I - p.gei) > 1e-6 * p.gei)
        issues.push({ code: 'POOL', lot: L.id, msg: `${p.name} is certified at ${p.gei.toFixed(3)} t/t for every tonne, but lot ${L.id} claims ${L.I.toFixed(3)}` });
      if (p.cert && L.basis === 'pool-shadow' && Math.abs(L.I - shadow) > 1e-6 * shadow)
        issues.push({ code: 'POOL', lot: L.id, msg: Math.abs(shadow - p.gei) > 1e-6 * p.gei
          ? `${p.name} is certified at ${p.gei.toFixed(3)} t/t on average, but after its batch certificates the rest of its steel must carry ${shadow.toFixed(3)}; lot ${L.id} carries ${L.I.toFixed(3)}`
          : `${p.name} is certified at ${p.gei.toFixed(3)} t/t, but lot ${L.id} carries ${L.I.toFixed(3)}` });
      if (!p.cert && L.basis === 'pool-shadow' && Math.abs(L.I - shadow) > 1e-6 * shadow)
        issues.push({ code: 'POOL', lot: L.id, msg: `${p.name} sold lot ${L.id} at ${L.I.toFixed(3)} t/t, but after its earlier green lots${p.creditsSold ? ' and the CCTS credits it sold' : ''} the rest of its steel must carry ${shadow.toFixed(3)}` });
      uT += L.t; uC += L.t * L.I;
      if (uT > p.annualOutput + 1e-6) issues.push({ code: 'POOL', lot: L.id, msg: p.cert
        ? `${p.name} has sold ${Math.round(uT).toLocaleString('en-IN')} t as certified, more than the ${Math.round(p.annualOutput).toLocaleString('en-IN')} t on its certificate`
        : `${p.name} issued more tonnes than its verified annual output` });
      if (!p.cert && uC > total + 1e-6 * total) issues.push({ code: 'POOL', lot: L.id, msg: `${p.name} handed out more carbon than its verified total` });
      if (L.I < 0) issues.push({ code: 'POOL', lot: L.id, msg: `${p.name} allocated a negative intensity` });
    }
  }
  checkEvent(ev, issues) {
    const p = this.plants.get(ev.reg);
    const inC = ev.inputs.reduce((s, x) => s + x.t * (this.lots.get(x.lot)?.I ?? 0), 0);
    const outT = ev.outputs.reduce((s, x) => s + this.lots.get(x.lot).t, 0), inT = ev.inputs.reduce((s, x) => s + x.t, 0);
    const outC = ev.outputs.reduce((s, x) => { const L = this.lots.get(x.lot); return s + L.t * L.I; }, 0);
    const own = ev.kind === 'process' ? p.gei * outT : 0;
    if (ev.kind !== 'pool' && outT > inT + 1e-6)
      issues.push({ code: 'MASS', lot: ev.outputs[0]?.lot, msg: `${p.name}: ${outT.toFixed(1)} t came out of ${inT.toFixed(1)} t in` });
    if (ev.kind !== 'pool' && Math.abs(inC + own - outC) > 1e-6 * Math.max(1, outC))
      issues.push({ code: 'CARBON', lot: ev.outputs[0]?.lot, msg: `${p.name}: outputs carry ${outC.toFixed(1)} t CO2e but inputs plus its own gazette emissions are ${(inC + own).toFixed(1)} t` });
  }
  // Trace a lot to its roots.
  verify(lotId, X = this.index()) {
    const issues = [], seen = new Set(), path = [], mills = new Set();
    const walk = (id, depth) => {
      if (seen.has(id)) return; seen.add(id);
      const L = this.lots.get(id);
      if (!L) { issues.push({ code: 'UNKNOWN', lot: id, msg: `lot ${id} is not in the record` }); return; }
      path.push({ id, depth, producer: L.producer, owner: L.owner, product: L.product, I: L.I, t: L.t, basis: L.basis });
      if (this.rehash(L) !== L.hash) issues.push({ code: 'HASH', lot: id, msg: `lot ${id} was edited after it was recorded` });
      const irn = X.invOfLot.get(id);
      if (irn) {
        const r = this.invoices.get(irn), a = r.inv.ItemList[0].AttribDtls.find(z => z.Nm === ATTR.HASH);
        if (sha256(canon2(r.inv)) !== r.sig) issues.push({ code: 'SIG', lot: id, msg: `invoice ${r.inv.DocDtls.No} no longer matches its signature` });
        else if (!a || a.Val !== L.hash) issues.push({ code: 'HASH', lot: id, msg: `lot ${id} differs from the version frozen in signed invoice ${r.inv.DocDtls.No}` });
      }
      if ((X.cons.get(id) || 0) > L.t + 1e-6) issues.push({ code: 'MASS', lot: id, msg: `lot ${id} (${L.t.toFixed(1)} t) was sold or used ${X.cons.get(id).toFixed(1)} t` });
      for (const par of L.parents) {
        const P = this.lots.get(par.id);
        if (P && P.hash !== par.hash) issues.push({ code: 'HASH', lot: id, msg: `parent of ${id} no longer matches the hash it was built on` });
      }
      const ev = this.events.get(L.event);
      if (!ev) issues.push({ code: 'UNKNOWN', lot: id, msg: `lot ${id} points to an event that is not in the record` });
      else if (ev.kind === 'sale') {   // a certificate counts only on invoices dated while it is in force
        const sp = this.plants.get(ev.reg);
        if (sp && sp.cert && sp.validTo && ev.date && ((sp.validFrom && ev.date < sp.validFrom) || ev.date > sp.validTo))
          issues.push({ code: 'DATE', lot: id, msg: `${sp.name} invoiced this on ${ev.date.split('-').reverse().join('/')}, but its ${sp.provisional ? 'extension' : 'certificate'} is in force only from ${sp.validFrom.split('-').reverse().join('/')} to ${sp.validTo.split('-').reverse().join('/')}` });
      }
      else if (ev.kind === 'pool') mills.add(L.producer);
      else if (ev.kind === 'import') {
        const B = this.boes?.get(ev.boe);
        if (!B) issues.push({ code: 'BOE', lot: id, msg: `lot ${id} claims bill of entry ${ev.boe}, which customs has no record of` });
        else {
          if (B.importer !== ev.reg) issues.push({ code: 'BOE', lot: id, msg: `bill of entry ${ev.boe} was filed by ${B.importer}, not ${ev.reg}` });
          if ((X.boeUse.get(ev.boe) || 0) > B.t + 1e-6) issues.push({ code: 'BOE', lot: id, msg: `more than the ${B.t} t on bill of entry ${ev.boe} has been drawn as imported lots` });
        }
        if (ev.inputs.length || L.parents.length) issues.push({ code: 'BOE', lot: id, msg: `imported lot ${id} claims parents` });
      }
      else if (ev.kind === 'scrap') {
        const D = this.sdocs?.get(ev.doc);
        if (!D) issues.push({ code: 'SCRAP', lot: id, msg: `lot ${id} claims scrap document ${ev.doc}, which the invoice portal has no record of` });
        else {
          if (D.recipient !== ev.reg) issues.push({ code: 'SCRAP', lot: id, msg: `scrap document ${ev.doc} was issued to ${D.recipient}, not ${ev.reg}` });
          if ((X.scrapUse.get(ev.doc) || 0) > D.t + 1e-6) issues.push({ code: 'SCRAP', lot: id, msg: `more than the ${D.t} t on scrap document ${ev.doc} has been drawn as scrap lots` });
        }
        if (Math.abs(L.I - this.scrapI) > 1e-9) issues.push({ code: 'SCRAP', lot: id, msg: `scrap lot ${id} carries ${L.I} t/t; scrap carries ${this.scrapI}` });
        if (ev.inputs.length || L.parents.length) issues.push({ code: 'SCRAP', lot: id, msg: `scrap lot ${id} claims parents` });
      }
      else this.checkEvent(ev, issues);
      for (const par of L.parents) walk(par.id, depth + 1);
    };
    walk(lotId, 0);
    for (const reg of mills) {
      if (!X.poolIssues) X.poolIssues = new Map();
      if (!X.poolIssues.has(reg)) { const a = []; this.replayPool(reg, X, a); X.poolIssues.set(reg, a); }
      issues.push(...X.poolIssues.get(reg));
    }
    const L = this.lots.get(lotId);
    const und = !!L && this.declared(lotId);
    return { ok: issues.length === 0, I: L?.I, star: L && FINISHED.has(L.product) && !und ? starOf(L.I) : null, undecided: und, path, issues: dedupe(issues) };
  }
  // What a buyer can do with only the invoice JSON in hand.
  verifyInvoice(inv, X = this.index()) {
    const it = inv.ItemList[0], attr = Object.fromEntries((it.AttribDtls || []).map(a => [a.Nm, a.Val]));
    const rec = this.invoices.get(inv.Irn);
    if (!rec) return { ok: false, issues: [{ code: 'IRN', msg: 'IRN not found in the record' }] };
    const issues = [];
    if (sha256(canon2(inv)) !== rec.sig) issues.push({ code: 'SIG', msg: 'this invoice differs from the one the IRP signed' });
    if (this.cancelled && this.cancelled.has(inv.Irn)) issues.push({ code: 'CNL', msg: 'the IRP shows this IRN as cancelled' });
    const v = this.verify(rec.lot, X); issues.push(...v.issues);
    const L = this.lots.get(rec.lot), claimed = parseFloat(attr[ATTR.I]);
    if (Math.abs(claimed - L.I) > 5e-6) issues.push({ code: 'CLAIM', msg: `invoice says ${claimed} t/t, the chain gives ${L.I.toFixed(6)} t/t` });
    if (Math.abs(parseFloat(it.Qty) - L.t) > 1e-6 * Math.max(1, L.t)) issues.push({ code: 'QTY', msg: `invoice says ${it.Qty} t, the record holds ${r6(L.t)} t for lot ${L.id}` });
    const want = this.starTextOf(rec.lot);
    if (attr[ATTR.STAR] !== want) issues.push({ code: 'STAR', msg: `invoice says ${attr[ATTR.STAR]}, the chain gives ${want}` });
    const e = this.effective(rec.lot);
    return { ok: issues.length === 0, claimed, I: L.I, star: starOf(L.I), path: v.path, issues: dedupe(issues),
      provisional: e.prov, settled: e.settled, effI: e.I, effStar: e.I === null ? 0 : starOf(e.I) };
  }
  // Year close: tonnes a mill never issued on the record still carry the rest of
  // its verified carbon. If that remainder is implausibly dirty, green lots were
  // paid for by steel that left the record (export, scrap, unreported sales).
  yearClose(reg, X = this.index()) {
    const p = this.plants.get(reg), total = poolCarbon(p); let uT = 0, uC = 0;
    // How much carbon the mill moved between its buyers: tonnes issued above the plant average,
    // and the carbon they carry beyond it (the same amount the green lots carry below it).
    let maxI = -Infinity, minI = Infinity, aboveT = 0, shiftedC = 0;
    for (const ev of X.poolEv.get(reg) || []) { const L = this.lots.get(ev.outputs[0].lot); uT += L.t; uC += L.t * L.I;
      maxI = Math.max(maxI, L.I); minI = Math.min(minI, L.I);
      if (L.I > p.gei + 1e-9) { aboveT += L.t; shiftedC += (L.I - p.gei) * L.t; } }
    const leftT = p.annualOutput - uT, leftC = total - uC;
    return { reg, name: p.name, issuedT: uT, issuedI: uT ? uC / uT : null, leftT, leftI: leftT > 1e-6 ? leftC / leftT : null, gei: p.gei,
      maxI: uT ? maxI : null, minI: uT ? minI : null, aboveAvgT: aboveT, shiftedC };
  }
  // Full audit: every lot, every pool.
  audit() {
    const X = this.index(), issues = [];
    for (const id of this.lots.keys()) issues.push(...this.verify(id, X).issues);
    for (const [irn, r] of this.invoices) issues.push(...this.verifyInvoice(r.inv, X).issues);
    return dedupe(issues);
  }
}
// Stand-in for the IRP digital signature over the signed invoice payload.
export function canon2(o) { return JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(x => [x, v[x]])) : v)); }
function dedupe(a) { const s = new Set(); return a.filter(x => { const k = x.code + x.msg; if (s.has(k)) return false; s.add(k); return true; }); }
