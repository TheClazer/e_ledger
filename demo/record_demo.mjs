// Recorder for demo/E-Ledger_demo.mp4. Needs: npm i -D playwright-core, Google Chrome, ffmpeg.
//   bash demo/up.sh --fresh && node demo/record_demo.mjs demo/rec
//   ffmpeg -ss 1 -i demo/rec/raw.webm -vf "setpts=PTS*1.07,fps=30,format=yuv420p" -c:v libx264 -crf 19 -an demo/E-Ledger_demo.mp4
// Records the E-Ledger demo (about 90 s) with on-screen captions, no voice.
// Needs the chain freshly started:  bash demo/up.sh --fresh
// Run: node record.mjs <output dir>
import { chromium } from 'playwright-core';
import { mkdirSync, readdirSync, renameSync } from 'fs';
import { join } from 'path';

const OUT = process.argv[2] || '.';
const W = 1280, H = 720;
const URL = { reg: 'http://localhost:7000/', mill: 'http://localhost:7101/', coater: 'http://localhost:7103/', eu: 'http://localhost:7200/' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const OVERLAY = () => {
  const css = `
  #cap{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:99999;max-width:1060px;width:max-content;
    background:#17191c;color:#faf9f6;font:500 21px/1.35 Archivo,system-ui,sans-serif;padding:14px 22px;border-radius:10px;
    box-shadow:0 10px 30px -10px rgba(22,35,59,.55);transition:opacity .25s}
  #cap b{color:#f6b89f;font-weight:650}
  #cap.in{animation:capin .45s cubic-bezier(.2,.8,.2,1)} @keyframes capin{from{opacity:0;transform:translate(-50%,14px)}to{opacity:1;transform:translate(-50%,0)}}
  #fade{position:fixed;inset:0;z-index:99998;background:#faf9f6;pointer-events:none;opacity:1;transition:opacity .35s ease}
  #root{transition:transform .7s cubic-bezier(.22,.75,.2,1);will-change:transform}
  #card h1,#card p{animation:rise .6s cubic-bezier(.2,.8,.2,1) both} #card p{animation-delay:.15s} @keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
  #cap small{display:block;font-size:15px;opacity:.8;margin-top:3px}
  #tag{position:fixed;left:50%;transform:translateX(-50%);top:12px;z-index:99999;background:#e4572e;color:#fff;font:600 14px/1 Archivo,system-ui,sans-serif;
    padding:8px 12px;border-radius:999px;letter-spacing:.02em}
  #card{position:fixed;inset:0;z-index:100000;background:#17191c;color:#faf9f6;display:flex;flex-direction:column;align-items:center;
    justify-content:center;text-align:center;font-family:Archivo,system-ui,sans-serif}
  #card h1{font-size:54px;margin:0 0 14px;font-weight:700} #card p{font-size:24px;margin:6px;opacity:.9;max-width:980px}
  #cur{position:fixed;z-index:100001;width:22px;height:22px;border-radius:50%;border:3px solid #e4572e;background:rgba(228,87,46,.18);
    pointer-events:none;transform:translate(-50%,-50%);transition:left .45s ease,top .45s ease;left:640px;top:360px}
  #cur.hit{animation:hit .35s ease} @keyframes hit{50%{transform:translate(-50%,-50%) scale(1.8)}}`;
  const add = () => {
    if (document.getElementById('cap-style')) return;
    const s = document.createElement('style'); s.id = 'cap-style'; s.textContent = css; document.head.appendChild(s);
    const c = document.createElement('div'); c.id = 'cur'; document.body.appendChild(c);
  };
  window.__cap = (html, tag) => {
    add();
    let c = document.getElementById('cap'); if (!c) { c = document.createElement('div'); c.id = 'cap'; document.body.appendChild(c); }
    if (c.innerHTML !== html) { c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); }
    c.innerHTML = html; c.style.opacity = html ? 1 : 0;
    let t = document.getElementById('tag'); if (!t) { t = document.createElement('div'); t.id = 'tag'; document.body.appendChild(t); }
    t.textContent = tag || ''; t.style.display = tag ? 'block' : 'none';
  };
  window.__card = (h, ps) => { add(); let k = document.getElementById('card'); if (!k) { k = document.createElement('div'); k.id = 'card'; document.body.appendChild(k); }
    k.innerHTML = `<h1>${h}</h1>` + ps.map(p => `<p>${p}</p>`).join(''); k.style.display = h ? 'flex' : 'none';
    document.getElementById('cur').style.display = h ? 'none' : 'block'; };
  window.__zoom = (x, y, k) => { const r = document.getElementById('root'); if (!r) return;
    if (!k) { r.style.transform = ''; return; }
    const b = r.getBoundingClientRect(); r.style.transformOrigin = `${x - b.left}px ${y - b.top}px`; r.style.transform = `scale(${k})`; };
  window.__fadeIn = () => { add(); let f = document.getElementById('fade'); if (!f) { f = document.createElement('div'); f.id = 'fade'; document.body.appendChild(f); }
    requestAnimationFrame(() => { f.style.opacity = 0; }); };
  window.__fadeOut = () => { const f = document.getElementById('fade'); if (f) f.style.opacity = 1; };
  window.__mv = (x, y) => { add(); const c = document.getElementById('cur'); c.style.left = x + 'px'; c.style.top = y + 'px'; };
  window.__hit = () => { const c = document.getElementById('cur'); c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); };
};

