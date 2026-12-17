// A firm's wallet. It holds the firm's secret key, its plant record and pool state, and the
// openings of the lots it owns. It builds every proof locally: only the proof and its public
// values (hashes, a root, a buyer key, an invoice hash) ever leave the firm.
import { H, rnd, pkOf, D, K, explain } from './core.mjs';

const big = o => ({ path: o.path.map(BigInt), idx: o.idx.map(Number) });

export class Wallet {
  constructor(name, client, prove) {
    this.name = name; this.client = client; this.prove = prove;
    this.sk = rnd(); this.pk = pkOf(this.sk); this.lots = new Map(); this.plant = null; this.state = null; this.history = [];
  }
  setPlant(rec) {
    this.plant = { id: BigInt(rec.id), gei: BigInt(rec.gei), cap: BigInt(rec.cap), minI: BigInt(rec.minI), index: rec.index, pool: rec.pool, ...rec.meta };
    if (rec.pool) this.state = { id: BigInt(rec.id), drawnT: 0n, drawnC: 0n, pk: this.pk, salt: 0n, at: rec.stateAt };
  }
  async plantInputs() {
    const p = this.plant, pp = big(await this.client.plantPath(p.index));
    return { sk: this.sk, plantId: p.id, gei: p.gei, cap: p.cap, minI: p.minI, plantPath: pp.path, plantIdx: pp.idx };
  }
  // Run one action: build the witness and proof, apply after-the-fact edits, hand it to the registry.
  async run(kind, input, hooks = {}, note = '') {
    const tr = { kind, note, stage: 'witness', ok: false };
    if (hooks.tamper) hooks.tamper(input);
    let p;
    try { p = await this.prove(kind, input); }
    catch (e) { const x = explain(e); return { ...tr, rule: x.rule, ruleAt: x.at, reason: 'No proof can be made: ' + x.rule }; }
    tr.proveMs = p.ms; tr.stage = 'registry'; tr.publicSignals = p.publicSignals;
    if (hooks.post) hooks.post(p);
    tr.proof = p;
    const entry = kind === 'claim' ? await this.client.checkClaim(p) : await this.client.submit(kind, p, note);
    Object.assign(tr, { entry, ok: entry.ok, verifyMs: entry.verifyMs, reason: entry.reason, stage: entry.ok ? 'accepted' : (entry.stage || 'registry') });
    return tr;
  }

  async issueInput({ I, t, product = 1n }) {
    const s = this.state, st = big(await this.client.lotPath(s.at)), { root, plantRoot } = await this.client.state();
    const lot = { I: BigInt(I), t: BigInt(t), pk: this.pk, product: BigInt(product), salt: rnd() };
    const next = { ...s, drawnT: s.drawnT + lot.t, drawnC: s.drawnC + lot.t * lot.I, salt: rnd() };
    const input = { root: BigInt(root), plantRoot: BigInt(plantRoot), ...(await this.plantInputs()),
      drawnT: s.drawnT, drawnC: s.drawnC, stSalt: s.salt, stPath: st.path, stIdx: st.idx,
      I: lot.I, t: lot.t, product: lot.product, salt: lot.salt, newStSalt: next.salt };
    return { input, lot, next };
  }
  async issue(args, hooks = {}) {
    const { input, lot, next } = await this.issueInput(args);
    const tr = await this.run('issue', input, hooks, args.note || 'issue from pool');
    if (tr.ok && !hooks.dryRun) {
      this.state = { ...next, at: tr.entry.added[0] }; lot.at = tr.entry.added[1]; lot.from = 'own pool';
      this.lots.set(lot.at, lot); tr.lot = lot;
    }
    tr.input = input; return tr;
  }

  async stepInput({ ins, outT, product = 2n }) {
    const { root, plantRoot } = await this.client.state();
    const act = [], inI = [], inT = [], inP = [], inS = [], inPath = [], inIdx = [], chT = [], chS = [];
    let emb = 0n;
    for (let k = 0; k < K; k++) {
      const x = ins[k];
      if (!x) { act.push(0); inI.push(0n); inT.push(0n); inP.push(0n); inS.push(0n);
        inPath.push(Array(D).fill(0n)); inIdx.push(Array(D).fill(0)); chT.push(0n); chS.push(0n); continue; }
      const L = this.lots.get(x.at), pth = big(await this.client.lotPath(x.at)), use = BigInt(x.use);
      act.push(1); inI.push(L.I); inT.push(L.t); inP.push(L.product); inS.push(L.salt);
      inPath.push(pth.path); inIdx.push(pth.idx); chT.push(L.t - use); chS.push(rnd());
      emb += use * L.I;
    }
    const tOut = BigInt(outT), total = this.plant.gei * tOut + emb, outI = total / tOut;
    const out = { I: outI, t: tOut, pk: this.pk, product: BigInt(product), salt: rnd() };
    const input = { root: BigInt(root), plantRoot: BigInt(plantRoot), ...(await this.plantInputs()),
      active: act, inI, inT, inProduct: inP, inSalt: inS, inPath, inIdx, changeT: chT, changeSalt: chS,
      outI: out.I, outT: out.t, outProduct: out.product, outSalt: out.salt };
    return { input, out };
  }
  async process(args, hooks = {}) {
    const { input, out } = await this.stepInput(args);
    const tr = await this.run('step', input, hooks, args.note || 'processing batch');
    if (tr.ok && !hooks.dryRun) {
      args.ins.forEach((x, k) => { const L = this.lots.get(x.at); this.lots.delete(x.at);
        const ct = BigInt(input.changeT[k]);
        if (ct > 0n) this.lots.set(tr.entry.added[k], { ...L, t: ct, salt: BigInt(input.changeSalt[k]), at: tr.entry.added[k] }); });
      out.at = tr.entry.added[K]; out.from = 'own batch'; out.inputs = args.ins.length; this.lots.set(out.at, out); tr.lot = out;
    }
    tr.input = input; return tr;
  }

