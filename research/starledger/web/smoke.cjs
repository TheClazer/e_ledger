const { JSDOM } = require('/tmp/spweb/node_modules/jsdom');
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').replace(/<script src="dist\/app.js" defer><\/script>/, '');
let d; const out = [];
const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window; w.matchMedia = () => ({ matches: true }); w.IntersectionObserver = class { observe() {} };
Object.defineProperty(w, 'crypto', { value: require('crypto').webcrypto, configurable: true });
w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
(async () => {
const tick = ms => new Promise(r => setTimeout(r, ms));
const waitDone = async () => { for (let i = 0; i < 200 && d.querySelector('#invOut').dataset.done !== '1'; i++) await tick(25); };
w.eval(fs.readFileSync(path.join(__dirname, 'dist/app.js'), 'utf8'));
d = w.document;

out.push('verdict: ' + d.querySelector('#verdict').textContent.slice(0, 160));
out.push('rows: ' + d.querySelectorAll('#tbl tbody tr').length + ' ' + d.querySelector('#count').textContent);
for (const b of d.querySelectorAll('#attackGrid button')) { b.click(); out.push(b.dataset.k + ': ' + d.querySelector('#attackOut .head').textContent); }
{ d.querySelector('#attackGrid button[data-k="offledger"]').click(); out.push('offledger gate: ' + d.querySelector('#attackOut .hint').textContent); }
for (const v of ['none', '1.6', '1.2']) { const s = d.querySelector('#certI'); s.value = v; s.dispatchEvent(new w.Event('change'));
  out.push('cert ' + v + ': ' + [...d.querySelectorAll('.node .I')].map(x => x.firstChild.textContent).join(' | ') + ' -> ' + d.querySelector('#verdict b').textContent); }
for (const v of ['impV', 'impD']) { const s = d.querySelector('#src'); s.value = v; s.dispatchEvent(new w.Event('change'));
  const t = d.querySelector('#verdict b').textContent; out.push('src ' + v + ': ' + t); if (v === 'impD' && !/undecided/.test(t)) throw new Error('import undecided missing'); if (v === 'impV' && !/3-star/.test(t)) throw new Error('import verified star missing'); }
{ const s = d.querySelector('#src'); s.value = 'dom'; s.dispatchEvent(new w.Event('change')); }
d.querySelector('#roleF').value = 'five'; d.querySelector('#roleF').dispatchEvent(new w.Event('change')); out.push('five filter: ' + d.querySelector('#count').textContent);
out.push('evidence tables: ' + d.querySelectorAll('#ev table').length + ', shadow rows: ' + d.querySelectorAll('.srow').length);
{ const st = [...d.querySelectorAll('#ev table')].at(-1); if (!st || !/550,000/.test(st.textContent) || !/false alarms/.test(st.textContent) || st.querySelectorAll('tr').length !== 10 || !/bill of entry/.test(st.textContent) || !/counts once/.test(st.textContent) || !/year closes clean/.test(st.textContent)) throw new Error('stress table missing'); out.push('stress: ' + [...st.querySelectorAll('tr')].slice(1).map(r => r.textContent).join(' | ')); }
out.push('desk: ' + d.querySelector('#regN').textContent + ' | reg rows ' + d.querySelectorAll('#regT tbody tr').length);
d.querySelector('#oGo').click(); out.push('order1: ' + d.querySelector('#orderOut .sum').textContent + ' | lines ' + d.querySelectorAll('#orderOut tbody tr').length + ' | checks ' + [...d.querySelectorAll('#orderOut td.ok')].length);
for (let i = 0; i < 200 && !/characters/.test(d.querySelector('#invSig').textContent); i++) await tick(25);
out.push('jwt: ' + d.querySelector('#invSig').textContent);
{ const ta = d.querySelector('#invJ'), go = d.querySelector('#invGo'), orig = ta.value;
  go.click(); await waitDone(); out.push('inv honest: ' + d.querySelector('#invOut').textContent);
  ta.value = orig.replace(/("Nm": "EMB-CO2E-T-PER-T",\s*"Val": ")([0-9.]+)/, (m, a, b) => a + (parseFloat(b) - 0.3).toFixed(6)); go.click(); await waitDone(); out.push('inv lower carbon: ' + d.querySelector('#invOut').textContent);
  ta.value = orig.replace(/"Qty": ([0-9.]+)/, (m, q) => '"Qty": ' + (parseFloat(q) * 2)); go.click(); await waitDone(); out.push('inv double qty: ' + d.querySelector('#invOut').textContent);
  ta.value = '{oops'; go.click(); await waitDone(); out.push('inv bad json: ' + d.querySelector('#invOut').textContent); ta.value = orig; }
d.querySelector('#oGo').click(); out.push('order2: ' + d.querySelector('#orderOut .sum').textContent);
d.querySelector('#oCheat').click(); out.push('cheat: ' + d.querySelector('#cheatOut').textContent.slice(0, 300));
d.querySelector('#oFam').value = 'Flat steel'; d.querySelector('#oFam').dispatchEvent(new w.Event('change')); d.querySelector('#oStar').value = '3'; d.querySelector('#oT').value = '2000000'; d.querySelector('#oGo').click();
out.push('flat: ' + d.querySelector('#orderOut .sum').textContent + ' | reg ' + d.querySelectorAll('#regT tbody tr').length);
d.querySelector('#oReset').click(); out.push('reset: ' + d.querySelector('#orderOut').textContent);
{ const a = d.querySelector('#aOut'); d.querySelector('#aGo').click();
  out.push('accept: ' + a.querySelector('.sum').textContent + ' | ' + a.querySelectorAll('p')[1].textContent + ' | tier ' + (a.querySelector('#aTier') ? a.querySelector('#aTier').textContent : 'MISSING') + ' | rejects ' + a.querySelectorAll('td.bad').length + ' | fill disabled ' + d.querySelector('#aFill').disabled);
  d.querySelector('#aFill').click(); out.push('after fill: ' + a.querySelector('.sum').textContent + ' | fill disabled ' + d.querySelector('#aFill').disabled);
  d.querySelector('#aReset').click(); out.push('accept reset: ' + a.textContent);
  d.querySelector('#aGo').click(); const before = a.querySelector('.sum').textContent;
  d.querySelector('#aRet').click(); out.push('return: ' + before + ' -> ' + a.querySelector('.sum').textContent + ' | note ' + (a.querySelector('#aRetNote') ? 'yes' : 'MISSING') + ' | rejects ' + a.querySelectorAll('td.bad').length + ' | ret disabled ' + d.querySelector('#aRet').disabled);
  d.querySelector('#aReset').click(); out.push('return reset: ret disabled ' + d.querySelector('#aRet').disabled); }
{ const x = d.querySelector('#xOut'); out.push('extend before: ' + x.querySelector('.sum').textContent + ' | rows ' + x.querySelectorAll('tbody tr').length);
  d.querySelector('#xLate').click(); out.push('extend late: ' + [...x.querySelectorAll('tr')].pop().textContent.slice(0, 220) + ' | late disabled ' + d.querySelector('#xLate').disabled);
  d.querySelector('#xRule').click(); out.push('extend after: ' + x.querySelector('.sum').textContent + ' | lapsed ' + x.querySelectorAll('td.bad').length + ' | btn disabled ' + d.querySelector('#xRule').disabled);
  d.querySelector('#xReset').click(); out.push('extend reset: ' + x.querySelector('.sum').textContent.slice(0, 60) + ' | note ' + d.querySelector('#xNote').textContent.slice(0, 120)); }
console.log(out.join('\n'));
})();
