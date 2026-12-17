// Registry screen: the public side. Shows every decision as it happens and what the registry keeps for it.
import { createRoot } from 'react-dom/client';
import { useEffect, useMemo, useState } from 'react';
import { api, Masthead, Tabs, useTab, Tip, Hash, Chip, KIND_NAME, clock, ago, useNow, useSeen, fmtT, Tour, Stat, Panel, Meter } from '../shared/ui.jsx';

const RULE_HELP = {
  issue: 'A mill draws a lot from its verified plant pool. The proof shows the lot is within the pool and at the plant\'s registered intensity.',
  step: 'A processor turns input lots into an output lot. The proof shows carbon and tonnes are carried through with its own verified emissions added.',
  transfer: 'A sale bound to a GST e-invoice. The proof shows the buyer gets exactly what the seller held, and the invoice hash is fixed into the proof.',
  declare: 'An export declaration for CBAM. The proof shows the declared intensity is at least the carbon the lot carries; the lot is spent.',
  close: 'Year close for a plant pool. The proof shows everything issued stays within the verified output.',
};

function useRegistry() {
  const [state, setState] = useState(null);
  const [log, setLog] = useState([]);
  const [claims, setClaims] = useState([]);
  const [online, setOnline] = useState(true);
  useEffect(() => {
    let es, live = true, poll;
    const load = async () => {
      try {
        const [s, l] = await Promise.all([api('/api/state'), api('/api/log?since=0')]);
        if (!live) return; setState(s); setLog(l); setOnline(true);
      } catch { if (live) setOnline(false); }
    };
    const connect = () => {
      es = new EventSource('/api/events');
      es.onopen = () => { setOnline(true); load(); };
      es.onmessage = ev => {
        const m = JSON.parse(ev.data);
        if (m.type === 'entry') {
          setLog(l => (l.some(e => e.n === m.data.entry.n) ? l : [...l, m.data.entry]));
          if (m.data.registry) setState(s => ({ ...s, ...m.data.registry }));
        } else if (m.type === 'claim') setClaims(c => [{ ...m.data, at: new Date().toISOString(), id: Math.random() }, ...c].slice(0, 50));
      };
      es.onerror = () => setOnline(false);
    };
    load(); connect();
    poll = setInterval(() => api('/api/state').then(s => { setState(s); setOnline(true); }).catch(() => setOnline(false)), 4000);
    return () => { live = false; es?.close(); clearInterval(poll); };
  }, []);
  return { state, log, claims, online };
}

function Stored({ e }) {
  const added = (e.added || []).filter(x => x != null);
  if (!e.ok) return <span className="faint">nothing</span>;
  const spent = e.signals ? 'spent tags in the proof\'s public signals' : '';
  return (
    <Tip plain left tip={<>
      <div>New lot hashes at positions {added.length ? added.join(', ') : '(none)'}.</div>
      <div style={{ marginTop: 4 }}>New tree root:</div><div className="mono">{e.root}</div>
      {spent && <div style={{ marginTop: 4 }}>Plus the {spent}.</div>}
    </>}>
      <span>{added.length ? `${added.length} lot hash${added.length > 1 ? 'es' : ''}` : 'spent tag only'}</span>
    </Tip>
  );
}

