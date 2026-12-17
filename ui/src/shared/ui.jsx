// Shared pieces for the three screens: data hooks, tabs, tooltips, masthead, proof chips, formatting.
import { useCallback, useEffect, useRef, useState } from 'react';
import GradientASCII from '../components/GradientASCII.jsx';
import RotatingText from '../components/RotatingText.jsx';
import CallChip from '../components/CallChip.jsx';
import './theme.css';

export const C = { ink: '#17191c', paper: '#faf9f6', ok: '#0e7c66', bad: '#e4572e', brand: '#e4572e' };

// ---------- data ----------
// BigInts travel as strings prefixed "n:" (lib/sys.mjs); screens only show them, so strip the prefix.
const undo = x => (typeof x === 'string' && x.startsWith('n:') ? x.slice(2) : Array.isArray(x) ? x.map(undo)
  : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, undo(v)])) : x);

export async function api(path, body) {
  const r = await fetch(path, body === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const text = await r.text();
  let x; try { x = undo(JSON.parse(text)); } catch { x = { error: text }; }
  if (!r.ok) { const e = new Error(x?.error || `HTTP ${r.status}`); e.status = r.status; e.body = x; throw e; }
  return x;
}

/** Poll a JSON endpoint. Returns [data, online]. */
export function usePoll(path, ms = 1000) {
  const [data, setData] = useState(null);
  const [online, setOnline] = useState(true);
  useEffect(() => {
    let live = true, t;
    const tick = async () => {
      try { const x = await api(path); if (live) { setData(x); setOnline(true); } }
      catch { if (live) setOnline(false); }
      if (live) t = setTimeout(tick, ms);
    };
    tick();
    return () => { live = false; clearTimeout(t); };
  }, [path, ms]);
  return [data, online];
}

/** Run an action and keep its state for a CallChip: idle | running | done | error. */
export function useAction() {
  const [s, setS] = useState({ status: 'idle' });
  const run = useCallback(async (label, fn) => {
    const t0 = performance.now();
    setS({ status: 'running', label });
    try { const out = await fn(); setS({ status: 'done', label, out, ms: performance.now() - t0 }); return out; }
    catch (e) { setS({ status: 'error', label, error: e.message, refused: e.body?.refused, rule: e.body?.rule, retry: e.body?.retry }); return null; }
  }, []);
  return [s, run, () => setS({ status: 'idle' })];
}

// ---------- formatting ----------
export const fmtT = t => (t == null ? '—' : Number(t).toLocaleString('en-IN', { maximumFractionDigits: 3 }));
export const fmtI = i => (i == null ? '—' : Number(i).toFixed(4));
export const fmtEur = e => (e == null ? '—' : `€${Number(e).toLocaleString('en-GB', { maximumFractionDigits: Math.abs(e) >= 1000 ? 0 : 1 })}`);
export const fmtInr = r => (r == null ? '—' : `₹${Number(r).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`);
export const lakh = r => (r == null ? '—' : `₹${(Number(r) / 1e5).toLocaleString('en-IN', { maximumFractionDigits: 2 })} lakh`);
export const clock = iso => (iso ? new Date(iso).toLocaleTimeString('en-GB', { hour12: false }) : '—');
export function ago(iso) {
  if (!iso) return '—';
  const s = Math.max(0, (Date.now() - new Date(iso)) / 1000);
  return s < 5 ? 'just now' : s < 60 ? `${Math.round(s)} s ago` : s < 3600 ? `${Math.round(s / 60)} min ago` : clock(iso);
}
export const PRODUCT = { 1: 'HR coil', 2: 'GI coil', 3: 'TMT bar', 4: 'Semi-finished' };

// ---------- small components ----------
export function Tip({ tip, children, plain, down, left, className = '' }) {
  return (
    <span className={`tip${plain ? ' tip--plain' : ''}${down ? ' tip--down' : ''}${left ? ' tip--left' : ''} ${className}`} tabIndex={0}>
      {children}
      <span className="tip__bubble" role="tooltip">{tip}</span>
    </span>
  );
}

export function Hash({ v, n = 6, label }) {
  const s = String(v ?? '');
  if (!s) return <span className="faint">—</span>;
  const short = s.length > 2 * n + 1 ? `${s.slice(0, n)}…${s.slice(-n)}` : s;
  return <Tip plain tip={<>{label && <div style={{ marginBottom: 4 }}>{label}</div>}<span className="mono">{s}</span></>}><span className="mono">{short}</span></Tip>;
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map(t => (
        <button key={t.id} className="tab" role="tab" data-tour={`tab-${t.id}`} aria-selected={value === t.id} onClick={() => onChange(t.id)}>
          {t.label}
          {t.n != null && t.n !== 0 && <span className="tab__n" data-tone={t.tone}>{t.n}</span>}
        </button>
      ))}
    </div>
  );
}

