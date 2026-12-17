// Firm node screen: one firm's own machine. Its private book of lots, the proofs it makes, and the actions its role allows.
import { createRoot } from 'react-dom/client';
import { useEffect, useMemo, useState } from 'react';
import { api, usePoll, useAction, Masthead, Tabs, useTab, Tip, Hash, Chip, ActionResult, KIND_NAME, Tour,
  Stat, Panel, Meter, Spark, Cols, Pipeline, fmtT, fmtI, fmtEur, lakh, clock, ago, useNow, useSeen, PRODUCT } from '../shared/ui.jsx';

// newest first, whatever order the node sends them in
const newest = jobs => [...(jobs || [])].sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : b.n - a.n));
const jobStatus = j => (j.status === 'accepted' ? 'done' : j.status === 'rejected' || j.status === 'refused' ? 'error' : 'running');
const TONE = { rejected: 'bad', warn: 'bad', ok: 'ok', receive: 'ok', deliver: 'ok' };

// ---------- book ----------
function Book({ s, go }) {
  const lots = s.lots || [];
  const mill = s.firm.kind === 'mill';
  if (!lots.length) return (
    <div className="split">
      <div>
        <div className="h2">{mill ? 'No lots in the book yet' : 'No coil in the book yet'}</div>
        <p className="lede">{mill
          ? 'A lot is created when this mill draws production from its verified plant pool. Each draw is proved on this machine and recorded at the registry as a hash.'
          : 'Coil arrives here when a mill\'s sale to this firm is accepted at the registry. Start by asking the mills for proven quotes.'}</p>
        <button className="btn btn--go" onClick={() => go(mill ? 'sell' : 'plan')}>{mill ? 'Open Draw and sell' : 'Open Plan and buy'}</button>
      </div>
      <div className="sheet sheet--pad" style={{ background: 'var(--wash)' }}>
        <div className="h2">{mill ? 'Plant pool' : 'This plant'}</div>
        <dl className="kv" style={{ marginTop: 10 }}>
          <dt>Gazette row</dt><dd className="num">{s.plant?.ref}</dd>
          <dt>Verified</dt><dd className="num">{fmtI(s.plant?.gei)} t CO2/t</dd>
          {mill && <><dt>Drawn</dt><dd className="num">{fmtT(s.pool?.drawnT)} of {fmtT(s.plant?.cap)} t</dd></>}
        </dl>
        {mill && <div style={{ marginTop: 12 }}><Meter value={s.pool?.drawnT || 0} max={s.plant?.cap || 1} tone="brand" /></div>}
      </div>
    </div>
  );
  const held = lots.reduce((a, l) => a + l.tonnes, 0);
  const wI = held ? lots.reduce((a, l) => a + l.tonnes * l.I, 0) / held : 0;
  const maxI = Math.max(...lots.map(l => l.I), 0.0001);
  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12, alignItems: 'center' }}>
        <div className="muted" style={{ fontSize: 13 }}><b className="num" style={{ color: 'var(--ink)' }}>{lots.length}</b> {lots.length === 1 ? 'lot' : 'lots'} · <b className="num" style={{ color: 'var(--ink)' }}>{fmtT(held)}</b> t held · weighted <b className="num" style={{ color: 'var(--ink)' }}>{fmtI(wI)}</b> t CO2/t</div>
        <span className="faint" style={{ fontSize: 12.5 }}>Private to this firm. The registry holds only each lot's hash.</span>
      </div>
      <div className="tbl-wrap">
        <table className="tbl">
          <thead><tr><th>Lot</th><th>Product</th><th className="r">Tonnes</th><th className="r">Carbon carried</th><th>Came from</th><th>State</th></tr></thead>
          <tbody>
            {lots.map(l => (
              <tr key={l.at}>
                <td><Tip plain tip={<>Position {l.at} in the registry's lot tree. Only its hash is public; tonnes, intensity and owner stay in this book.</>}><span className="num">#{l.at}</span></Tip></td>
                <td>{l.productName || PRODUCT[l.product]}{l.star ? <Tip plain tip="Carries a Green Steel Taxonomy star rating."> <span className="ok">★{l.star}</span></Tip> : null}</td>
                <td className="r num">{fmtT(l.tonnes)}</td>
                <td className="r"><Tip plain tip="Tonnes of CO2e per tonne of product, carried from the verified plant figure through every step."><span className="inbar"><Meter value={l.I} max={maxI} /><span className="num">{fmtI(l.I)}</span></span></Tip></td>
                <td className="muted">{l.from || 'own plant pool'}</td>
                <td>{l.locked ? <Tip plain tip="Used by a proof that is waiting for the registry."><span className="mark mark--wait">In a proof</span></Tip> : <span className="mark mark--ok">Free</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

// ---------- proofs (outbox) ----------
function Proofs({ s }) {
  const [all, setAll] = useState(false);
  const jobs = newest(s.outbox);
  if (!jobs.length) return <div className="empty">No proofs yet. Every draw, sale, processing step and declaration this firm makes is proved here first, then sent to the registry.</div>;
  const shown = all ? jobs : jobs.slice(0, 8);
  return (
    <div>
      <div className="chips">
        {shown.map(j => (
          <div className="chipline" key={`${j.n}-${j.createdAt}`}>
            <Tip plain tip={<>{j.label}{j.reason && <div style={{ marginTop: 6 }}>Refused: {j.reason}</div>}</>}>
              <Chip kind={j.kind} argument={j.label} status={jobStatus(j)} expectedMs={Math.max(400, j.proveMs || 1500)} />
            </Tip>
            <div className="chipline__meta">
              {j.status === 'accepted' ? <>entry #{j.entry?.n} · proved in {j.proveMs} ms</>
                : jobStatus(j) === 'error' ? <span className="bad">{j.reason || j.entry?.reason || 'refused'}</span>
                : <Tip left plain tip="Proved on this machine. It waits here until the registry accepts it, so the firm keeps working while the registry is down."><span>queued for the registry</span></Tip>}
              <div className="faint">{ago(j.doneAt || j.createdAt)}</div>
            </div>
          </div>
        ))}
      </div>
      {jobs.length > 8 && <button className="btn btn--ghost" style={{ marginTop: 12 }} onClick={() => setAll(!all)}>{all ? 'Show recent only' : `Show all ${jobs.length}`}</button>}
    </div>
  );
}

// ---------- activity ----------
function Activity({ s }) {
  const ev = [...(s.events || [])].sort((a, b) => (a.at < b.at ? 1 : -1));
  const isNew = useSeen();
  return (
    <div>
      {ev.length ? <ul className="feed">{ev.map((e, i) => (
        <li key={`${e.at}-${i}`} style={isNew(`${e.at}-${e.text}`) ? { animation: 'arrive 1.6s ease' } : undefined}>
          <time>{clock(e.at)}</time><span className="k" data-tone={TONE[e.kind]}>{e.kind}</span><span>{e.text}</span>
        </li>))}</ul> : <div className="empty">Nothing yet.</div>}
    </div>
  );
}

function Deliveries({ s }) {
  const d = [...(s.deliveries || [])].reverse();
  return (
    <div>
      <p className="lede">After a sale is accepted, the lot's private opening (tonnes, intensity, salt) goes to the buyer's node with the invoice. If the buyer is down, it waits here.</p>
      {d.length ? <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Invoice</th><th>Buyer</th><th>State</th></tr></thead><tbody>
        {d.map((x, i) => <tr key={i}><td className="num">{x.invoice}</td><td>{x.to?.name || x.to}</td>
          <td>{x.status === 'delivered' ? <span className="mark mark--ok">Delivered</span> : x.status === 'refused' ? <><span className="mark mark--bad">Refused</span><span className="reason">{x.reason}</span></> : <span className="mark mark--wait">Waiting for the buyer</span>}</td></tr>)}
      </tbody></table></div> : <div className="empty">No deliveries yet.</div>}
    </div>
  );
}

// ---------- mill: draw and sell ----------
function Sell({ s }) {
  const [tonnes, setTonnes] = useState(1000);
  const [buyer, setBuyer] = useState(s.buyers?.[0]?.key || '');
  const [invT, setInvT] = useState(1000);
  const [draw, runDraw] = useAction();
  const [inv, runInv] = useAction();
  const [cl, runClose] = useAction();
  const cap = s.plant?.cap || 0, drawn = s.pool?.drawnT || 0;
  return (
    <div className="split">
      <div>
        <div className="step">
          <span className="step__n">1</span>
          <div className="step__body">
            <div className="h2">Draw production from the plant pool</div>
            <p className="lede">Creates a lot at the plant's registered intensity ({fmtI(s.plant?.gei)} t CO2/t). The proof shows the pool still covers it.</p>
            <div className="row">
              <label className="field">Tonnes<input type="number" min="1" value={tonnes} onChange={e => setTonnes(e.target.value)} /></label>
              <button className="btn btn--go" data-tour="draw" disabled={draw.status === 'running'} onClick={() => runDraw(`Draw ${tonnes} t`, () => api('/api/issue', { tonnes: +tonnes }))}>Draw and prove</button>
            </div>
            <ActionResult s={draw} kind="issue" okText={() => 'Proved here and sent to the registry. The lot appears in the book once accepted.'} />
          </div>
        </div>
        <div className="step">
          <span className="step__n">2</span>
          <div className="step__body">
            <div className="h2">Raise a GST e-invoice</div>
            <p className="lede">The firm's ERP writes the invoice to its export folder. The bridge reads it, checks the GSTIN, and asks this node to prove the sale against it.</p>
            <div className="row">
              <label className="field">Buyer<select value={buyer} onChange={e => setBuyer(e.target.value)}>{(s.buyers || []).map(b => <option key={b.key} value={b.key}>{b.name}</option>)}</select></label>
              <label className="field">Tonnes<input type="number" min="1" value={invT} onChange={e => setInvT(e.target.value)} /></label>
              <button className="btn btn--go" data-tour="invoice" disabled={inv.status === 'running' || !buyer} onClick={() => runInv(`Invoice ${invT} t`, () => api('/api/erp/invoice', { buyer, tonnes: +invT }))}>Raise invoice</button>
            </div>
            <ActionResult s={inv} kind="transfer" okText={o => <>Invoice <b className="num">{o.docNo}</b> is in the ERP folder. The sale is proved and sent within a second or two; follow it on the right.</>} />
          </div>
        </div>
      </div>
      <aside className="sheet sheet--pad" style={{ background: 'var(--wash)' }}>
        <div className="h2">Plant pool</div>
        <div style={{ margin: '12px 0 6px', display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }} className="muted">
          <span>Drawn this year</span><span className="num">{cap ? ((100 * drawn) / cap).toFixed(2) : 0}%</span></div>
        <Meter value={drawn} max={cap || 1} tone="brand" />
        <dl className="kv" style={{ marginTop: 14 }}>
          <dt>Gazette row</dt><dd className="num">{s.plant?.ref}</dd>
          <dt>Registered</dt><dd className="num">{fmtI(s.plant?.gei)} t CO2/t</dd>
          <dt>Drawn</dt><dd className="num">{fmtT(drawn)} t</dd>
          <dt>Verified output</dt><dd className="num">{fmtT(cap)} t</dd>
          <dt>Year</dt><dd>{s.pool?.closed ? <span className="mark mark--wait">Closed</span> : <span className="mark mark--ok">Open</span>}</dd>
        </dl>
        <p className="muted" style={{ fontSize: 12.5, margin: '14px 0 10px' }}>Closing the year proves everything issued stays within the verified output. It cannot be undone for this pool.</p>
        <button className="btn btn--ghost" disabled={s.pool?.closed || cl.status === 'running'} onClick={() => runClose('Year close', () => api('/api/close', {}))}>Close the year</button>
        <ActionResult s={cl} kind="close" okText={() => 'Year-close proof sent.'} />
      </aside>
    </div>
  );
}

// ---------- processor: plan and buy ----------
function Plan({ s }) {
  const [t, setT] = useState(1000);
  const [year, setYear] = useState(2026);
  const [pl, runPlan] = useAction();
  const [ord, runOrder] = useAction();
  const p = s.plan, r = p?.result;
  return (
    <div className="form">
      <div>
        <div className="h2">Plan coil for an EU order</div>
        <p className="lede">Asks each supplier's node for a quote with a claim proof (intensity below a figure, at least the tonnes needed), checks each proof at the registry, then picks the cheapest mix including the CBAM bill.</p>
        <div className="row">
          <label className="field">GI coil for the EU (t)<input type="number" min="1" value={t} onChange={e => setT(e.target.value)} /></label>
          <label className="field">CBAM year<select value={year} onChange={e => setYear(e.target.value)}>{[2026, 2027, 2028, 2030, 2034].map(y => <option key={y}>{y}</option>)}</select></label>
          <button className="btn btn--go" data-tour="plan" disabled={pl.status === 'running'} onClick={() => runPlan('Plan purchase', () => api('/api/plan', { tonnesOut: +t, year: +year }))}>Collect quotes and plan</button>
        </div>
        <ActionResult s={pl} kind="claim" />
      </div>
      {r && (
        <div className="sheet" style={{ borderColor: 'var(--rule-soft)' }}>
          <div style={{ padding: '16px 16px 12px' }} className="row">
            <div style={{ flex: 1, minWidth: 260 }}>
              <div className="h2">{p.problem.tonnesOut.toLocaleString('en-IN')} t GI coil, CBAM {p.problem.cbam.year}</div>
              <div className="muted" style={{ fontSize: 13 }}>Planned {ago(p.at)} · quotes collected and checked in {p.quoteMs} ms · solved in {r.solveMs} ms (HiGHS)</div>
            </div>
            <button className="btn btn--go" data-tour="order" disabled={ord.status === 'running'} onClick={() => runOrder('Send purchase orders', () => api('/api/order', { planId: p.id }))}>Send purchase orders</button>
          </div>
          <div style={{ borderTop: '1px solid var(--rule-soft)' }}>
            <table className="tbl">
              <thead><tr><th>Supplier</th><th>Carbon figure</th><th className="r">Intensity</th><th className="r">Price</th><th className="r">Buy</th></tr></thead>
              <tbody>
                {p.problem.offers.map((o, i) => {
                  const b = r.buy.find(x => x.supplier === o.supplier);
                  return (
                    <tr key={i}>
                      <td>{o.supplier}</td>
                      <td>{o.proven ? <Tip plain tip={<>{o.note}. Checked in {o.checkMs} ms. Quote {o.quoteId}.</>}><span className="mark mark--ok">Proven</span></Tip>
                        : <Tip plain tip={o.note}><span className="mark mark--wait">No ledger</span></Tip>}</td>
                      <td className="r num">{o.proven ? `≤ ${fmtI(o.I)}` : 'EU default'}</td>
                      <td className="r num">{o.priceInrPerT ? `₹${Number(o.priceInrPerT).toLocaleString('en-IN')}/t` : <span className="faint">no quote</span>}</td>
                      <td className="r num">{b?.tonnes ? <b>{fmtT(b.tonnes)} t</b> : <span className="faint">0</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '14px 16px 16px', display: 'grid', gap: 14, borderTop: '1px solid var(--rule-soft)' }}>
            <div className="hbars">
              {[['This plan', r.plan.totalInr, 'ok'], ['Cheapest coil', r.cheapestCoil?.totalInr, 'muted']].map(([k, v, tone]) => (
                <div className="hbar" key={k}>
                  <Tip plain tip={k === 'This plan' ? `Coil ${lakh(r.plan.coilInr)} + CBAM ${lakh(r.plan.cbamInr)} at a proven ${fmtI(r.plan.giIntensity)} t/t` : `Coil ${lakh(r.cheapestCoil?.coilInr)} + CBAM ${lakh(r.cheapestCoil?.cbamInr)} on the EU default value`}><span>{k}</span></Tip>
                  <Meter value={v || 0} max={Math.max(r.plan.totalInr, r.cheapestCoil?.totalInr || 0)} tone={tone} />
                  <span className="num">{lakh(v)}</span>
                </div>
              ))}
            </div>
            <div className="callout" data-tone="ok">
              <b>{lakh(r.saveInr)} lower</b> than buying the cheapest coil ({fmtEur(r.cbamPerT.planEur)}/t CBAM against {fmtEur(r.cbamPerT.defaultEur)}/t on the default).
            </div>
          </div>
        </div>
      )}
      {ord.status !== 'idle' && <ActionResult s={ord} kind="transfer" okText={o => <ul style={{ margin: 0, paddingLeft: 18 }}>{o.map((x, i) => <li key={i}>{fmtT(x.tonnes)} t from {x.supplier}: {x.status}</li>)}</ul>} />}
    </div>
  );
}

function Galvanise({ s }) {
  const hr = (s.lots || []).filter(l => l.product === 1 && !l.locked);
  const [picked, setPicked] = useState([]);
  const [use, setUse] = useState({});
  const [outT, setOutT] = useState('');
  const [st, run] = useAction();
  const toggle = at => setPicked(p => (p.includes(at) ? p.filter(x => x !== at) : p.length >= 2 ? [p[1], at] : [...p, at]));
  const ins = picked.map(at => ({ at, use: +(use[at] ?? hr.find(l => l.at === at)?.tonnes ?? 0) }));
  const total = ins.reduce((a, b) => a + b.use, 0);
  const y = s.firm.yield || 1.05;
  const out = outT === '' ? Math.floor((total / y) * 1000) / 1000 : +outT;
  return (
    <div className="split">
      <div>
        <div className="h2">Galvanise hot-rolled coil into GI coil</div>
        <p className="lede">Pick up to two HR lots. The proof adds this plant's verified emissions ({fmtI(s.plant?.gei)} t/t) to the carried carbon and checks output ≤ input ÷ yield.</p>
        {hr.length ? (
          <div className="tbl-wrap"><table className="tbl"><thead><tr><th /><th>Lot</th><th className="r">Held</th><th className="r">Intensity</th><th className="r">Use (t)</th></tr></thead><tbody>
            {hr.map(l => (
              <tr key={l.at}>
                <td><input type="checkbox" className="check" checked={picked.includes(l.at)} onChange={() => toggle(l.at)} aria-label={`Use lot ${l.at}`} /></td>
                <td className="num">#{l.at} <span className="faint">{l.from}</span></td>
                <td className="r num">{fmtT(l.tonnes)}</td><td className="r num">{fmtI(l.I)}</td>
                <td className="r"><input className="num" style={{ width: 96, height: 30, textAlign: 'right', border: '1px solid var(--rule)', borderRadius: 6, padding: '0 8px' }}
                  type="number" disabled={!picked.includes(l.at)} value={use[l.at] ?? l.tonnes} onChange={e => setUse({ ...use, [l.at]: e.target.value })} /></td>
              </tr>))}
          </tbody></table></div>
        ) : <div className="empty">No free HR coil. Order coil on the Plan and buy tab.</div>}
        <div className="row" style={{ marginTop: 16 }}>
          <label className="field">GI coil out (t)<input type="number" value={outT === '' ? out : outT} onChange={e => setOutT(e.target.value)} /></label>
          <button className="btn btn--go" data-tour="process" disabled={!picked.length || st.status === 'running'} onClick={() => run(`Galvanise ${fmtT(total)} t`, () => api('/api/process', { ins, outT: out, product: 2 }))}>Process and prove</button>
        </div>
        <ActionResult s={st} kind="step" okText={() => 'Step proved and sent. The GI lot appears in the book once accepted.'} />
      </div>
      <aside className="sheet sheet--pad" style={{ background: 'var(--wash)' }}>
        <div className="h2">What the proof fixes</div>
        <ul style={{ margin: '8px 0 0', paddingLeft: 18, display: 'grid', gap: 6, fontSize: 13.5 }}>
          <li>Carbon out = (own emissions × tonnes out + carbon in) ÷ tonnes out</li><li>Tonnes out ≤ tonnes in (default uses the {y} yield)</li><li>Inputs are lots this firm holds, used once</li><li>Carbon is floored at 4 decimals (under 0.0001 t/t per step)</li>
        </ul>
      </aside>
    </div>
  );
}

function Declare({ s }) {
  const gi = (s.lots || []).filter(l => l.product === 2 && !l.locked);
  const [lot, setLot] = useState('');
  const [sb, setSb] = useState(() => String(4821000 + Math.floor(Math.random() * 999)));
  const [year, setYear] = useState(2026);
  const [st, run] = useAction();
  useEffect(() => { if (!lot && gi[0]) setLot(String(gi[0].at)); }, [gi.length]);
  return (
    <div className="split">
      <div>
        <div className="h2">Declare a lot for export (CBAM)</div>
        <p className="lede">Spends the lot and writes a declaration file for the EU importer: CN code, tonnes, declared intensity and the shipping bill, with the proof. Nothing about suppliers or prices.</p>
        <div className="row">
          <label className="field">GI lot<select value={lot} onChange={e => setLot(e.target.value)}>{gi.length ? gi.map(l => <option key={l.at} value={l.at}>#{l.at} · {fmtT(l.tonnes)} t at {fmtI(l.I)}</option>) : <option value="">No free GI lot</option>}</select></label>
          <label className="field">Shipping bill<input value={sb} onChange={e => setSb(e.target.value)} /></label>
          <label className="field">Year<select value={year} onChange={e => setYear(e.target.value)}>{[2026, 2027, 2028].map(y => <option key={y}>{y}</option>)}</select></label>
          <button className="btn btn--go" data-tour="declare" disabled={!lot || st.status === 'running'} onClick={() => run(`Declare lot #${lot}`, () => api('/api/declare', { lotAt: +lot, shippingBill: sb, year: +year }))}>Declare and prove</button>
        </div>
        <ActionResult s={st} kind="declare" okText={() => <>Declaration proved and sent. The file appears on the right once the registry accepts it.</>} />
      </div>
      <aside className="sheet sheet--pad" style={{ background: 'var(--wash)' }}>
        <div className="h2">Files for the EU importer</div>
        {(s.declarations || []).length ? (
          <ul style={{ margin: '10px 0 0', padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
            {[...s.declarations].reverse().map(f => <li key={f} className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="num">{f}</span><a href={`/api/declarations/${f}`} download={f}>Download</a></li>)}
          </ul>
        ) : <p className="muted">None yet.</p>}
        <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>Send the file to the importer. They check it at the EU importer screen.</p>
      </aside>
    </div>
  );
}

// ---------- rule tests ----------
/** A cheat that a proof could be made for still has to pass the registry: follow that job until it is decided. */
function RegistryVerdict({ s, job, label }) {
  const j = (s.outbox || []).find(x => x.n === job.n && x.createdAt === job.createdAt) || job;
  const st = jobStatus(j);
  return (
    <div style={{ marginTop: 16 }}>
      <Chip kind={j.kind} name={label} argument={st === 'running' ? 'waiting for the registry' : st === 'done' ? `accepted, entry #${j.entry?.n}` : 'refused by the registry'} status={st} expectedMs={1200} />
      {st === 'error' && <div className="callout" data-tone="bad"><b>Refused by the registry.</b> {j.reason || j.entry?.reason}</div>}
      {st === 'done' && <div className="callout" data-tone="bad"><b>The registry accepted it.</b> This cheat was not stopped; report it.</div>}
    </div>
  );
}
function RuleTests({ s }) {
  const lots = s.lots || [];
  const isProc = s.firm.kind === 'processor';
  const declared = (s.outbox || []).filter(j => j.kind === 'declare' && j.status === 'accepted').map(j => j.locks?.[0]).filter(x => x != null);
  const gi = lots.filter(l => l.product === 2 && !l.locked);
  const any = lots.filter(l => !l.locked);
  const [lot, setLot] = useState({});
  const [st, run] = useAction();
  const TESTS = [
    isProc && { id: 'edit-book', title: 'Edit my own book', what: 'Change a GI lot\'s intensity to 1.5 in this firm\'s own records, then declare at 1.5.', expect: 'The declarant does not hold this lot as stated', lots: gi, body: at => ({ lotAt: at, value: 1.5 }) },
    isProc && { id: 'declare-low', title: 'Declare below the carried carbon', what: 'Declare a GI lot at 1.5 t/t while it carries more.', expect: 'Declared intensity is below the carbon the lot carries', lots: gi, body: at => ({ lotAt: at, value: 1.5 }) },
    isProc && { id: 'declare-again', title: 'Declare the same lot twice', what: 'Re-declare a lot already declared, on a new shipping bill.', expect: 'Already spent', lots: declared.map(at => ({ at, tonnes: null })), body: at => ({ lotAt: at }) },
    { id: 'oversell', title: 'Sell more than the lot holds', what: 'Try to sell 1 t more than a lot contains.', expect: 'Sells more tonnes than the lot holds', lots: any, body: at => ({ lotAt: at }) },
  ].filter(Boolean);
  return (
    <div className="form">
      <p className="lede" data-tour="tests" style={{ marginBottom: 0 }}>Each test runs the real code path with a cheat in it. What stops it is the circuit (no proof can be made) or the registry, never this screen.</p>
      {TESTS.map(t => {
        const chosen = lot[t.id] ?? t.lots[0]?.at;
        return (
          <div className="sheet sheet--pad" key={t.id}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <div style={{ flex: 1, minWidth: 260 }}>
                <div className="h2">{t.title}</div>
                <div className="muted" style={{ fontSize: 13.5 }}>{t.what} <Tip plain tip={`Expected answer: “${t.expect}”`}><span className="faint">Expected result</span></Tip></div>
              </div>
              <div className="row">
                <label className="field">Lot<select value={chosen ?? ''} onChange={e => setLot({ ...lot, [t.id]: +e.target.value })}>
                  {t.lots.length ? t.lots.map(l => <option key={l.at} value={l.at}>#{l.at}{l.tonnes != null ? ` · ${fmtT(l.tonnes)} t` : ''}</option>) : <option value="">none available</option>}</select></label>
                <button className="btn btn--bad" disabled={chosen == null || st.status === 'running'} onClick={() => run(t.title, () => api(`/api/cheat/${t.id}`, t.body(chosen)))}>Try it</button>
              </div>
            </div>
          </div>
        );
      })}
      {st.status === 'done' && st.out?.n != null ? <RegistryVerdict s={s} job={st.out} label={st.label} /> : <ActionResult s={st} kind="declare" />}
    </div>
  );
}

// ---------- who this firm trades with: suppliers -> this firm -> buyers / EU ----------
const recent = (iso, ms = 9000) => iso && Date.now() - new Date(iso) < ms;
function Lane({ s }) {
  const mill = s.firm.kind === 'mill';
  const nameOf = k => s.buyers?.find(b => b.key === k)?.name || k;
  const ev = s.events || [];
  const lastEv = kind => ev.filter(e => e.kind === kind).map(e => e.at).sort().pop();
  const jobs = s.outbox || [];
  const lastJob = kind => jobs.filter(j => j.kind === kind).map(j => j.doneAt || j.createdAt).sort().pop();
  let ins, outs, inLive, outLive;
  if (mill) {
    ins = [{ name: `Plant pool ${s.plant?.ref}`, sub: `verified ${fmtI(s.plant?.gei)} t CO2/t`, tone: 'ok' }];
    const to = [...new Set((s.deliveries || []).map(d => d.to?.name || d.to))];
    outs = to.length ? to.map(n => ({ name: n, sub: `${(s.deliveries || []).filter(d => (d.to?.name || d.to) === n).length} invoices delivered`, tone: 'ok' }))
      : [{ name: 'No buyer yet', sub: 'appears after the first sale', ghost: true }];
    inLive = recent(lastJob('issue')); outLive = recent(lastEv('deliver')) || recent(lastJob('transfer'));
  } else {
    const fromLots = (s.lots || []).map(l => l.from).filter(Boolean);
    const names = [...new Set([...(s.suppliers || []).map(nameOf), ...fromLots])];
    ins = names.map(n => {
      const o = s.plan?.problem?.offers?.find(x => x.supplier === n);
      return { name: n, sub: o?.proven ? `proven ≤ ${fmtI(o.I)} t CO2/t` : 'supplier', tone: o?.proven ? 'ok' : undefined };
    });
    const nDecl = (s.declarations || []).length;
    outs = [{ name: 'EU importer', sub: nDecl ? `${nDecl} declaration file${nDecl > 1 ? 's' : ''}` : 'no declaration yet', tone: nDecl ? 'brand' : undefined, ghost: !nDecl }];
    inLive = recent(lastEv('receive')); outLive = recent(lastJob('declare'));
  }
  const held = (s.lots || []).reduce((a, l) => a + l.tonnes, 0);
  const N = n => (
    <div className={`node${n.ghost ? ' node--ghost' : ''}`} data-tone={n.tone} key={n.name}>
      <span className="node__dot" /><span><b>{n.name}</b><small>{n.sub}</small></span>
    </div>
  );
  return (
    <Panel title="Where this firm sits in the chain" meta="only this firm's own partners" pad={false} tour="lane">
      <div className="lane">
        <div className="lane__col">{ins.map(N)}</div>
        <div className="wire" data-live={!!inLive} />
        <div className="node node--self" data-tone="brand">
          <span className="node__dot" />
          <Tip plain tip={<>Signs with key <span className="mono">{s.firm.pk}</span>. The secret key never leaves this machine.</>}><span><b>{s.firm.name}</b><small>this machine · {fmtT(held)} t held</small></span></Tip>
        </div>
        <div className="wire" data-live={!!outLive} />
        <div className="lane__col">{outs.map(N)}</div>
        <div className="lane__reg">
          <span className={`mark ${s.registry.online ? 'mark--ok' : 'mark--bad'}`}>Public registry {s.registry.online ? 'online' : 'offline'}</span>
          <span className="faint">receives proofs and hashes only, never names, tonnes or prices</span>
        </div>
      </div>
    </Panel>
  );
}

function Side({ s }) {
  const jobs = newest(s.outbox);
  const ev = [...(s.events || [])].sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 6);
  return (
    <aside className="side" data-tour="rail">
      <Panel title="Latest proof" live meta={jobs[0] ? ago(jobs[0].doneAt || jobs[0].createdAt) : null}>
        <Pipeline job={jobs[0]} />
      </Panel>
      <Panel title="Live activity" pad={false}>
        <div className="pb" style={{ paddingTop: 6 }}>
          {ev.length ? <ul className="feed feed--side">{ev.map((e, i) => (
            <li key={`${e.at}-${i}`}><time>{clock(e.at)}</time><span>{e.text}</span></li>))}</ul> : <div className="faint" style={{ fontSize: 13 }}>Nothing yet.</div>}
        </div>
      </Panel>
    </aside>
  );
}

const TOUR_COATER = [
  { sel: '[data-tour=lane]', title: 'The chain', text: '<b>Where this firm sits.</b> Its own suppliers and buyers. A dot runs along a link when lots move.' },
  { sel: '[data-tour=pill]', title: 'Registry link', text: '<b>Registry link.</b> Green while the public registry answers. If it goes down, this node keeps proving and queues its proofs.' },
  { tab: 'plan', sel: '[data-tour=plan]', title: 'Plan and buy', text: '<b>Plan and buy.</b> Asks both mills for <b>proven</b> quotes and buys the cheapest mix once the EU carbon bill is counted.' },
  { tab: 'process', sel: '[data-tour=process]', title: 'Galvanise', text: '<b>Galvanise.</b> Turns bought coil into GI coil. The proof adds this plant\'s own verified emissions to the carried carbon.' },
  { tab: 'declare', sel: '[data-tour=declare]', title: 'Declare', text: '<b>Declare.</b> Proves the export figure, spends the lot and writes the file the EU importer checks.' },
  { tab: 'proofs', sel: '[data-tour=tab-proofs]', title: 'Proofs', text: '<b>Proofs.</b> Every proof this firm made, live: queued, accepted or refused, with the reason.' },
  { tab: 'tests', sel: '[data-tour=tests]', title: 'Rule tests', text: '<b>Rule tests.</b> Try real cheats. The circuit or the registry refuses them, never this screen.' },
  { sel: '[data-tour=rail]', title: 'Live side', text: '<b>Latest proof.</b> Follow each proof from this machine to the registry\'s record, with the time each stage took.' },
];
const TOUR_MILL = [
  { sel: '[data-tour=lane]', title: 'The chain', text: '<b>Where this firm sits.</b> Its own suppliers and buyers. A dot runs along a link when lots move.' },
  { sel: '[data-tour=pill]', title: 'Registry link', text: '<b>Registry link.</b> Green while the public registry answers. If it goes down, this node keeps proving and queues its proofs.' },
  { tab: 'sell', sel: '[data-tour=draw]', title: 'Draw', text: '<b>Draw.</b> Creates a lot from the plant\'s verified figure. The proof shows the pool still covers it.' },
  { tab: 'sell', sel: '[data-tour=invoice]', title: 'E-invoice', text: '<b>Raise an e-invoice.</b> The ERP writes it; the bridge checks the GSTIN and this node proves the sale against it.' },
  { tab: 'proofs', sel: '[data-tour=tab-proofs]', title: 'Proofs', text: '<b>Proofs.</b> Every draw and sale proof, live: queued, accepted or refused.' },
  { tab: 'deliveries', sel: '[data-tour=tab-deliveries]', title: 'Deliveries', text: '<b>Deliveries.</b> After a sale, the lot\'s private details go to the buyer\'s node, and wait here if it is down.' },
  { sel: '[data-tour=rail]', title: 'Live side', text: '<b>Latest proof.</b> Follow each proof from this machine to the registry\'s record, with the time each stage took.' },
];

function App() {
  const [s, online] = usePoll('/api/status', 1000);
  useNow(3000);
  const proc = s?.firm.kind === 'processor';
  const ids = proc ? ['book', 'plan', 'process', 'declare', 'proofs', 'activity', 'tests'] : ['book', 'sell', 'proofs', 'deliveries', 'activity', 'tests'];
  const [tab, setTab] = useTab(ids, 'book');
  useEffect(() => { if (s) document.title = `${s.firm.name} · E-Ledger node`; }, [s?.firm.name]);
  if (!s) return <><Masthead title="Firm node" side={<span className="pill" data-on={online}>{online ? 'Connecting…' : 'Node offline'}</span>} /><main className="page"><div className="empty">Waiting for this firm's node…</div></main></>;
  const jobs = s.outbox || [];
  const queued = jobs.filter(j => jobStatus(j) === 'running').length;
    const regOn = online && s.registry.online;
  const lots = s.lots || [];
  const held = lots.reduce((a, l) => a + l.tonnes, 0);
    const side = (
    <>
      <Tip down left plain tip={regOn ? <>Registry at {s.registry.url}. Lot tree mirrored ({s.registry.mirroredLots} hashes), last sync {ago(s.registry.lastSync)}.</> : <>The registry cannot be reached. This node keeps proving from its mirror of the lot tree; finished proofs wait in the outbox.</>}>
        <span className="pill" data-tour="pill" data-on={regOn}>{!online ? 'This node is offline' : s.registry.online ? 'Registry online' : 'Registry offline'}</span>
      </Tip>
      <Tour steps={proc ? TOUR_COATER : TOUR_MILL} setTab={setTab} />
    </>
  );
  const role = proc ? 'Processor node' : 'Mill node';
  const plan = s.plan?.result;
  return (
    <>
      <Masthead title={s.firm.name} role={<>{role} · GSTIN {s.firm.gstin}</>} lead="Proves here:"
        rotate={proc ? ['every purchase', 'every coating step', 'every export'] : ['every draw', 'every sale', 'the year close']} side={side} variation={proc ? 3 : 2} />
      <main className="page" id="tour-stage">
        <div className="overview">
        <div className="summary summary--col">
          <Stat k="Held in the book" tip="Tonnes across this firm's private lots. Only their hashes are at the registry." v={fmtT(held)} unit="t" x={<>{lots.length} lot{lots.length === 1 ? '' : 's'}{lots.some(l => l.locked) ? ' · some in a proof' : ''}</>} />
          <Stat k="Verified plant figure" tip="The plant's verified emission intensity from the CCTS gazette row this firm's key is bound to." v={fmtI(s.plant?.gei)} unit="t CO2/t" x={<span className="num">{s.firm.ref}</span>} />
          {proc
            ? <Stat k="Last plan saving" tip="Saving of the last purchase plan against buying the cheapest coil and paying CBAM on the EU default." v={plan ? lakh(plan.saveInr).replace(' lakh', '') : '—'} unit={plan ? 'lakh' : ''} tone={plan ? 'ok' : ''} x={plan ? <>{fmtEur(plan.cbamPerT.planEur)}/t CBAM vs {fmtEur(plan.cbamPerT.defaultEur)}/t</> : 'no plan yet'} />
            : <Stat k="Plant pool drawn" tip="Share of the plant's verified yearly output already drawn into lots." v={s.plant?.cap ? ((100 * (s.pool?.drawnT || 0)) / s.plant.cap).toFixed(2) : '0'} unit="%" x={<Meter value={s.pool?.drawnT || 0} max={s.plant?.cap || 1} tone="brand" style={{ width: 140 }} />} />}
        </div>
        <Lane s={s} />
        </div>
        <div className="console">
          <div className="workspace">
            <Tabs value={tab} onChange={setTab} tabs={[
              { id: 'book', label: 'Book', n: lots.length },
              ...(proc ? [{ id: 'plan', label: 'Plan and buy' }, { id: 'process', label: 'Galvanise' }, { id: 'declare', label: 'Declare', n: (s.declarations || []).length }]
                : [{ id: 'sell', label: 'Draw and sell' }]),
              { id: 'proofs', label: 'Proofs', n: queued || null },
              ...(!proc ? [{ id: 'deliveries', label: 'Deliveries' }] : []),
              { id: 'activity', label: 'Activity' },
              { id: 'tests', label: 'Rule tests' },
            ]} />
            <section className="panel" key={tab}>
              {tab === 'book' && <Book s={s} go={setTab} />}
              {tab === 'sell' && <Sell s={s} />}
              {tab === 'plan' && <Plan s={s} />}
              {tab === 'process' && <Galvanise s={s} />}
              {tab === 'declare' && <Declare s={s} />}
              {tab === 'proofs' && <Proofs s={s} />}
              {tab === 'deliveries' && <Deliveries s={s} />}
              {tab === 'activity' && <Activity s={s} />}
              {tab === 'tests' && <RuleTests s={s} />}
            </section>
          </div>
          <Side s={s} />
        </div>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