// wait until both mills hold their opening coil and every proof so far is decided
for (let i = 0; i < 120; i++) {
  const st = await Promise.all([7101, 7102].map(p => fetch(`http://localhost:${p}/api/status`).then(r => r.json()).catch(() => null)));
  if (st.every(x => x && x.lots.length > 0 && x.outbox.every(j => j.status === 'accepted'))) break;
  await sleep(1000);
}
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, recordVideo: { dir: OUT, size: { width: W, height: H } } });
await ctx.addInitScript(OVERLAY);
const page = await ctx.newPage();
const cap = (html, tag) => page.evaluate(([h, t]) => window.__cap(h, t), [html, tag]);
const card = (h, ps) => page.evaluate(([a, b]) => window.__card(a, b), [h, ps]);
async function go(url, ms = 900) {
  await page.evaluate(() => window.__fadeOut && window.__fadeOut()).catch(() => {}); await sleep(300);
  await page.goto(url, { waitUntil: 'domcontentloaded' }); await page.waitForSelector('.mast', { timeout: 15000 });
  await page.evaluate(() => { window.__cap('', ''); window.__fadeIn(); }); await sleep(ms);
}
// click with a zoom: glide the cursor over, push in on the control, click, hold, pull back out
async function zclick(loc, k = 1.45, hold = 800) {
  await loc.scrollIntoViewIfNeeded(); let b = await loc.boundingBox();
  const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
  await page.evaluate(([x, y]) => window.__mv(x, y), [cx, cy]); await sleep(480);
  await page.evaluate(([x, y, z]) => window.__zoom(x, y, z), [cx, cy, k]); await sleep(680);
  await page.evaluate(() => window.__hit()); await loc.click(); await sleep(hold);
  await page.evaluate(() => window.__zoom(0, 0, 0)); await sleep(550);
}
async function click(loc) {
  await loc.scrollIntoViewIfNeeded(); const b = await loc.boundingBox();
  await page.evaluate(([x, y]) => window.__mv(x, y), [b.x + b.width / 2, b.y + b.height / 2]); await sleep(500);
  await page.evaluate(() => window.__hit()); await loc.click();
}
async function drop(fileText, name) {
  await page.evaluate(([t, n]) => {
    const dt = new DataTransfer(); dt.items.add(new File([t], n, { type: 'application/json' }));
    document.querySelector('.sheet').dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
  }, [fileText, name]);
}
const t0 = Date.now(); const mark = s => console.log(((Date.now() - t0) / 1000).toFixed(1), s);

// ---- title ----
await go(URL.reg, 300);
await card('E-Ledger', ['Carbon of a steel lot, proven from the Indian mill to the EU CBAM declaration',
  'Four programs, four tabs. Each firm proves its step; nobody opens its books.']);
await sleep(3000); await card('', []); mark('title');

// ---- what each tab is for ----
await cap('<b>Public registry.</b> Checks every proof and keeps only hashes and spent tags.<small>It never sees names, prices or tonnes.</small>', 'Tab 1 · Registry');
await sleep(3900);
await go(URL.mill);
await cap('<b>Steel mill</b> (AM/NS Hazira). Its private book of coil, drawn from its verified plant figure.<small>It proves every lot it sells, on its own machine.</small>', 'Tab 2 · Mill');
await sleep(3900);
await go(URL.coater);
await cap('<b>Coater</b> (Uttam Galva). Buys coil, galvanises it, exports to the EU.<small>Every step it takes is proven here, then sent to the registry.</small>', 'Tab 3 · Coater');
await sleep(3900);
await go(URL.eu);
await cap('<b>EU importer.</b> Checks the exporter\'s declaration file and the CBAM bill.<small>It sees only CN code, tonnes, carbon and shipping bill.</small>', 'Tab 4 · EU importer');
await sleep(3900); mark('tabs');

