// Registry client over HTTP (browser and Node). Only public values travel.
const S = x => JSON.stringify(x, (k, v) => (typeof v === 'bigint' ? v.toString() : v));
export function httpClient(base = '') {
  const get = async p => { const r = await fetch(base + p); if (!r.ok) throw new Error(`${p}: ${r.status}`); return r.json(); };
  const post = async (p, b) => { const r = await fetch(base + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: S(b) });
    if (!r.ok) throw new Error(`${p}: ${r.status}`); return r.json(); };
  return {
    world: () => get('/api/world'),
    reset: roles => post('/api/reset', { roles }),
    state: () => get('/api/state'),
    lotPath: i => get(`/api/path/lots/${i}`),
    plantPath: i => get(`/api/path/plants/${i}`),
    closeTarget: id => get(`/api/close/${id}`),
    submit: (kind, p, note) => post('/api/submit', { kind, proof: p.proof, publicSignals: p.publicSignals, note }),
    checkClaim: p => post('/api/claim', { proof: p.proof, publicSignals: p.publicSignals }),
  };
}