/** Remember the open tab in the URL hash, so a reload or a shared link keeps it. */
export function useTab(ids, first) {
  const read = () => { const h = location.hash.slice(1); return ids.includes(h) ? h : first; };
  const [tab, setTab] = useState(read);
  useEffect(() => { const f = () => setTab(read()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); });
  // the tab list can change once data arrives (a node learns its role): pick the tab from the URL again
  useEffect(() => { setTab(read()); }, [ids.join(), first]);
  return [tab, id => { history.replaceState(null, '', `#${id}`); setTab(id); }];
}

/** Compact top bar: identity on the left, a thin live ASCII band behind, status and the walkthrough on the right. */
export function Masthead({ brand = 'E-Ledger', title, role, lead, rotate, side, variation = 0 }) {
  return (
    <header className="mast">
      <div className="mast__clip" aria-hidden="true"><div className="mast__field">
        <GradientASCII lightMode colors={[C.ink, '#b8401c', C.brand, '#f6b89f', '#ffffff']} shape="pinch" characters=" .:-=+*#%" cellSize={11}
          density={0.7} glyphOpacity={0.75} gradientOpacity={0.18} glow={0.12} grain={0.02} flicker={0.18} flow={0.5} speed={0.45}
          softness={0.8} scale={1.4} variation={variation} clickEffect="none" scrambleRadius={0.08}
          fontFamily={'"IBM Plex Mono", ui-monospace, monospace'} />
      </div></div>
      <div className="mast__inner">
        <div className="mast__id">
          <div className="mast__mark">{brand}</div>
          <div>
            <h1>{title}</h1>
            {role && <div className="mast__role">{role}</div>}
          </div>
          {rotate && (
            <div className="mast__line">
              <span>{lead}</span>
              <RotatingText texts={rotate} effect="slide" direction="up" highlight highlightColor={C.brand}
                staggerFrom="last" staggerDuration={0.018} rotationInterval={2600} splitLevelClassName="rt-split" />
            </div>
          )}
        </div>
        <div className="mast__side">{side}</div>
      </div>
    </header>
  );
}

// ---------- console pieces ----------
/** One segment of the stat strip. */
export function Stat({ k, tip, v, unit, x, wide, tone }) {
  const head = <span className="stat__k">{k}</span>;
  return (
    <div className={`stat${wide ? ' stat--wide' : ''}`}>
      {tip ? <Tip plain tip={tip}>{head}</Tip> : head}
      <div className={`stat__v${tone ? ` ${tone}` : ''}`}>{v}{unit && <small>{unit}</small>}</div>
      <div className="stat__x">{x}</div>
    </div>
  );
}

/** A white panel with a header row. */
export function Panel({ title, live, meta, children, pad = true, tour, className = '' }) {
  return (
    <section className={`sheet ${className}`} data-tour={tour}>
      {title && <div className="ph"><div className="ph__t">{live && <span className="live" />}{title}</div>{meta && <div className="ph__m">{meta}</div>}</div>}
      {pad ? <div className="pb">{children}</div> : children}
    </section>
  );
}

export function Meter({ value, max = 1, tone, style }) {
  const w = max > 0 ? Math.max(0, Math.min(100, (100 * value) / max)) : 0;
  return <div className="meter" data-tone={tone} style={style}><i style={{ width: `${w}%` }} /></div>;
}

/** Tiny line chart of a series; the last point is marked. */
export function Spark({ data, w = 120, h = 28 }) {
  const v = (data || []).filter(x => x != null && isFinite(x));
  if (v.length < 2) return <svg className="spark" width={w} height={h} />;
  const lo = Math.min(...v), hi = Math.max(...v), span = hi - lo || 1;
  const pts = v.map((y, i) => [(i / (v.length - 1)) * w, h - 3 - ((y - lo) / span) * (h - 6)]);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg className="spark" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <path className="a" d={`${d}L${w},${h}L0,${h}Z`} /><path className="l" d={d} /><circle cx={lx} cy={ly} r="2.6" />
    </svg>
  );
}

