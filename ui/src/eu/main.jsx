// EU importer screen: drop an exporter's declaration file, see whether the proof holds and what it is worth under CBAM.
import { createRoot } from 'react-dom/client';
import { Fragment, useEffect, useRef, useState } from 'react';
import { api, usePoll, Masthead, Tabs, useTab, Tip, Hash, Chip, fmtT, fmtI, fmtEur, Tour } from '../shared/ui.jsx';

const SEES_LABEL = { cn: 'CN code', product: 'Product', tonnes: 'Tonnes', declaredIntensity: 'Declared intensity (t CO2e/t)', shippingBill: 'Indian shipping bill', exporter: 'Exporter' };

function Drop({ onFile, busy }) {
  const [over, setOver] = useState(false);
  const input = useRef(null);
  const read = f => f && f.text().then(t => onFile(f.name, t));
  return (
    <div className="sheet" data-tour="drop" onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={e => { e.preventDefault(); setOver(false); read(e.dataTransfer.files[0]); }}
      style={{ padding: '72px 24px', minHeight: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', borderStyle: 'dashed', borderColor: over ? 'var(--ink)' : 'var(--rule)',
        background: over ? 'var(--wash)' : 'var(--sheet)', transition: 'background 120ms, border-color 120ms' }}>
      <div className="h2" style={{ fontSize: 17 }}>Drop the exporter's declaration file here</div>
      <p className="muted" style={{ margin: '6px auto 18px', maxWidth: '52ch' }}>A <span className="mono">.json</span> file from the Indian exporter's node. It is checked against the registry; nothing is sent back to the exporter.</p>
      <button className="btn btn--go" data-tour="choose" disabled={busy} onClick={() => input.current.click()}>Choose a file</button>
      <input ref={input} type="file" accept=".json,application/json" hidden onChange={e => read(e.target.files[0])} />
    </div>
  );
}

/** The four checks come back together; reveal them one after another so the reader can follow. */
function Checks({ checks }) {
  const [shown, setShown] = useState(0);
  useEffect(() => { setShown(0); const t = setInterval(() => setShown(n => (n >= checks.length ? (clearInterval(t), n) : n + 1)), 420); return () => clearInterval(t); }, [checks]);
  return (
    <div className="chips">
      {checks.map((c, i) => (
        <div className="chipline" key={c.name}>
          <Chip kind="claim" name={c.name} argument={i < shown ? c.detail : 'checking'} status={i < shown ? (c.ok ? 'done' : 'error') : 'running'} expectedMs={420} />
        </div>
      ))}
    </div>
  );
}

function Cost({ c }) {
  const max = Math.max(c.defaultEurT, c.provenEurT);
  return (
    <div className="split">
      <div className="sheet sheet--pad">
        <div className="h2">CBAM cost on this shipment, {c.year}</div>
        <p className="lede">{fmtT(c.tonnes)} t of CN {c.cn}. Certificates owed on the embedded emissions above the free allocation.</p>
        <div className="bars">
          {[['India default value', c.defaultEurT, 'muted', `${c.defaultE.toFixed(3)} t CO2e/t including the mark-up`],
            ['Proven figure', c.provenEurT, 'ok', `${c.provenE.toFixed(3)} t CO2e/t direct share of the declared ${fmtI(c.I)}`]].map(([k, v, tone, tip]) => (
            <div className="bar" key={k}>
              <Tip plain tip={tip}><span>{k}</span></Tip>
              <div className="bar__track"><div className="bar__fill" data-tone={tone} style={{ width: `${(100 * v) / max}%` }} /></div>
              <span className="num" style={{ textAlign: 'right' }}>{fmtEur(v)}/t</span>
            </div>
          ))}
        </div>
        <div className="callout" data-tone="ok" style={{ marginTop: 18 }}>
          <b>{fmtEur(c.saveEur)} less</b> on this shipment ({fmtEur(c.saveEurT)}/t), about ₹{(c.saveInr / 1e5).toLocaleString('en-IN', { maximumFractionDigits: 1 })} lakh.
        </div>
      </div>
      <aside className="sheet sheet--pad">
        <div className="h2">How it is worked out</div>
        <dl className="kv" style={{ marginTop: 10 }}>
          <dt>Benchmark × free share</dt><dd className="num">{c.benchmark.toFixed(4)}</dd>
          <dt>Default, with mark-up</dt><dd className="num">{c.defaultE.toFixed(3)}</dd>
          <dt>Proven, direct share</dt><dd className="num">{c.provenE.toFixed(3)}</dd>
          <dt>Total, default</dt><dd className="num">{fmtEur(c.defaultEur)}</dd>
          <dt>Total, proven</dt><dd className="num">{fmtEur(c.provenEur)}</dd>
        </dl>
        <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>cost = price × max(0, E − benchmark × free share). Sources on the Sources tab.</p>
      </aside>
    </div>
  );
}

