// Stand-in for a firm's ERP: export one GST e-invoice (INV-01 v1.1 JSON) into the firm's ERP outbox folder,
// where its bridge picks it up. Usage: node demo/make-invoice.mjs <seller> <buyer> <tonnes> [--bad]
// --bad corrupts the buyer GSTIN check character, which the bridge must refuse.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, renameSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { buildInvoice, makeGstin } from '../lib/einvoice.mjs';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CFG = JSON.parse(readFileSync(join(ROOT, 'demo/firms.json'), 'utf8'));
const [seller, buyer, tonnes] = process.argv.slice(2), bad = process.argv.includes('--bad');
const S = CFG.firms[seller], B = CFG.firms[buyer];
if (!S || !B || !(+tonnes > 0)) { console.error('usage: node demo/make-invoice.mjs <seller> <buyer> <tonnes> [--bad]'); process.exit(1); }
const g = f => makeGstin(f.stcd, f.pan);
const dir = join(ROOT, 'var/firms', seller, 'erp');
const used = ['outbox', 'processed', 'failed'].flatMap(d => (existsSync(join(dir, d)) ? readdirSync(join(dir, d)) : []))
  .map(f => +(/(\d+)\.json$/.exec(f)?.[1] || 0));
const docNo = `${S.docPrefix}/2627/${String(Math.max(0, ...used) + 1).padStart(4, '0')}`;
const inv = buildInvoice({ seller: { ...S, gstin: g(S) }, buyer: { ...B, gstin: g(B) }, docNo, product: S.product, tonnes: +tonnes, priceInrPerT: S.priceInrPerT });
if (bad) inv.BuyerDtls.Gstin = inv.BuyerDtls.Gstin.slice(0, 14) + (inv.BuyerDtls.Gstin[14] === 'A' ? 'B' : 'A');
mkdirSync(join(dir, 'outbox'), { recursive: true });
const file = join(dir, 'outbox', docNo.replace(/\//g, '-') + '.json');
writeFileSync(file + '.part', JSON.stringify(inv, null, 1)); renameSync(file + '.part', file);   // whole file appears at once
console.log(`ERP exported e-invoice ${docNo}: ${tonnes} t ${S.name} -> ${B.name}${bad ? ' (buyer GSTIN corrupted)' : ''}\n  ${file}`);