/** Column chart: [{label, value, tone, tip}] */
export function Cols({ data, height = 120, fmt = x => x }) {
  const max = Math.max(1e-9, ...data.map(d => d.value));
  return (
    <div className="cols" style={{ height }}>
      {data.map((d, i) => (
        <div className="cols__c" key={i}>
          <Tip plain tip={d.tip || `${d.label}: ${fmt(d.value)}`}><span className="num" style={{ fontSize: 11 }}>{fmt(d.value)}</span></Tip>
          <div className="cols__b" data-tone={d.tone} style={{ height: `${Math.max(2, (d.value / max) * (height - 44))}px` }} />
          <span className="cols__l">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/** The four stages a proof goes through, from this firm's machine to the registry's record. */
export function Pipeline({ job }) {
  if (!job) return <div className="faint" style={{ fontSize: 13 }}>No proof yet. The next one this firm makes is followed here, stage by stage.</div>;
  const accepted = job.status === 'accepted', refused = job.status === 'rejected' || job.status === 'refused';
  const atRegistry = accepted || refused;
  const refusedHere = refused && job.entry?.stage !== 'registry' && !job.entry;
  const st = [
    { t: 'Proved here', v: job.proveMs != null ? `${job.proveMs} ms` : '…', s: refusedHere ? 'bad' : job.proveMs != null ? 'done' : 'run' },
    { t: 'Sent', v: atRegistry ? 'delivered' : 'queued', s: refusedHere ? 'bad' : atRegistry ? 'done' : 'run' },
    { t: 'Registry check', v: job.entry?.verifyMs != null ? `${job.entry.verifyMs} ms` : atRegistry ? '—' : 'waiting', s: refused ? 'bad' : accepted ? 'done' : '' },
    { t: refused ? 'Refused' : 'Recorded', v: accepted ? `entry #${job.entry?.n}` : refused ? 'nothing kept' : '', s: refused ? 'bad' : accepted ? 'done' : '' },
  ];
  return (
    <>
      <p className="pipe-title"><b>{KIND_NAME[job.kind] || job.kind}</b> <span className="muted">· {job.label}</span></p>
      <div className="pipe">
        {st.map((x, i) => (
          <div className="pipe__s" data-st={x.s} key={i}>
            <span className="pipe__dot">{x.s === 'done' ? '✓' : x.s === 'bad' ? '✕' : ''}</span>
            <b>{x.t}</b><span className="num">{x.v}</span>
          </div>
        ))}
      </div>
      {refused && <div className="callout" data-tone="bad" style={{ marginTop: 12 }}><b>Refused.</b> {job.reason || job.entry?.reason}</div>}
    </>
  );
}

const CHIP = { color: C.ink, surfaceColor: '#ffffff', progressColor: C.ink, progressOpacity: 0.07, doneColor: C.ok, errorColor: C.bad, washOpacity: 0.12 };
const KIND_ICON = { issue: 'edit', step: 'terminal', transfer: 'file', declare: 'file', close: 'edit', claim: 'search' };
export const KIND_NAME = { issue: 'Draw', step: 'Process', transfer: 'Sale', declare: 'Declare', close: 'Year close', claim: 'Quote check' };

/** A CallChip in the screens' colours. status: idle | running | done | error */
export function Chip({ kind, name, argument, status, expectedMs = 1500, size = 34, onRetry }) {
  return <CallChip {...CHIP} icon={KIND_ICON[kind] || 'terminal'} name={name || KIND_NAME[kind] || kind} argument={argument}
    status={status} expectedMs={expectedMs} size={size} shake={5} onRetry={onRetry} showTimer={status === 'running'} />;
}

/** The chip that follows a button press: shows the action running, then accepted or refused with the reason. */
export function ActionResult({ s, kind, okText }) {
  if (s.status === 'idle') return null;
  return (
    <div style={{ marginTop: 16 }}>
      <Chip kind={kind} name={s.label} argument={s.status === 'running' ? 'working…' : s.status === 'done' ? 'done' : 'stopped'}
        status={s.status} expectedMs={1800} />
      {s.status === 'done' && okText && <div className="callout" data-tone="ok">{okText(s.out)}</div>}
      {s.status === 'error' && (
        <div className="callout" data-tone="bad">
          {s.refused ? <><b>Refused by the rules.</b> {s.rule || s.error}</> : s.retry ? <><b>Not yet:</b> {s.error}</> : <><b>Could not do it:</b> {s.error}</>}
        </div>
      )}
    </div>
  );
}

export function useNow(ms = 5000) {
  const [, set] = useState(0);
  useEffect(() => { const t = setInterval(() => set(x => x + 1), ms); return () => clearInterval(t); }, [ms]);
}

export function useSeen() {
  // ids already rendered once: new ones get a short highlight
  const seen = useRef(new Set()), first = useRef(true);
  useEffect(() => { first.current = false; });
  return id => { if (seen.current.has(id)) return false; seen.current.add(id); return !first.current; };
}


// ---------- guided walkthrough ----------
// steps: [{ sel: 'css selector', text: 'what it does', tab?: 'tab id to open first', title?: 'short name' }]
// An animated cursor glides to the element, the page zooms in on it, a click ring plays and a caption explains it.
const sleepMs = ms => new Promise(r => setTimeout(r, ms));
export function Tour({ steps, setTab, label = 'How this screen works' }) {
  const [on, setOn] = useState(false);
  const [i, setI] = useState(0);
  const [cur, setCur] = useState({ x: innerWidth - 120, y: 90 });
  const [spot, setSpot] = useState(null);
  const [cap, setCap] = useState(null);
  const [ring, setRing] = useState(0);
  const run = useRef(0);
  const stop = () => { run.current++; setOn(false); setSpot(null); setCap(null); zoom(null); };
  const K = 1.16;
  // zooms the page body around the element; returns where the element will sit once the zoom has finished
  function zoom(r, el) {
    const st = document.getElementById('tour-stage'); if (!st) return r;
    if (!r || !st.contains(el)) { st.style.transform = ''; return r; }   // only zoom into the page body
    const base = st.getBoundingClientRect();                           // unscaled box (transform is cleared first)
    const ox = r.left + r.width / 2 - base.left, oy = r.top + r.height / 2 - base.top;
    st.style.transformOrigin = `${ox}px ${oy}px`; st.style.transform = `scale(${K})`;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;         // the origin stays put; the box grows around it
    return { left: cx - (r.width * K) / 2, top: cy - (r.height * K) / 2, width: r.width * K, height: r.height * K,
             right: cx + (r.width * K) / 2, bottom: cy + (r.height * K) / 2 };
  }
  async function show(k) {
    const id = ++run.current; const s = steps[k]; setI(k);
    setCap(null); zoom(null); setSpot(null); await sleepMs(60);
    if (s.tab && setTab) { setTab(s.tab); await sleepMs(450); }
    const el = document.querySelector(s.sel); if (!el || id !== run.current) return;
    el.scrollIntoView({ block: 'center', behavior: 'instant' }); await sleepMs(120);
    let r = el.getBoundingClientRect();
    setCur({ x: r.left + Math.min(r.width / 2, 60), y: r.top + r.height / 2 }); await sleepMs(800);
    if (id !== run.current) return;
    setRing(n => n + 1); await sleepMs(250);
    r = zoom(r, el); await sleepMs(780);
    if (id !== run.current) return;
    setSpot({ left: r.left - 6, top: r.top - 6, width: r.width + 12, height: r.height + 12 });
    setCur({ x: r.left + Math.min(r.width / 2, 60), y: r.top + r.height / 2 });
    const below = r.bottom + 170 < innerHeight;
    setCap({ left: Math.max(12, Math.min(innerWidth - 400, r.left)), top: below ? r.bottom + 16 : Math.max(12, r.top - 150) });
  }
  useEffect(() => { if (on) show(0); document.documentElement.style.overflowX = on ? 'hidden' : ''; }, [on]);
  useEffect(() => { const f = e => e.key === 'Escape' && stop(); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  const next = () => (i + 1 < steps.length ? show(i + 1) : stop());
  const s = steps[i];
  return (
    <>
      <button className="tourbtn" onClick={() => setOn(true)}>{label}</button>
      {on && <>
        <div className="tour-veil" onClick={next} />
        {spot && <div className="tour-spot" style={spot} />}
        <div className="tour-ring go" key={ring} style={{ left: cur.x, top: cur.y }} />
        <div className="tour-cursor" style={{ left: cur.x - 4, top: cur.y - 2 }}>
          <svg viewBox="0 0 24 24"><path d="M4 2l15 9.2-6.4 1.4 3.7 7.4-2.9 1.4-3.7-7.5L4 18z" fill="#17191c" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" /></svg>
        </div>
        {cap && <div className="tour-cap" style={cap} onClick={e => e.stopPropagation()}>
          <span className="n">{i + 1} / {steps.length}{s.title ? ` · ${s.title}` : ''}</span>
          <span dangerouslySetInnerHTML={{ __html: s.text }} />
          <div className="x"><button onClick={stop}>Close</button><button className="primary" onClick={next}>{i + 1 < steps.length ? 'Next' : 'Done'}</button></div>
        </div>}
      </>}
    </>
  );
}
