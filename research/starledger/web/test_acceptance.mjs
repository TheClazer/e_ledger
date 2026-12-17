import fs from 'fs';
const W=new URL('./', import.meta.url).pathname;
const { Ledger } = await import(W+'core/ledger.js');
const { loadCerts, addCertPools } = await import(W+'core/certs.js');
const { BUYER, BUYER2 } = await import(W+'core/scenario.js');
const { acceptBatch, demoBatch } = await import(W+'core/acceptance.js');
const rows = JSON.parse(fs.readFileSync(W+'data/gsc.json'));
const C = loadCerts(rows); const L = new Ledger(); addCertPools(L, C); L.addPlant(BUYER); L.addPlant(BUYER2);
const { batch, claimed } = demoBatch(L, C, BUYER, BUYER2);
const r = acceptBatch(L, batch, { gstin: BUYER.gstin, claimed });
for (const x of r.rows) console.log(x.verdict.padEnd(8), String(x.t).padStart(6), x.claim.padEnd(22), x.why);
console.log('naive', r.naive, 'checked', { total: r.totalT, green: r.greenT, share: r.shareNow.toFixed(3), meets: r.meets, need: r.needT });
// honest-only batch: no false rejects
const L2 = new Ledger(); addCertPools(L2, C); L2.addPlant(BUYER); L2.addPlant(BUYER2);
const { placeOrder } = await import(W+'core/certs.js');
let fr=0,n=0; for (let k=0;k<200;k++){ const o=placeOrder(L2,C,{family:['TMT bars','Bars, rods, forgings','Pipes and sections'][k%3],minStar:3,tonnes:500+(k*37)%2000,buyer:BUYER.reg,maxPerSupplier:700});
 const a=acceptBatch(L2,o.lines.map(l=>l.inv),{gstin:BUYER.gstin}); n+=a.rows.length; fr+=a.rows.filter(x=>x.verdict!=='green').length; }
console.log('honest invoices', n, 'not accepted as green', fr);
// Reported draft tiers (20% 3-star, 5% 4-star, 1% 5-star), both readings
const { tierCheck } = await import(W+'core/acceptance.js');
const byStar = {}; for (const x of r.rows.filter(x => x.verdict === 'green')) byStar[x.star] = (byStar[x.star] || 0) + x.t;
console.log('green tonnes by star', byStar);
for (const rd of ['nested', 'separate']) { const tc = tierCheck(r, undefined, rd); console.log(rd, JSON.stringify(tc.tiers), 'meets', tc.meets); }
// unit checks on a synthetic result
const fake = { totalT: 1000, rows: [{ verdict: 'green', star: 5, t: 10 }, { verdict: 'green', star: 4, t: 50 }, { verdict: 'green', star: 3, t: 200 }] };
const n1 = tierCheck(fake, undefined, 'nested'), s1 = tierCheck(fake, undefined, 'separate');
if (!n1.meets) throw new Error('nested: 260 t of 1000 with 10 t 5-star and 60 t 4+ should meet');
if (!s1.meets) throw new Error('separate: exactly 1%/6%/26% should meet');
fake.rows[2].t = 190; const n2 = tierCheck(fake, undefined, 'nested'), s2 = tierCheck(fake, undefined, 'separate');
if (!n2.meets || s2.meets || s2.tiers[0].needT !== 10) throw new Error('250 t: nested meets (>=200 at 3+), separate is 10 t short at 3+');
console.log('tiers ok');