  async transferInput({ at, toPk, tSold, invoiceHash }) {
    const L = this.lots.get(at), pth = big(await this.client.lotPath(at)), { root } = await this.client.state();
    const bl = { I: L.I, t: BigInt(tSold), pk: BigInt(toPk), product: L.product, salt: rnd() };
    const input = { root: BigInt(root), buyerPk: BigInt(toPk), invoiceHash: BigInt(invoiceHash), sk: this.sk,
      I: L.I, t: L.t, product: L.product, salt: L.salt, path: pth.path, idx: pth.idx,
      tSold: bl.t, buyerSalt: bl.salt, changeSalt: rnd() };
    return { input, bl, L };
  }
  // Returns the trace and, if accepted, the opening that travels to the buyer with the e-invoice.
  async sell(args, hooks = {}) {
    const { input, bl, L } = await this.transferInput(args);
    const tr = await this.run('transfer', input, hooks, args.note || 'sale on e-invoice');
    if (tr.ok && !hooks.dryRun) {
      this.lots.delete(args.at);
      if (L.t - bl.t > 0n) this.lots.set(tr.entry.added[1], { ...L, t: L.t - bl.t, salt: BigInt(input.changeSalt), at: tr.entry.added[1] });
      tr.opening = { ...bl, at: tr.entry.added[0], invoiceHash: BigInt(args.invoiceHash), from: this.name };
    }
    tr.input = input; return tr;
  }
  receive(opening) {
    const leaf = H(opening.I, opening.t, opening.pk, opening.product, opening.salt);
    this.lots.set(opening.at, { ...opening }); return leaf;
  }

  async claimInput({ at, threshold, tMin, invoiceHash }) {
    const L = this.lots.get(at), pth = big(await this.client.lotPath(at)), { root } = await this.client.state();
    return { root: BigInt(root), threshold: BigInt(threshold), tMin: BigInt(tMin), invoiceHash: BigInt(invoiceHash),
      sk: this.sk, I: L.I, t: L.t, product: L.product, salt: L.salt, path: pth.path, idx: pth.idx };
  }
  async claim(args, hooks = {}) { return this.run('claim', await this.claimInput(args), hooks, args.note || 'green claim'); }

  // CBAM export declaration: proves the whole lot is the stated product and tonnes and that the
  // declared intensity is not below what it carries. Spends the lot, so one lot backs one declaration.
  async declareInput({ at, cn, declaredI, invoiceHash }) {
    const L = this.lots.get(at), pth = big(await this.client.lotPath(at)), { root } = await this.client.state();
    return { root: BigInt(root), cn: BigInt(cn ?? L.product), tExp: L.t, declaredI: BigInt(declaredI), invoiceHash: BigInt(invoiceHash),
      sk: this.sk, I: L.I, t: L.t, product: L.product, salt: L.salt, path: pth.path, idx: pth.idx };
  }
  async declare(args, hooks = {}) {
    const input = await this.declareInput(args);
    const tr = await this.run('declare', input, hooks, args.note || 'CBAM export declaration');
    if (tr.ok && !hooks.dryRun) { tr.declared = { ...this.lots.get(args.at), declaredI: input.declaredI }; this.lots.delete(args.at); }
    tr.input = input; return tr;
  }

  async closeInput() {
    const s = this.state, st = big(await this.client.lotPath(s.at)), { root, plantRoot } = await this.client.state();
    const tg = await this.client.closeTarget(this.plant.id);
    return { root: BigInt(root), plantRoot: BigInt(plantRoot), ...(await this.plantInputs()), closeT: BigInt(tg.closeT), closeC: BigInt(tg.closeC),
      drawnT: s.drawnT, drawnC: s.drawnC, stSalt: s.salt, stPath: st.path, stIdx: st.idx };
  }
  async close(hooks = {}) {
    const input = await this.closeInput(), tr = await this.run('close', input, hooks, 'year close');
    if (tr.ok) this.state.closed = true;
    tr.input = input; return tr;
  }
  // The intensity the rest of the pool has to carry so the year closes: (budget - drawn) / tonnes left, rounded up.
  remainderI() {
    const s = this.state, p = this.plant, left = p.cap - s.drawnT; if (left <= 0n) return null;
    const need = p.cap * p.gei - p.cap - s.drawnC; return need <= 0n ? 0n : (need + left - 1n) / left;
  }
}
