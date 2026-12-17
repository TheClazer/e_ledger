// Firm node screen: one firm's own machine. Its private book of lots, the proofs it makes, and the actions its role allows.
import { createRoot } from 'react-dom/client';
import { useEffect, useMemo, useState } from 'react';
import { api, usePoll, useAction, Masthead, Tabs, useTab, Tip, Hash, Chip, ActionResult, KIND_NAME, Tour,
  fmtT, fmtI, fmtEur, lakh, clock, ago, useNow, useSeen, PRODUCT } from '../shared/ui.jsx';

// newest first, whatever order the node sends them in
const newest = jobs => [...(jobs || [])].sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : b.n - a.n));
const jobStatus = j => (j.status === 'accepted' ? 'done' : j.status === 'rejected' || j.status === 'refused' ? 'error' : 'running');
const TONE = { rejected: 'bad', warn: 'bad', ok: 'ok', receive: 'ok', deliver: 'ok' };

// ---------- book ----------
function Book({ s, select, picked }) {
  const lots = s.lots || [];
  if (!lots.length) return <div className="sheet empty">{s.firm.kind === 'mill' ? 'No lots yet. Draw production from the plant pool on the Sell tab.' : 'No lots yet. Coil arrives here when a supplier\'s sale is accepted.'}</div>;
  return (
    <div className="sheet tbl-wrap">
      <table className="tbl">
        <thead><tr>{select && <th style={{ width: 36 }} />}<th>Lot</th><th>Product</th><th className="r">Tonnes</th><th className="r">Intensity</th><th>Came from</th><th>State</th></tr></thead>
        <tbody>
          {lots.map(l => (
            <tr key={l.at}>
              {select && <td><input type="checkbox" className="check" disabled={l.locked} checked={picked?.includes(l.at) || false} onChange={() => select(l.at)} aria-label={`Pick lot ${l.at}`} /></td>}
              <td><Tip plain tip={<>Position {l.at} in the registry's lot tree. Only its hash is public; tonnes, intensity and owner stay in this book.</>}><span className="num">#{l.at}</span></Tip></td>
              <td>{l.productName || PRODUCT[l.product]}{l.star ? <Tip plain tip="Carries a Green Steel Taxonomy star rating."> <span className="ok">★{l.star}</span></Tip> : null}</td>
              <td className="r num">{fmtT(l.tonnes)}</td>
              <td className="r"><Tip plain tip="Tonnes of CO2e per tonne of product, carried from the verified plant figure through every step."><span className="num">{fmtI(l.I)}</span></Tip></td>
              <td className="muted">{l.from || 'own plant pool'}</td>
              <td>{l.locked ? <Tip plain tip="Used by a proof that is waiting for the registry."><span className="mark mark--wait">In a proof</span></Tip> : <span className="mark mark--ok">Free</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------- proofs (outbox) ----------
function Proofs({ s }) {
  const [all, setAll] = useState(false);
  const jobs = newest(s.outbox);
  if (!jobs.length) return <div className="sheet empty">No proofs yet. Every draw, sale, processing step and declaration this firm makes is proved here first, then sent to the registry.</div>;
  const shown = all ? jobs : jobs.slice(0, 8);
  return (
    <div className="sheet sheet--pad">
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
    <div className="sheet sheet--pad">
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
    <div className="sheet">
      <p className="lede" style={{ padding: '16px 18px 0', margin: 0 }}>After a sale is accepted, the lot's private opening (tonnes, intensity, salt) goes to the buyer's node with the invoice. If the buyer is down, it waits here.</p>
      {d.length ? <table className="tbl"><thead><tr><th>Invoice</th><th>Buyer</th><th>State</th></tr></thead><tbody>
        {d.map((x, i) => <tr key={i}><td className="num">{x.invoice}</td><td>{x.to?.name || x.to}</td>
          <td>{x.status === 'delivered' ? <span className="mark mark--ok">Delivered</span> : x.status === 'refused' ? <><span className="mark mark--bad">Refused</span><span className="reason">{x.reason}</span></> : <span className="mark mark--wait">Waiting for the buyer</span>}</td></tr>)}
      </tbody></table> : <div className="empty">No deliveries yet.</div>}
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
  return (
    <div className="split">
      <div className="form">
        <div className="sheet sheet--pad">
          <div className="h2">Draw production from the plant pool</div>
          <p className="lede">Creates a lot at the plant's registered intensity ({fmtI(s.plant?.gei)} t CO2/t). The proof shows the pool still covers it.</p>
          <div className="row">
            <label className="field">Tonnes<input type="number" min="1" value={tonnes} onChange={e => setTonnes(e.target.value)} /></label>
            <button className="btn btn--go" data-tour="draw" disabled={draw.status === 'running'} onClick={() => runDraw(`Draw ${tonnes} t`, () => api('/api/issue', { tonnes: +tonnes }))}>Draw and prove</button>
          </div>
          <ActionResult s={draw} kind="issue" okText={() => 'Proved here and sent to the registry. The lot appears in the book once accepted.'} />
        </div>
        <div className="sheet sheet--pad">
          <div className="h2">Raise a GST e-invoice</div>
          <p className="lede">The firm's ERP writes the invoice to its export folder. The bridge reads it, checks the GSTIN, and asks this node to prove the sale against it.</p>
          <div className="row">
            <label className="field">Buyer<select value={buyer} onChange={e => setBuyer(e.target.value)}>{(s.buyers || []).map(b => <option key={b.key} value={b.key}>{b.name}</option>)}</select></label>
            <label className="field">Tonnes<input type="number" min="1" value={invT} onChange={e => setInvT(e.target.value)} /></label>
            <button className="btn btn--go" data-tour="invoice" disabled={inv.status === 'running' || !buyer} onClick={() => runInv(`Invoice ${invT} t`, () => api('/api/erp/invoice', { buyer, tonnes: +invT }))}>Raise invoice</button>
          </div>
          <ActionResult s={inv} kind="transfer" okText={o => <>Invoice <b className="num">{o.docNo}</b> is in the ERP folder. Watch the Proofs tab: the sale is proved and sent within a second or two.</>} />
        </div>
      </div>
      <aside className="sheet sheet--pad">
        <div className="h2">Plant pool</div>
        <dl className="kv" style={{ marginTop: 10 }}>
          <dt>Plant</dt><dd className="num">{s.plant?.ref}</dd>
          <dt>Registered</dt><dd className="num">{fmtI(s.plant?.gei)} t CO2/t</dd>
          <dt>Drawn</dt><dd className="num">{fmtT(s.pool?.drawnT)} t</dd>
          <dt>Year</dt><dd>{s.pool?.closed ? <span className="mark mark--wait">Closed</span> : <span className="mark mark--ok">Open</span>}</dd>
        </dl>
        <p className="muted" style={{ fontSize: 13 }}>Closing the year proves all verified output was issued or sold green without pushing the rest below the average. It cannot be undone for this pool.</p>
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
      <div className="sheet sheet--pad">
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
        <div className="sheet">
          <div style={{ padding: '16px 18px 4px' }} className="row">
            <div style={{ flex: 1, minWidth: 260 }}>
              <div className="h2">{p.problem.tonnesOut.toLocaleString('en-IN')} t GI coil, CBAM {p.problem.cbam.year}</div>
              <div className="muted" style={{ fontSize: 13 }}>Planned {ago(p.at)} · quotes collected and checked in {p.quoteMs} ms · solved in {r.solveMs} ms (HiGHS)</div>
            </div>
            <button className="btn btn--go" data-tour="order" disabled={ord.status === 'running'} onClick={() => runOrder('Send purchase orders', () => api('/api/order', { planId: p.id }))}>Send purchase orders</button>
          </div>
          <div className="tbl-wrap">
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
                      <td className="r num">₹{Number(o.priceInrPerT).toLocaleString('en-IN')}/t</td>
                      <td className="r num">{b?.tonnes ? <b>{fmtT(b.tonnes)} t</b> : <span className="faint">0</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '6px 18px 18px', display: 'grid', gap: 14 }}>
            <div className="bars">
              {[['This plan', r.plan.totalInr, 'ok'], ['Cheapest coil', r.cheapestCoil?.totalInr, 'muted']].map(([k, v, tone]) => (
                <div className="bar" key={k}>
                  <Tip plain tip={k === 'This plan' ? `Coil ${lakh(r.plan.coilInr)} + CBAM ${lakh(r.plan.cbamInr)} at a proven ${fmtI(r.plan.giIntensity)} t/t` : `Coil ${lakh(r.cheapestCoil?.coilInr)} + CBAM ${lakh(r.cheapestCoil?.cbamInr)} on the EU default value`}><span>{k}</span></Tip>
                  <div className="bar__track"><div className="bar__fill" data-tone={tone} style={{ width: `${(100 * v) / Math.max(r.plan.totalInr, r.cheapestCoil?.totalInr || 0)}%` }} /></div>
                  <span className="num" style={{ textAlign: "right", whiteSpace: "nowrap" }}>{lakh(v)}</span>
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
      <div className="sheet sheet--pad">
        <div className="h2">Galvanise hot-rolled coil into GI coil</div>
        <p className="lede">Pick up to two HR lots. The proof adds this plant's verified emissions ({fmtI(s.plant?.gei)} t/t) to the carried carbon and checks output ≤ input ÷ yield.</p>
        {hr.length ? (
          <table className="tbl"><thead><tr><th /><th>Lot</th><th className="r">Held</th><th className="r">Intensity</th><th className="r">Use (t)</th></tr></thead><tbody>
            {hr.map(l => (
              <tr key={l.at}>
                <td><input type="checkbox" checked={picked.includes(l.at)} onChange={() => toggle(l.at)} aria-label={`Use lot ${l.at}`} /></td>
                <td className="num">#{l.at} <span className="faint">{l.from}</span></td>
                <td className="r num">{fmtT(l.tonnes)}</td><td className="r num">{fmtI(l.I)}</td>
                <td className="r"><input className="num" style={{ width: 96, height: 30, textAlign: 'right', border: '1px solid var(--rule)', borderRadius: 6, padding: '0 8px' }}
                  type="number" disabled={!picked.includes(l.at)} value={use[l.at] ?? l.tonnes} onChange={e => setUse({ ...use, [l.at]: e.target.value })} /></td>
              </tr>))}
          </tbody></table>
        ) : <div className="empty">No free HR coil. Order coil on the Plan and buy tab.</div>}
        <div className="row" style={{ marginTop: 16 }}>
          <label className="field">GI coil out (t)<input type="number" value={outT === '' ? out : outT} onChange={e => setOutT(e.target.value)} /></label>
          <button className="btn btn--go" data-tour="process" disabled={!picked.length || st.status === 'running'} onClick={() => run(`Galvanise ${fmtT(total)} t`, () => api('/api/process', { ins, outT: out, product: 2 }))}>Process and prove</button>
        </div>
        <ActionResult s={st} kind="step" okText={() => 'Step proved and sent. The GI lot appears in the book once accepted.'} />
      </div>
      <aside className="sheet sheet--pad">
        <div className="h2">What the proof fixes</div>
        <ul style={{ margin: '8px 0 0', paddingLeft: 18, display: 'grid', gap: 6, fontSize: 13.5 }}>
          <li>Carbon out = own emissions + yield × carbon in</li><li>Tonnes out ≤ tonnes in ÷ {y}</li><li>Inputs are lots this firm holds, used once</li><li>Rounding always goes up, never down</li>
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
      <div className="sheet sheet--pad">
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
      <aside className="sheet sheet--pad">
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

// ---------- live rail: what this node is doing right now ----------
function Rail({ s }) {
  const ev = [...(s.events || [])].sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 7);
  const jobs = newest(s.outbox).slice(0, 4);
  return (
    <aside className="rail" data-tour="rail">
      <div className="sheet">
        <div className="rail__h">Latest proofs</div>
        {jobs.length ? <div className="chips">{jobs.map(j => (
          <Tip key={`${j.n}-${j.createdAt}`} plain tip={j.label}>
            <Chip kind={j.kind} argument={j.status === 'accepted' ? `entry #${j.entry?.n}` : jobStatus(j) === 'error' ? 'refused' : 'queued'} status={jobStatus(j)} expectedMs={j.proveMs || 1200} size={30} />
          </Tip>))}</div> : <div className="faint" style={{ fontSize: 13.5 }}>No proofs yet.</div>}
      </div>
      <div className="sheet">
        <div className="rail__h">Live activity</div>
        {ev.length ? <ul className="feed feed--rail">{ev.map((e, i) => (
          <li key={`${e.at}-${i}`}><time>{clock(e.at)}</time><span>{e.text}</span></li>))}</ul> : <div className="faint">Nothing yet.</div>}
      </div>
    </aside>
  );
}

const TOUR_COATER = [
  { sel: '[data-tour=pill]', title: 'Registry link', text: '<b>Registry link.</b> Green while the public registry answers. If it goes down, this node keeps proving and queues its proofs.' },
  { tab: 'plan', sel: '[data-tour=plan]', title: 'Plan and buy', text: '<b>Plan and buy.</b> Asks both mills for <b>proven</b> quotes and buys the cheapest mix once the EU carbon bill is counted.' },
  { tab: 'process', sel: '[data-tour=process]', title: 'Galvanise', text: '<b>Galvanise.</b> Turns bought coil into GI coil. The proof adds this plant\'s own verified emissions to the carried carbon.' },
  { tab: 'declare', sel: '[data-tour=declare]', title: 'Declare', text: '<b>Declare.</b> Proves the export figure, spends the lot and writes the file the EU importer checks.' },
  { tab: 'proofs', sel: '[data-tour=tab-proofs]', title: 'Proofs', text: '<b>Proofs.</b> Every proof this firm made, live: queued, accepted or refused, with the reason.' },
  { tab: 'tests', sel: '[data-tour=tests]', title: 'Rule tests', text: '<b>Rule tests.</b> Try real cheats. The circuit or the registry refuses them, never this screen.' },
  { sel: '[data-tour=rail]', title: 'Live rail', text: '<b>Live rail.</b> The latest proofs and what this node is doing right now.' },
];
const TOUR_MILL = [
  { sel: '[data-tour=pill]', title: 'Registry link', text: '<b>Registry link.</b> Green while the public registry answers. If it goes down, this node keeps proving and queues its proofs.' },
  { tab: 'sell', sel: '[data-tour=draw]', title: 'Draw', text: '<b>Draw.</b> Creates a lot from the plant\'s verified figure. The proof shows the pool still covers it.' },
  { tab: 'sell', sel: '[data-tour=invoice]', title: 'E-invoice', text: '<b>Raise an e-invoice.</b> The ERP writes it; the bridge checks the GSTIN and this node proves the sale against it.' },
  { tab: 'proofs', sel: '[data-tour=tab-proofs]', title: 'Proofs', text: '<b>Proofs.</b> Every draw and sale proof, live: queued, accepted or refused.' },
  { tab: 'deliveries', sel: '[data-tour=tab-deliveries]', title: 'Deliveries', text: '<b>Deliveries.</b> After a sale, the lot\'s private details go to the buyer\'s node, and wait here if it is down.' },
  { sel: '[data-tour=rail]', title: 'Live rail', text: '<b>Live rail.</b> The latest proofs and what this node is doing right now.' },
];

function App() {
  const [s, online] = usePoll('/api/status', 1000);
  useNow(5000);
  const proc = s?.firm.kind === 'processor';
  const ids = proc ? ['book', 'plan', 'process', 'declare', 'proofs', 'activity', 'tests'] : ['book', 'sell', 'proofs', 'deliveries', 'activity', 'tests'];
  const [tab, setTab] = useTab(ids, 'book');
  useEffect(() => { if (s) document.title = `${s.firm.name} · E-Ledger node`; }, [s?.firm.name]);
  if (!s) return <><Masthead title="Firm node" side={<span className="pill" data-on={online}>{online ? 'Connecting…' : 'Node offline'}</span>} /><main className="page"><div className="empty">Waiting for this firm's node…</div></main></>;
  const queued = (s.outbox || []).filter(j => jobStatus(j) === 'running').length;
  const last = newest(s.outbox)[0];
  const regOn = online && s.registry.online;
  const side = (
    <>
      <Tip down left plain tip={regOn ? <>Registry at {s.registry.url}. Lot tree mirrored ({s.registry.mirroredLots} hashes), last sync {ago(s.registry.lastSync)}.</> : <>The registry cannot be reached. This node keeps proving from its mirror of the lot tree; finished proofs wait in the outbox.</>}>
        <span className="pill" data-tour="pill" data-on={regOn}>{!online ? 'This node is offline' : s.registry.online ? 'Registry online' : 'Registry offline'}</span>
      </Tip>
      <Tour steps={proc ? TOUR_COATER : TOUR_MILL} setTab={setTab} />
      {last && <Tip down left plain tip={last.label}><Chip kind={last.kind} argument={last.status === 'accepted' ? `entry #${last.entry?.n}` : jobStatus(last) === 'error' ? 'refused' : 'queued'} status={jobStatus(last)} expectedMs={last.proveMs || 1200} size={28} /></Tip>}
    </>
  );
  const role = proc ? 'Processor' : 'Mill';
  return (
    <>
      <Masthead brand={`E-Ledger · ${role} node`} title={s.firm.name} lead="Proves on this machine:"
        rotate={proc ? ['every purchase', 'every coating step', 'every export'] : ['every draw', 'every sale', 'the year close']} side={side} variation={proc ? 3 : 2} />
      <main className="page" id="tour-stage">
        <div className="summary">
          <Tip plain tip="Synthetic GSTIN that passes the checksum; used on every e-invoice this firm raises."><span>GSTIN <b>{s.firm.gstin}</b></span></Tip>
          <Tip plain tip="The CCTS gazette row this firm's key is bound to at the registry."><span>Plant <b>{s.firm.ref}</b></span></Tip>
          <Tip plain tip="The plant's verified emission intensity from the CCTS gazette. Every lot this firm draws starts from this figure."><span>Verified <b>{fmtI(s.plant?.gei)}</b> t CO2/t</span></Tip>
          <Tip plain tip="Lots in this firm's private book. Only their hashes are at the registry."><span><b>{(s.lots || []).length}</b> lots · <b>{fmtT((s.lots || []).reduce((a, l) => a + l.tonnes, 0))}</b> t held</span></Tip>
          <Tip plain tip="This firm's public key, enrolled with the registry. The secret key never leaves this machine."><span>Key <Hash v={s.firm.pk} n={6} /></span></Tip>
        </div>
        <Tabs value={tab} onChange={setTab} tabs={[
          { id: 'book', label: 'Book', n: (s.lots || []).length },
          ...(proc ? [{ id: 'plan', label: 'Plan and buy' }, { id: 'process', label: 'Galvanise' }, { id: 'declare', label: 'Declare', n: (s.declarations || []).length }]
            : [{ id: 'sell', label: 'Draw and sell' }]),
          { id: 'proofs', label: 'Proofs', n: queued || null },
          ...(!proc ? [{ id: 'deliveries', label: 'Deliveries' }] : []),
          { id: 'activity', label: 'Activity' },
          { id: 'tests', label: 'Rule tests' },
        ]} />
        <div className="withrail" style={{ marginTop: 22 }}>
        <section className="panel" key={tab} style={{ paddingTop: 0 }}>
          {tab === 'book' && <Book s={s} />}
          {tab === 'sell' && <Sell s={s} />}
          {tab === 'plan' && <Plan s={s} />}
          {tab === 'process' && <Galvanise s={s} />}
          {tab === 'declare' && <Declare s={s} />}
          {tab === 'proofs' && <Proofs s={s} />}
          {tab === 'deliveries' && <Deliveries s={s} />}
          {tab === 'activity' && <Activity s={s} />}
          {tab === 'tests' && <RuleTests s={s} />}
        </section>
        <Rail s={s} />
        </div>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