function Result({ name, file, res, onReset }) {
  const [tab, setTab] = useTab(['checks', 'cost', 'sees', 'sources', 'file'], 'checks');
  const ok = res.ok;
  return (
    <>
      <div className="sheet sheet--pad row" style={{ justifyContent: 'space-between', alignItems: 'center', borderColor: ok ? 'color-mix(in srgb, var(--ok) 35%, var(--paper))' : 'color-mix(in srgb, var(--bad) 35%, var(--paper))', background: ok ? 'var(--ok-wash)' : 'var(--bad-wash)' }}>
        <div className="row" style={{ alignItems: 'center', gap: 16 }}>
          <span aria-hidden="true" style={{ width: 46, height: 46, borderRadius: '50%', display: 'grid', placeItems: 'center', background: ok ? 'var(--ok)' : 'var(--bad)', color: 'var(--paper)', fontSize: 24, fontWeight: 700 }}>{ok ? '✓' : '✕'}</span>
          <div>
            <div style={{ fontSize: 20, fontWeight: 640 }} className={ok ? 'ok' : 'bad'}>{ok ? 'Proven. The declared figure can be used.' : 'Not proven. Use the default value.'}</div>
            <div className="muted" style={{ fontSize: 13.5 }}><span className="mono">{name}</span> · {file.exporter} · shipping bill <span className="num">{file.shippingBill}</span></div>
          </div>
        </div>
        <button className="btn btn--ghost" onClick={onReset}>Check another file</button>
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'checks', label: 'Checks', n: res.checks.filter(c => !c.ok).length || null, tone: 'bad' },
        ...(ok && res.cost ? [{ id: 'cost', label: 'CBAM cost' }] : []),
        { id: 'sees', label: 'What you can see' },
        { id: 'sources', label: 'Sources' },
        { id: 'file', label: 'File' },
      ]} />
      <section className="panel" key={tab}>
        {tab === 'checks' && <div className="sheet sheet--pad"><Checks checks={res.checks} />
          <p className="muted" style={{ fontSize: 13, margin: '12px 0 0' }}>Proof checked in {res.verifyMs} ms against the Indian registry's record.</p></div>}
        {tab === 'cost' && res.cost && <Cost c={res.cost} />}
        {tab === 'sees' && (
          <div className="split">
            <div className="sheet sheet--pad">
              <dl className="kv">{Object.entries(res.sees || {}).map(([k, v]) => <Fragment key={k}><dt>{SEES_LABEL[k] || k}</dt><dd className={typeof v === 'number' ? 'num' : ''}>{typeof v === 'number' ? fmtT(v) : v}</dd></Fragment>)}</dl>
            </div>
            <aside className="sheet sheet--pad">
              <div className="h2">What the file does not show</div>
              <ul style={{ margin: '8px 0 0', paddingLeft: 18, display: 'grid', gap: 6, fontSize: 13.5 }}>
                <li>which mill made the steel</li><li>what the exporter paid for it</li><li>how many tonnes anyone else holds</li><li>any other firm's emissions</li>
              </ul>
              <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>The proof shows the declared figure traces back to verified plant figures under the rules. The accredited verifier still signs the declaration.</p>
            </aside>
          </div>
        )}
        {tab === 'sources' && <div className="sheet sheet--pad"><ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 8 }}>
          {(res.sources || []).map(s => <li key={s} className={s.startsWith('ASSUMPTION') ? 'muted' : ''}>{s}</li>)}</ul></div>}
        {tab === 'file' && <div className="sheet sheet--pad">
          <dl className="kv"><dt>Format</dt><dd className="mono">{file.format}</dd><dt>Registry entry</dt><dd className="num">#{file.registryEntry}</dd>
            <dt>Shipping bill hash</dt><dd><Hash v={file.shippingBillHash} n={10} /></dd></dl>
          <details className="fold" style={{ marginTop: 16 }}><summary>Raw file</summary><pre className="raw">{JSON.stringify(file, null, 2)}</pre></details>
        </div>}
      </section>
    </>
  );
}

