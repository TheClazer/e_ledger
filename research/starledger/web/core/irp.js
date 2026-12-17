// IRP-style signing of an e-invoice: a JWT (header.payload.signature) signed RS256.
// The real IRP signs with NIC's private key and a buyer checks with NIC's public key
// (NIC's verify app accepts the signed JSON). Here the key pair is made in the page,
// so the signature is real cryptography but the key is a test key, not NIC's.
const subtle = () => (globalThis.crypto && globalThis.crypto.subtle) || null;
const ALG = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };

const b64u = bytes => {
  let s = ''; const b = new Uint8Array(bytes);
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const unb64u = str => {
  const s = atob(str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4));
  const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b;
};
const utf8 = s => new TextEncoder().encode(s);
const deutf8 = b => new TextDecoder().decode(b);

// Canonical JSON: keys sorted, so the same invoice always gives the same bytes.
export function canonJSON(x) {
  if (Array.isArray(x)) return '[' + x.map(canonJSON).join(',') + ']';
  if (x && typeof x === 'object') return '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + canonJSON(x[k])).join(',') + '}';
  return JSON.stringify(x);
}

export async function makeIrpKey() {
  const s = subtle(); if (!s) return null;
  return s.generateKey({ ...ALG, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, false, ['sign', 'verify']);
}

export async function signInvoice(key, inv) {
  const head = b64u(utf8(JSON.stringify({ alg: 'RS256', kid: 'TEST-IRP-KEY', typ: 'JWT' })));
  const body = b64u(utf8(JSON.stringify({ data: canonJSON(inv), iss: 'TEST-IRP' })));
  const sig = await subtle().sign(ALG, key.privateKey, utf8(head + '.' + body));
  return head + '.' + body + '.' + b64u(sig);
}

// Returns { valid, data } where data is the invoice object the signature covers.
export async function verifySigned(key, jwt) {
  const p = String(jwt || '').split('.');
  if (p.length !== 3) return { valid: false, data: null };
  let valid = false, data = null;
  try {
    valid = await subtle().verify(ALG, key.publicKey, unb64u(p[2]), utf8(p[0] + '.' + p[1]));
    data = JSON.parse(JSON.parse(deutf8(unb64u(p[1]))).data);
  } catch (e) { valid = false; }
  return { valid, data };
}

// Field-level differences between the signed invoice and the one shown, for a readable refusal.
export function diffFields(a, b, path = '', out = []) {
  if (out.length >= 5) return out;
  const isO = v => v && typeof v === 'object';
  if (isO(a) && isO(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diffFields(a[k], b[k], path ? `${path}.${k}` : k, out);
  } else if (canonJSON(a) !== canonJSON(b)) out.push({ path, signed: a, shown: b });
  return out;
}