function Decisions({ log, onOpen }) {
  const isNew = useSeen();
  useNow(10000);
  const rows = [...log].reverse();
  if (!rows.length) return <div className="empty">No decisions yet. Every proof a firm submits appears here the moment it is checked.</div>;
  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <thead><tr><th style={{ width: 52 }}>#</th><th className="hide-sm">Time</th><th>Rule</th><th>Outcome</th><th className="hide-sm">Kept</th><th className="r">Check</th></tr></thead>
        <tbody>
          {rows.map(e => (
            <tr key={e.n} data-click data-new={isNew(e.n) || undefined} onClick={() => onOpen(e.n)}>
              <td className="num faint">{e.n}</td>
              <td className="hide-sm"><Tip plain tip={new Date(e.at).toString()}><span className="num">{clock(e.at)}</span></Tip></td>
              <td><Tip plain tip={RULE_HELP[e.kind] || e.kind}><span>{KIND_NAME[e.kind] || e.kind}</span></Tip></td>
              <td>{e.ok ? <span className="mark mark--ok">Accepted</span>
                : <><span className="mark mark--bad">Refused</span><span className="reason">{e.reason}</span></>}</td>
              <td className="hide-sm"><Stored e={e} /></td>
              <td className="r num">{e.verifyMs != null ? `${e.verifyMs} ms` : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Inspect({ log, n, setN }) {
  const e = log.find(x => x.n === n) || log[log.length - 1];
  if (!e) return <div className="empty">Nothing stored yet.</div>;
  const signals = e.signals || [];
  return (
    <div className="split">
      <div>
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <div className="h2">Entry #{e.n} · {KIND_NAME[e.kind] || e.kind}</div>
            <div className="muted" style={{ fontSize: 13 }}>{new Date(e.at).toLocaleString('en-GB')} · {e.ok ? 'accepted' : 'refused'}</div>
          </div>
          <div className="row" style={{ gap: 6 }}>
            <button className="btn btn--ghost" disabled={e.n <= 1} onClick={() => setN(e.n - 1)}>Older</button>
            <button className="btn btn--ghost" disabled={e.n >= log.length} onClick={() => setN(e.n + 1)}>Newer</button>
          </div>
        </div>
        <dl className="kv">
          <dt>Proof size</dt><dd className="num">{e.bytes} bytes</dd>
          <dt>Checked in</dt><dd className="num">{e.verifyMs != null ? `${e.verifyMs} ms` : '—'}</dd>
          {!e.ok && <><dt>Reason</dt><dd className="bad">{e.reason}</dd></>}
          <dt>Public signals</dt>
          <dd>{signals.length ? <div style={{ display: 'grid', gap: 4 }}>{signals.map((s, i) => <Hash key={i} v={s} n={10} />)}</div> : <span className="faint">none kept</span>}</dd>
          {e.ok && <><dt>Tree root after</dt><dd><Hash v={e.root} n={10} /></dd></>}
        </dl>
        <details className="fold" style={{ marginTop: 18 }}>
          <summary>The whole stored record</summary>
          <pre className="raw">{JSON.stringify(e, null, 2)}</pre>
        </details>
      </div>
      <aside className="sheet sheet--pad" style={{ background: 'var(--wash)' }}>
        <div className="h2">What is not here</div>
        <p className="lede" style={{ margin: '6px 0 12px' }}>Every value above is a field element: a hash, a spent tag, a tree root or a rule parameter. The registry never receives:</p>
        <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6 }}>
          <li>firm names or GSTINs</li><li>prices or invoice amounts</li><li>tonnes held by any firm</li><li>which mill supplied which processor</li>
        </ul>
        <p className="muted" style={{ fontSize: 13, marginTop: 14, marginBottom: 0 }}>Only an export declaration opens the figures its importer needs (CN code, tonnes, intensity), and only to that importer.</p>
      </aside>
    </div>
  );
}

function Quotes({ claims }) {
  if (!claims.length) return <div className="empty">No quote checks since this page opened. When a processor plans a purchase, each supplier's claim proof is checked here.</div>;
  return (
    <div className="chips">
      {claims.map(c => (
        <div className="chipline" key={c.id}>
          <Chip kind="claim" argument={c.ok ? `below ${c.threshold ? (Number(c.threshold) / 1e4).toFixed(4) : '?'} t CO2/t, at least ${c.tMin ? fmtT(Number(c.tMin) / 1000) : '?'} t` : c.reason}
            status={c.ok ? 'done' : 'error'} />
          <div className="chipline__meta">{clock(c.at)} · {c.verifyMs} ms</div>
        </div>
      ))}
    </div>
  );
}

// The chain as the registry sees it: rule kinds only. It never learns which firm supplied which.
const FLOW = ['issue', 'step', 'transfer', 'declare'];
const FLOW_SUB = { issue: 'lots drawn from plant pools', step: 'processing steps', transfer: 'sales on e-invoices', declare: 'export declarations' };
function Flow({ log }) {
  const ok = k => log.filter(e => e.kind === k && e.ok).length;
  const bad = k => log.filter(e => e.kind === k && !e.ok).length;
  const lastAt = k => log.filter(e => e.kind === k).map(e => e.at).sort().pop();
  const live = k => lastAt(k) && Date.now() - new Date(lastAt(k)) < 9000;
  return (
    <Panel title="What passes through, by rule" meta="counts only, no firm names" pad={false} tour="flow">
      <div className="flow">
        {FLOW.map((k, i) => (
          <div className="flow__item" key={k}>
            {i > 0 && <div className="wire" data-live={!!live(k)} />}
            <Tip plain tip={RULE_HELP[k]}>
              <div className="node" data-tone={ok(k) ? 'ok' : undefined}>
                <span className="node__dot" />
                <span><b>{KIND_NAME[k]}</b><small>{bad(k) ? <span className="bad">{bad(k)} refused</span> : FLOW_SUB[k]}</small></span>
                <span className="flow__n num">{ok(k)}</span>
              </div>
            </Tip>
          </div>
        ))}
      </div>
      <div className="lane__reg" style={{ margin: '0 20px 18px' }}>
        <span className="faint">Each proof is checked here in milliseconds. Only hashes, spent tags and tree roots are kept.</span>
      </div>
    </Panel>
  );
}

function Side({ log }) {
  const last = [...log].reverse()[0];
  return (
    <aside className="side" data-tour="rail">
      <Panel title="Latest decision" live meta={last ? ago(last.at) : null}>
        {last ? <>
          <Chip kind={last.kind} argument={last.ok ? `entry #${last.n} · ${last.verifyMs} ms` : `#${last.n} · refused`} status={last.ok ? 'done' : 'error'} size={32} />
          {!last.ok && <div className="callout" data-tone="bad"><b>Refused.</b> {last.reason}</div>}
          {last.ok && <p className="muted" style={{ fontSize: 13, margin: '12px 0 0' }}>{RULE_HELP[last.kind]}</p>}
        </> : <div className="faint" style={{ fontSize: 13 }}>Waiting for the first proof.</div>}
      </Panel>
      <Panel title="It never receives">
        <ul className="list">
          <li>firm names or GSTINs</li><li>prices or invoice amounts</li><li>tonnes held by any firm</li><li>who supplied whom</li></ul>
      </Panel>
    </aside>
  );
}

const TOUR = [
  { sel: '[data-tour=pill]', title: 'Status', text: '<b>Online since.</b> Hover for how many decisions it replayed from its own log on start.' },
  { sel: '.summary', title: 'Counters', text: '<b>Three counters.</b> Decisions made, lot hashes kept and spent tags. Hover any of them.' },
  { sel: '[data-tour=flow]', title: 'Flow', text: '<b>What passes through.</b> Proofs counted by rule. The registry never learns which firm traded with which.' },
  { tab: 'log', sel: '[data-tour=tab-log]', title: 'Decisions', text: '<b>Decisions.</b> Every proof a firm submits appears here the moment it is checked: accepted or refused, with the reason.' },
  { tab: 'stored', sel: '[data-tour=tab-stored]', title: 'What it keeps', text: '<b>What it keeps.</b> Open any entry: only hashes, spent tags and tree roots. Nothing a competitor could use.' },
  { tab: 'quotes', sel: '[data-tour=tab-quotes]', title: 'Quote checks', text: '<b>Quote checks.</b> When a buyer plans a purchase, each supplier\'s claim proof is checked here.' },
  { sel: '[data-tour=rail]', title: 'Latest decision', text: '<b>Latest decision.</b> The newest proof checked, accepted or refused with the reason.' },
];

function App() {
  const { state, log, claims, online } = useRegistry();
  const ids = ['log', 'stored', 'quotes'];
  const [tab, setTab] = useTab(ids, 'log');
  const [n, setN] = useState(null);
  useNow(3000);
  const refused = log.filter(e => !e.ok).length;
  const mean = useMemo(() => { const v = log.filter(e => e.verifyMs != null).map(e => e.verifyMs); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; }, [log]);
  const side = (
    <>
      <Tip down left plain tip={state ? <>Started {new Date(state.startedAt).toLocaleString('en-GB')}.<br />Replayed {state.entries} decisions from its log in {state.replayMs ?? 0} ms on start.</> : 'Waiting for the registry'}>
        <span className="pill" data-tour="pill" data-on={online}>{online ? `Online since ${clock(state?.startedAt)}` : 'Offline'}</span>
      </Tip>
      <Tour steps={TOUR} setTab={setTab} />
    </>
  );
  return (
    <>
      <Masthead title="Public registry" role={<>{state?.plants ?? '—'} enrolled plants · mean check {mean != null ? `${mean.toFixed(1)} ms` : '—'}</>} lead="Keeps only" rotate={['proof hashes', 'spent tags', 'tree roots', 'plant keys']} side={side} variation={1} />
      <main className="page" id="tour-stage">
        <div className="overview">
          <div className="summary summary--col">
            <Stat k="Decisions" tip="Each decision is appended to the registry's log and saved to disk before the firm gets an answer." v={log.length}
              x={<><span className="ok">{log.length - refused} accepted</span>{refused ? <> · <span className="bad">{refused} refused</span></> : ''}</>} />
            <Stat k="Lot hashes" tip="Hashes of lots in the Merkle tree. A lot's contents stay with the firm that holds it." v={state?.lots ?? '—'} x="contents stay with each firm" />
            <Stat k="Spent tags" tip="One per used-up lot. A second use of the same lot is refused as already spent." v={state?.nullifiers ?? '—'} x="stop any lot being used twice" />
          </div>
          <Flow log={log} />
        </div>
        <div className="console">
          <div className="workspace">
            <Tabs value={tab} onChange={setTab} tabs={[
              { id: 'log', label: 'Decisions', n: log.length },
              { id: 'stored', label: 'What it keeps' },
              { id: 'quotes', label: 'Quote checks', n: claims.length },
            ]} />
            <section className="panel" key={tab}>
              {tab === 'log' && <Decisions log={log} onOpen={k => { setN(k); setTab('stored'); }} />}
              {tab === 'stored' && <Inspect log={log} n={n} setN={setN} />}
              {tab === 'quotes' && <Quotes claims={claims} />}
            </section>
          </div>
          <Side log={log} />
        </div>
        {!online && <div className="callout" data-tone="bad" style={{ marginTop: 18 }}><b>The registry is not answering.</b> Firms keep proving and queue their proofs; they go through in order when it is back.</div>}
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