const CHECKS = [
  ['Proof is valid', 'The Groth16 proof checks against the stated figures.'],
  ['Figures match the proof', 'CN code, tonnes and intensity in the file are the ones the proof covers.'],
  ['Bound to the shipping bill', 'The proof is tied to this Indian shipping bill, so it cannot be reused.'],
  ['Recorded once in India', 'The registry holds this declaration once and the lot is spent.'],
];
function Rail() {
  return (
    <aside className="rail" data-tour="rail">
      <div className="sheet">
        <div className="rail__h">What gets checked</div>
        <ol style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 8, fontSize: 13.5 }}>
          {CHECKS.map(([a, b]) => <li key={a}><b>{a}.</b> <span className="muted">{b}</span></li>)}</ol>
      </div>
      <div className="sheet">
        <div className="rail__h">What the importer never sees</div>
        <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 5, fontSize: 13.5 }}>
          <li>which mill made the steel</li><li>what the exporter paid</li><li>anyone else\'s tonnes or emissions</li></ul>
      </div>
    </aside>
  );
}
const TOUR = [
  { sel: '[data-tour=pill]', title: 'Checker', text: '<b>Checker ready.</b> It checks files against the Indian registry; hover to see which one.' },
  { sel: '[data-tour=drop]', title: 'Drop the file', text: '<b>Drop the declaration file</b> the exporter sent, or choose it. Nothing is sent back to the exporter.' },
  { sel: '[data-tour=rail]', title: 'Four checks', text: '<b>Four checks</b> decide it: a green tick means the declared figure can be used for CBAM; a red cross means the default applies.' },
];

function App() {
  const [cfg, online] = usePoll('/api/config', 5000);
  const [state, setState] = useState(null);   // {name, file, res} | {error}
  const [busy, setBusy] = useState(false);
  const onFile = async (name, text) => {
    setBusy(true);
    try {
      const file = JSON.parse(text);
      const res = await api('/api/check', file);
      setState({ name, file, res });
      history.replaceState(null, '', '#checks');
    } catch (e) { setState({ error: e.message, name }); }
    finally { setBusy(false); }
  };
  const side = (
    <>
      <Tip down left plain tip={cfg ? <>Checks against the registry at {cfg.registry}.</> : 'Waiting for the checker'}>
        <span className="pill" data-tour="pill" data-on={online}>{online ? 'Checker ready' : 'Checker offline'}</span>
      </Tip>
      {!state?.res && <Tour steps={TOUR} />}
    </>
  );
  return (
    <>
      <Masthead brand="E-Ledger · EU side" title="CBAM declaration check" lead="The importer sees only" rotate={['the CN code', 'the tonnes', 'the intensity', 'the shipping bill']} side={side} variation={4} />
      <main className="page" id="tour-stage">
        <div className="withrail" style={{ marginTop: 22 }}>
        <div>
        {state?.res ? <Result {...state} onReset={() => { setState(null); history.replaceState(null, '', ' '); }} />
          : <>
            <Drop onFile={onFile} busy={busy} />
            {state?.error && <div className="callout" data-tone="bad"><b>Could not read {state.name}.</b> {state.error}</div>}
          </>}
        </div>
        <Rail />
        </div>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
