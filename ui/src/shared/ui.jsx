// Shared pieces for the three screens: data hooks, tabs, tooltips, masthead, proof chips, formatting.
import { useCallback, useEffect, useRef, useState } from 'react';
import GradientASCII from '../components/GradientASCII.jsx';
import RotatingText from '../components/RotatingText.jsx';
import CallChip from '../components/CallChip.jsx';
import './theme.css';

export const C = { ink: '#16233b', paper: '#f6f4ee', ok: '#2e6a4e', bad: '#a8432b' };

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
        <button key={t.id} className="tab" role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}>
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

export function Masthead({ brand = 'E-Ledger', title, lead, rotate, side, variation = 0 }) {
  return (
    <header className="mast">
      <div className="mast__clip" aria-hidden="true"><div className="mast__field">
        <GradientASCII lightMode colors={[C.ink, '#55657e', '#b9c0cb', C.paper]} shape="pinch" characters=" .:-=+*#" cellSize={13}
          density={0.7} glyphOpacity={0.62} gradientOpacity={0.14} glow={0} grain={0.02} flicker={0.12} flow={0.4} speed={0.4}
          softness={0.8} scale={1.25} variation={variation} clickEffect="none" scrambleRadius={0.08}
          fontFamily={'"IBM Plex Mono", ui-monospace, monospace'} />
      </div></div>
      <div className="mast__inner">
        <div>
          <div className="mast__brand">{brand}</div>
          <h1>{title}</h1>
          {rotate && (
            <div className="mast__line">
              <span>{lead}</span>
              <RotatingText texts={rotate} effect="slide" direction="up" highlight highlightColor={C.ink}
                staggerFrom="last" staggerDuration={0.018} rotationInterval={2600} splitLevelClassName="rt-split" />
            </div>
          )}
        </div>
        <div className="mast__side">{side}</div>
      </div>
    </header>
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
