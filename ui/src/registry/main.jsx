// Registry screen: the public side. Shows every decision as it happens and what the registry keeps for it.
import { createRoot } from 'react-dom/client';
import { useEffect, useMemo, useState } from 'react';
import { api, Masthead, Tabs, useTab, Tip, Hash, Chip, KIND_NAME, clock, ago, useNow, useSeen, fmtT, Tour } from '../shared/ui.jsx';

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
  if (!rows.length) return <div className="sheet empty">No decisions yet. Every proof a firm submits appears here the moment it is checked.</div>;
  return (
    <div className="sheet tbl-wrap">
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
  if (!e) return <div className="sheet empty">Nothing stored yet.</div>;
  const signals = e.signals || [];
  return (
    <div className="split">
      <div className="sheet sheet--pad">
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
      <aside className="sheet sheet--pad">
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
  if (!claims.length) return <div className="sheet empty">No quote checks since this page opened. When a processor plans a purchase, each supplier's claim proof is checked here.</div>;
  return (
    <div className="sheet sheet--pad chips">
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

function Rail({ claims, log }) {
  const last = [...log].reverse().slice(0, 5);
  return (
    <aside className="rail" data-tour="rail">
      <div className="sheet">
        <div className="rail__h">Latest decisions</div>
        {last.length ? <div className="chips">{last.map(e => (
          <Chip key={e.n} kind={e.kind} argument={e.ok ? `#${e.n} · ${e.verifyMs} ms` : `#${e.n} · refused`} status={e.ok ? 'done' : 'error'} size={30} />))}</div>
          : <div className="faint">Waiting for the first proof.</div>}
      </div>
      <div className="sheet">
        <div className="rail__h">It never receives</div>
        <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 5, fontSize: 13.5 }}>
          <li>firm names or GSTINs</li><li>prices or invoice amounts</li><li>tonnes held by any firm</li><li>who supplied whom</li></ul>
        {claims.length > 0 && <p className="muted" style={{ fontSize: 13, margin: '10px 0 0' }}>{claims.length} quote check{claims.length > 1 ? 's' : ''} this session.</p>}
      </div>
    </aside>
  );
}

const TOUR = [
  { sel: '[data-tour=pill]', title: 'Status', text: '<b>Online since.</b> Hover for how many decisions it replayed from its own log on start.' },
  { sel: '.summary', title: 'Counters', text: '<b>Live counters.</b> Decisions, refusals, lot hashes and spent tags. Hover any of them.' },
  { tab: 'log', sel: '[data-tour=tab-log]', title: 'Decisions', text: '<b>Decisions.</b> Every proof a firm submits appears here the moment it is checked: accepted or refused, with the reason.' },
  { tab: 'stored', sel: '[data-tour=tab-stored]', title: 'What it keeps', text: '<b>What it keeps.</b> Open any entry: only hashes, spent tags and tree roots. Nothing a competitor could use.' },
  { tab: 'quotes', sel: '[data-tour=tab-quotes]', title: 'Quote checks', text: '<b>Quote checks.</b> When a buyer plans a purchase, each supplier\'s claim proof is checked here.' },
  { sel: '[data-tour=rail]', title: 'Live rail', text: '<b>Live rail.</b> The latest decisions as they happen.' },
];

function App() {
  const { state, log, claims, online } = useRegistry();
  const ids = ['log', 'stored', 'quotes'];
  const [tab, setTab] = useTab(ids, 'log');
  const [n, setN] = useState(null);
  useNow(5000);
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
      <Masthead title="Public registry" lead="It keeps only" rotate={['proof hashes', 'spent tags', 'tree roots', 'plant keys']} side={side} variation={1} />
      <main className="page" id="tour-stage">
        <div className="summary">
          <Tip plain tip="Each decision is appended to the registry's log and saved to disk before the firm gets an answer."><span><b>{log.length}</b> decisions</span></Tip>
          <span><b className="ok">{log.length - refused}</b> accepted</span>
          <Tip plain tip="Refused proofs change nothing. The reason is the rule that failed."><span><b className={refused ? 'bad' : ''}>{refused}</b> refused</span></Tip>
          <Tip plain tip="Hashes of lots in the Merkle tree. A lot's contents stay with the firm that holds it."><span><b>{state?.lots ?? '—'}</b> lot hashes</span></Tip>
          <Tip plain tip="One per used-up lot. A second use of the same lot is refused as already spent."><span><b>{state?.nullifiers ?? '—'}</b> spent tags</span></Tip>
          <Tip plain tip="CCTS gazette plants and green steel certificates, each bound to a firm's public key."><span><b>{state?.plants ?? '—'}</b> enrolled plants</span></Tip>
          {mean != null && <span>mean check <b>{mean.toFixed(1)} ms</b></span>}
        </div>
        <Tabs value={tab} onChange={setTab} tabs={[
          { id: 'log', label: 'Decisions', n: log.length },
          { id: 'stored', label: 'What it keeps' },
          { id: 'quotes', label: 'Quote checks', n: claims.length },
        ]} />
        <div className="withrail" style={{ marginTop: 22 }}>
        <section className="panel" key={tab} style={{ paddingTop: 0 }}>
          {tab === 'log' && <Decisions log={log} onOpen={k => { setN(k); setTab('stored'); }} />}
          {tab === 'stored' && <Inspect log={log} n={n} setN={setN} />}
          {tab === 'quotes' && <Quotes claims={claims} />}
        </section>
        <Rail claims={claims} log={log} />
        </div>
        {!online && <div className="callout" data-tone="bad" style={{ marginTop: 18 }}><b>The registry is not answering.</b> Firms keep proving and queue their proofs; they go through in order when it is back.</div>}
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