// ---- 1. plan and buy ----
await go(URL.coater + '#plan', 600);
await cap('The coater asks both mills for <b>proven</b> quotes for 1,000 t of coil.', 'Coater · Plan and buy');
await zclick(page.getByRole('button', { name: 'Collect quotes and plan' }));
await page.getByRole('button', { name: 'Send purchase orders' }).waitFor({ timeout: 30000 });
await page.evaluate(() => scrollTo({ top: 330, behavior: 'smooth' })); await sleep(700);
await cap('Both mills are <b>Proven</b>; the cheaper trader has no ledger.<small>Buying proven coil costs ₹157.6 lakh less: CBAM €65/t instead of €245/t.</small>', 'Coater · Plan and buy');
await sleep(3900);
await zclick(page.getByRole('button', { name: 'Send purchase orders' }));
await cap('Orders sent. Each mill\'s GST e-invoice becomes a <b>proven sale</b>.', 'Coater · Plan and buy');
await sleep(2700); mark('plan');

// ---- registry sees the sales ----
await go(URL.reg, 700);
await cap('The registry accepted both sales and kept <b>only hashes</b>.<small>No buyer, no price, no tonnes in its log.</small>', 'Registry');
await sleep(3400); mark('registry');

// ---- 2. galvanise ----
await go(URL.coater + '#process', 700);
await cap('The coater galvanises the coil and <b>proves the step on its own machine</b>.', 'Coater · Galvanise');
for (const cb of await page.getByRole('checkbox').all()) await cb.check();
await zclick(page.getByRole('button', { name: 'Process and prove' }));
await page.waitForFunction(() => /done/.test(document.querySelector('.call-chip')?.textContent || ''), null, { timeout: 30000 });
await sleep(1000);
await go(URL.coater + '#book', 600);
await cap('1,000 t of GI coil at <b>2.57 t CO2/t</b>: mill carbon carried forward plus the coater\'s own.', 'Coater · Book');
await sleep(3000); mark('galvanise');

// ---- 3. declare ----
await go(URL.coater + '#declare', 700);
await cap('Export declaration: proven, the lot is spent, and a file is written for the EU importer.', 'Coater · Declare');
await zclick(page.getByRole('button', { name: 'Declare and prove' }));
await page.waitForFunction(() => document.querySelectorAll('a[download]').length > 0, null, { timeout: 30000 });
await sleep(1300); mark('declare');
const files = await page.evaluate(() => [...document.querySelectorAll('a[download]')].map(a => a.getAttribute('download')));
const decl = await (await fetch(URL.coater + 'api/declarations/' + encodeURIComponent(files[0]))).text();

// ---- 4. EU check ----
await go(URL.eu, 600);
await cap('The EU importer receives the file and drops it in.', 'EU importer');
await sleep(1000);
await drop(decl, files[0]);
await sleep(2300);
await cap('<b>Proven.</b> Proof valid, figures match, shipping bill bound, recorded once in India.', 'EU importer');
await sleep(2500);
await zclick(page.getByRole('tab', { name: 'CBAM cost' }), 1.3, 700);
await cap('CBAM on this shipment: <b>€65/t instead of €245/t</b>, about €180,000 saved.', 'EU importer · CBAM cost');
await sleep(3400); mark('eu');

// ---- tampered file ----
await click(page.getByRole('button', { name: 'Check another file' }));
const bad = JSON.parse(decl); bad.declaredIntensity = 1.5;
await cap('Now someone edits the file to claim <b>1.5</b> instead of 2.58 …', 'EU importer');
await sleep(1400);
await drop(JSON.stringify(bad), 'edited.json');
await sleep(2100);
await cap('<b>Not proven.</b> The figures no longer match the proof: red cross, the default applies.', 'EU importer');
await sleep(2700); mark('tamper');

// ---- cheat at the registry ----
await go(URL.coater + '#tests', 700);
await cap('A cheat: declare the same lot a second time …', 'Coater · Rule tests');
const card3 = page.locator('.sheet', { hasText: 'Declare the same lot twice' });
await zclick(card3.getByRole('button', { name: 'Try it' }), 1.4, 900);
await page.getByText('Refused by the registry').waitFor({ timeout: 30000 }).catch(() => {});
await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })); await sleep(600);
await cap('<b>Refused by the registry: already spent.</b> A lot cannot be used twice.', 'Coater · Rule tests');
await sleep(3000); mark('cheat');

// ---- end ----
await card('No firm opens its books.', ['29 of 29 system checks · 256-byte proofs checked in about 10 ms · 102 cheats stopped',
  'E-Ledger · RV College of Engineering · Sustain X 2026']);
await sleep(3000); mark('end');

const v = page.video(); await page.close(); await ctx.close(); await browser.close();
const p = await v.path(); renameSync(p, join(OUT, 'raw.webm')); console.log('video', join(OUT, 'raw.webm'));
