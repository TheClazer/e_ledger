"use strict";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const eur = (v, d = 0) => "€" + Number(v).toLocaleString("en-IN", { maximumFractionDigits: d, minimumFractionDigits: d });
const meur = (v) => "€" + (v / 1e6).toFixed(2) + " M";
const tn = (v) => Number(v).toLocaleString("en-IN", { maximumFractionDigits: 0 }) + " t";
const C = { ink2: "#4A4E57", steel: "#24476B", ember: "#B8460E", moss: "#2F6B4A", ink: "#15171C", ink3: "#868A92", rule: "#DCD6C8", ember_l: "#F4DFD2", moss_l: "#D9E8DD", steel_l: "#D7E1EC" };

const state = { meta: null, params: {}, segments: new Set(), states: new Set(), timer: null, map: null };
const fmt = {
  year: (v) => v, price: (v) => eur(v, 2), default_direct: (v) => Number(v).toFixed(2), direct_share: (v) => Number(v).toFixed(2),
  ccts_price: (v) => eur(v) + "/t", n: (v) => v, demand_share: (v) => Math.round(v * 100) + "%", K: (v) => v, audit_fee: (v) => eur(v),
};

async function api(path, body) {
  const r = await fetch(path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {});
  const j = await r.json();
  if (!r.ok) throw new Error(j.detail || "Request failed");
  return j;
}

/* ---------- tooltip ---------- */
const tip = $("#tip");
function showTip(e, html) { tip.innerHTML = html; tip.hidden = false; tip.style.left = Math.min(e.clientX + 14, innerWidth - 280) + "px"; tip.style.top = e.clientY + 14 + "px"; }
function hideTip() { tip.hidden = true; }
function bindTips(root) {
  root.querySelectorAll("[data-tip]").forEach((el) => {
    el.addEventListener("mousemove", (e) => showTip(e, el.dataset.tip));
    el.addEventListener("mouseleave", hideTip);
  });
}

/* ---------- controls ---------- */
function collect() {
  const p = {};
  for (const k of Object.keys(fmt)) p[k] = Number($("#" + k).value);
  p.seed = Number($("#seed").value) || 0;
  p.default_benchmark = $("#bench .on").dataset.v;
  p.segments = [...state.segments];
  p.states = [...state.states];
  return p;
}
function syncOutputs() { for (const k of Object.keys(fmt)) $("#o-" + k).textContent = fmt[k]($("#" + k).value); }
function schedule() { syncOutputs(); clearTimeout(state.timer); state.timer = setTimeout(runPlan, 380); }

function buildControls(meta) {
  const d = meta.defaults;
  for (const k of Object.keys(fmt)) { const el = $("#" + k); if (d[k] !== undefined) el.value = d[k]; el.addEventListener("input", schedule); }
  $("#seed").value = d.seed; $("#seed").addEventListener("change", schedule);
  document.querySelectorAll("#bench button").forEach((b) => {
    b.classList.toggle("on", b.dataset.v === d.default_benchmark);
    b.onclick = () => { document.querySelectorAll("#bench button").forEach((x) => x.classList.remove("on")); b.classList.add("on"); schedule(); };
  });
  d.segments.forEach((s) => state.segments.add(s));
  $("#segments").innerHTML = meta.segments.map((s) => `<button class="chip ${state.segments.has(s.id) ? "on" : ""}" data-id="${esc(s.id)}">${esc(s.label)}<small>${s.count}</small></button>`).join("");
  $("#segments").querySelectorAll(".chip").forEach((c) => (c.onclick = () => {
    const id = c.dataset.id; state.segments.has(id) ? state.segments.delete(id) : state.segments.add(id); c.classList.toggle("on"); schedule();
  }));
  $("#states").innerHTML = meta.states.map((s) => `<label><input type="checkbox" value="${esc(s)}"> ${esc(s)}</label>`).join("");
  $("#states").querySelectorAll("input").forEach((i) => (i.onchange = () => {
    i.checked ? state.states.add(i.value) : state.states.delete(i.value);
    $("#state-count").textContent = state.states.size ? state.states.size + " picked" : "all"; schedule();
  }));
  $("#run").onclick = runPlan;
  syncOutputs();
}

/* ---------- plan view ---------- */
async function runPlan() {
  $("#err").hidden = true;
  let r;
  try { r = await api("/api/plan", collect()); } catch (e) { $("#err").textContent = e.message; $("#err").hidden = false; return; }
  const p = collect(), c = r.compare, save = c.none - c.verisource;
  const audited = r.plan.filter((x) => x.audited).length, actual = r.plan.filter((x) => x.declare === "actual" && x.buy_t > 0).length;
  $("#verdict").innerHTML = `
    <div class="eyebrow">Recommendation for ${p.year}</div>
    <h1>Audit ${audited} of ${r.pool_size} suppliers. <em>Save ${meur(save)}.</em></h1>
    <p>Declaring the EU default costs ${eur(r.default_eur_t)} per tonne this year. Buying ${tn(r.demand_t)} across this pool,
    ${actual} supplier${actual === 1 ? "" : "s"} file actual emissions and the rest use the default.
    ${r.captured != null ? `That captures ${(100 * r.captured).toFixed(1)}% of what perfect information would save.` : ""}</p>`;
  const k = (l, v, s) => `<div class="kpi"><div class="l">${l}</div><div class="v">${v}</div><div class="s">${s}</div></div>`;
  $("#kpis").innerHTML = k("Total cost with VeriSource", meur(c.verisource), "CBAM plus audit fees")
    + k("If you audit nobody", meur(c.none), "everyone on the default")
    + k("Biggest suppliers first", meur(c.biggest), (c.biggest - c.verisource >= 0 ? meur(c.biggest - c.verisource) + " more" : meur(c.verisource - c.biggest) + " less") + " than VeriSource")
    + k("Default cost per tonne", eur(r.default_eur_t), p.year + ", " + Number(p.default_direct).toFixed(2) + " tCO2e/t plus mark-up");
  drawAudits(r);
  drawPolicies(c);
  drawTraj(r.trajectory, p.year);
  drawPlan(r.plan);
}

function drawAudits(r) {
  if (!r.log.length) { $("#audits").innerHTML = `<div class="empty">No audit is worth its fee for this pool. Every supplier stays on the default.</div>`; return; }
  const max = Math.max(5, ...r.log.map((a) => Math.max(+a.band_90.split(" to ")[1], a.revealed_gei)));
  const W = 420, H = 34, x = (v) => 8 + (W - 16) * Math.min(v, max) / max;
  $("#audits").innerHTML = r.log.map((a) => {
    const [lo, hi] = a.band_90.split(" to ").map(Number);
    const svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" preserveAspectRatio="none">
      <line x1="8" x2="${W - 8}" y1="20" y2="20" stroke="${C.rule}"/>
      <rect x="${x(lo)}" y="14" width="${Math.max(2, x(hi) - x(lo))}" height="12" rx="6" fill="${C.steel_l}"/>
      <line x1="${x(a.predicted_gei)}" x2="${x(a.predicted_gei)}" y1="12" y2="28" stroke="${C.steel}" stroke-width="2"/>
      <circle cx="${x(a.revealed_gei)}" cy="20" r="5.5" fill="${C.ember}" stroke="#fff" stroke-width="2"/>
      <text x="8" y="9" font-size="9" fill="${C.ink3}">0</text><text x="${W - 8}" y="9" font-size="9" fill="${C.ink3}" text-anchor="end">${max.toFixed(1)} tCO2e/t</text></svg>`;
    return `<div class="audit" data-tip="Predicted ${a.predicted_gei} (90% band ${esc(a.band_90)})<br>Gazette ${a.revealed_gei} tCO2e/t">
      <div class="n">${a.step}</div>
      <div class="who"><b>${esc(a.name || a.plant)}</b><span>${esc(a.state)} · ${esc(a.route)} · ${tn(a.capacity_t)} capacity</span></div>
      <div>${svg}</div>
      <div class="num">${eur(a.expected_value_eur)}<small>expected value of this audit</small></div></div>`;
  }).join("");
  bindTips($("#audits"));
}

function drawPolicies(c) {
  const L = state.meta.policy_labels, order = Object.keys(c).sort((a, b) => c[a] - c[b]);
  const max = Math.max(...Object.values(c)), W = 520, row = 30, H = order.length * row + 6, lw = 170;
  const bars = order.map((k, i) => {
    const w = (W - lw - 80) * c[k] / max, y = i * row + 4;
    const col = k === "verisource" ? C.ember : k === "oracle" ? C.moss : C.steel;
    return `<text x="${lw - 10}" y="${y + 17}" font-size="12" text-anchor="end" fill="${k === "verisource" ? C.ink : "#4A4E57"}" font-weight="${k === "verisource" ? 600 : 400}">${esc(L[k] || k)}</text>
      <rect x="${lw}" y="${y + 5}" width="${w}" height="16" rx="3" fill="${col}" opacity="${k === "none" ? 0.35 : 0.9}"/>
      <text x="${lw + w + 6}" y="${y + 17}" font-size="11" fill="${C.ink3}">${meur(c[k])}</text>`;
  }).join("");
  $("#policies").innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%">${bars}</svg>`;
}

function drawTraj(t, year) {
  const W = 520, H = 230, l = 46, r = 14, top = 14, b = 28;
  const max = Math.max(...t.map((d) => Math.max(d.default, d.verified_p90))) * 1.08;
  const x = (y) => l + (W - l - r) * (y - 2026) / 8, y = (v) => top + (H - top - b) * (1 - v / max);
  const line = (k) => t.map((d, i) => (i ? "L" : "M") + x(d.year) + "," + y(d[k])).join("");
  const band = t.map((d, i) => (i ? "L" : "M") + x(d.year) + "," + y(d.verified_p90)).join("") + t.slice().reverse().map((d) => "L" + x(d.year) + "," + y(d.verified_p10)).join("") + "Z";
  let grid = "";
  for (let v = 0; v <= max; v += 100) grid += `<line x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}" stroke="${C.rule}"/><text x="${l - 6}" y="${y(v) + 4}" font-size="10" text-anchor="end" fill="${C.ink3}">€${v}</text>`;
  const xt = t.map((d) => `<text x="${x(d.year)}" y="${H - 8}" font-size="10" text-anchor="middle" fill="${d.year === year ? C.ink : C.ink3}" font-weight="${d.year === year ? 700 : 400}">${d.year}</text>`).join("");
  const last = t[t.length - 1];
  $("#traj").innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%">${grid}
    <line x1="${x(year)}" x2="${x(year)}" y1="${top}" y2="${H - b}" stroke="${C.ink}" stroke-dasharray="3 3" opacity=".4"/>
    <path d="${band}" fill="${C.moss_l}"/><path d="${line("verified_median")}" fill="none" stroke="${C.moss}" stroke-width="2.4"/>
    <path d="${line("default")}" fill="none" stroke="${C.ember}" stroke-width="2.4"/>
    <text x="${W - r}" y="${y(last.default) - 7}" font-size="11" text-anchor="end" fill="${C.ember}" font-weight="600">Default ${eur(last.default)}</text>
    <text x="${W - r}" y="${y(last.verified_median) + 16}" font-size="11" text-anchor="end" fill="${C.moss}" font-weight="600">Verified median ${eur(last.verified_median)}</text>
    ${xt}</svg><div class="legend">Shaded band: 10th to 90th percentile of verified cost across the pool</div>`;
}

function drawPlan(plan) {
  const rows = plan.slice().sort((a, b) => (b.buy_t > 0) - (a.buy_t > 0) || a.cbam_eur_per_t - b.cbam_eur_per_t);
  const max = Math.max(...rows.map((p) => p.capacity_t));
  $("#plan").innerHTML = `<table><thead><tr><th>Supplier</th><th>State</th><th>Route</th><th class="r">Intensity</th><th>Buy</th><th class="r">Tonnes</th><th>Declare</th><th class="r">CBAM €/t</th><th class="r">CBAM cost</th></tr></thead><tbody>
    ${rows.map((p) => `<tr class="${p.buy_t > 0 ? "" : "dim"}"><td>${esc(p.entity_name || p.registration)}${p.audited ? ' <span class="pill actual">audited</span>' : ""}</td>
      <td>${esc(p.state)}</td><td>${esc(p.route)}</td><td class="r">${p.audited ? Number(p.baseline_gei_tco2e_per_t).toFixed(2) : "unknown"}</td>
      <td style="width:140px"><div class="bar" style="width:${(100 * p.buy_t / max).toFixed(1)}%;background:${p.declare === "actual" ? C.moss : C.steel}"></div></td>
      <td class="r">${p.buy_t > 0 ? Number(p.buy_t).toLocaleString("en-IN") : "0"}</td>
      <td><span class="pill ${p.declare}">${p.declare === "actual" ? "actual" : "default"}</span></td>
      <td class="r">${eur(p.cbam_eur_per_t)}</td><td class="r">${p.buy_t > 0 ? eur(p.cbam_cost_eur) : ""}</td></tr>`).join("")}</tbody></table>`;
}

/* ---------- plant map ---------- */
async function loadMap() {
  const p = collect(); p.year = Number($("#myear").value); $("#o-myear").textContent = p.year;
  const r = await api("/api/plants", p); state.map = r; drawMap();
}
function drawMap() {
  const r = state.map, q = $("#q").value.trim().toLowerCase(), year = $("#myear").value;
  const ps = r.plants.filter((p) => !q || [p.entity_name, p.registration, p.state].join(" ").toLowerCase().includes(q));
  $("#map-sub").textContent = `In ${year}, the default declaration costs ${eur(r.default_eur_t)} per tonne. ${r.default_cheaper} of ${r.plants.length} plants would pay less on the default.`;
  const W = 1000, H = 400, l = 56, rr = 20, top = 16, b = 40;
  const xm = Math.max(...r.plants.map((p) => p.baseline_gei_tco2e_per_t)) * 1.04, ym = Math.max(r.default_eur_t, ...r.plants.map((p) => p.verified_eur_t)) * 1.1;
  const x = (v) => l + (W - l - rr) * v / xm, y = (v) => top + (H - top - b) * (1 - v / ym);
  let g = "";
  for (let v = 0; v <= ym; v += 50) g += `<line x1="${l}" x2="${W - rr}" y1="${y(v)}" y2="${y(v)}" stroke="${C.rule}"/><text x="${l - 8}" y="${y(v) + 4}" font-size="11" text-anchor="end" fill="${C.ink3}">€${v}</text>`;
  for (let v = 0; v <= xm; v += 0.5) g += `<text x="${x(v)}" y="${H - b + 18}" font-size="11" text-anchor="middle" fill="${C.ink3}">${v.toFixed(1)}</text>`;
  const maxOut = Math.max(...r.plants.map((p) => p.baseline_output_t));
  const dots = ps.map((p) => `<circle cx="${x(p.baseline_gei_tco2e_per_t)}" cy="${y(p.verified_eur_t)}" r="${3 + 9 * Math.sqrt(p.baseline_output_t / maxOut)}"
      fill="${p.route === "BF-BOF" ? C.steel : C.ember}" fill-opacity=".55" stroke="#fff" stroke-width=".8"
      data-tip="<b>${esc(p.entity_name || p.registration)}</b><br>${esc(p.state)} · ${esc(p.route)}<br>Intensity ${p.baseline_gei_tco2e_per_t.toFixed(2)} tCO2e/t<br>Verified ${eur(p.verified_eur_t)}/t vs default ${eur(r.default_eur_t)}/t"/>`).join("");
  $("#scatter").innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%">${g}
    <line x1="${l}" x2="${W - rr}" y1="${y(r.default_eur_t)}" y2="${y(r.default_eur_t)}" stroke="${C.ink}" stroke-width="1.6"/>
    <text x="${W - rr}" y="${y(r.default_eur_t) - 6}" font-size="12" text-anchor="end" font-weight="600">Default ${eur(r.default_eur_t)}/t</text>
    ${dots}<text x="${(W + l) / 2}" y="${H - 4}" font-size="12" text-anchor="middle" fill="${C.ink3}">Plant emission intensity, CCTS gazette (tCO2e per tonne)</text>
    <text transform="translate(14 ${H / 2}) rotate(-90)" font-size="12" text-anchor="middle" fill="${C.ink3}">CBAM cost if verified (€ per tonne)</text></svg>`;
  bindTips($("#scatter"));
  const rows = ps.slice().sort((a, b) => a.verified_eur_t - b.verified_eur_t);
  $("#maptable").innerHTML = `<table><thead><tr><th>Plant</th><th>Registration</th><th>State</th><th>Route</th><th class="r">Output</th><th class="r">Intensity</th><th class="r">Verified €/t</th><th>Better choice</th></tr></thead><tbody>
    ${rows.map((p) => `<tr><td>${esc(p.entity_name)}</td><td>${esc(p.registration)}</td><td>${esc(p.state)}</td><td>${esc(p.route)}</td>
      <td class="r">${tn(p.baseline_output_t)}</td><td class="r">${p.baseline_gei_tco2e_per_t.toFixed(3)}</td><td class="r">${eur(p.verified_eur_t)}</td>
      <td><span class="pill ${p.verified_eur_t < r.default_eur_t ? "actual" : "default"}">${p.verified_eur_t < r.default_eur_t ? "verify" : "default"}</span></td></tr>`).join("")}</tbody></table>`;
}

/* ---------- India's share (Article 9) ---------- */
async function loadIndia() {
  const year = +$("#iyear").value, pc = +$("#iccts").value, k = +$("#istr").value;
  $("#o-iyear").textContent = year; $("#o-iccts").textContent = eur(pc) + " · ₹" + Math.round(pc * 100.751).toLocaleString("en-IN"); $("#o-istr").textContent = k.toFixed(2);
  const r = await api("/api/article9", { year, ccts_price: pc, stringency: k, price: +$("#price").value, direct_share: +$("#direct_share").value });
  const kp = (l, v, s) => `<div class="kpi"><div class="l">${l}</div><div class="v">${v}</div><div class="s">${s}</div></div>`;
  $("#ikpis").innerHTML = kp("Kept in India", (100 * r.retained_share).toFixed(1) + "%", "of the verified CBAM bill")
    + kp("Deducted per tonne", eur(r.gross_eur_t - r.net_eur_t, 2), "from " + eur(r.gross_eur_t) + " gross")
    + kp("Plant gap to target", (100 * r.median_gap).toFixed(1) + "%", "median, the only part priced")
    + kp("Price to keep half", r.price_for_half ? eur(r.price_for_half) : "never", r.price_for_half ? "≈ ₹" + Math.round(r.price_for_half * r.inr_per_eur).toLocaleString("en-IN") + " per tCO2e" : "at these targets");
  const W = 760, H = 260, l = 48, rr = 16, top = 12, b = 34, xm = 120;
  const x = (v) => l + (W - l - rr) * v / xm, y = (v) => top + (H - top - b) * (1 - v);
  let g = "";
  for (let v = 0; v <= 1.001; v += 0.25) g += `<line x1="${l}" x2="${W - rr}" y1="${y(v)}" y2="${y(v)}" stroke="${C.rule}"/><text x="${l - 6}" y="${y(v) + 4}" font-size="10" text-anchor="end" fill="${C.ink3}">${v * 100}%</text>`;
  for (let v = 0; v <= xm; v += 20) g += `<text x="${x(v)}" y="${H - 14}" font-size="10" text-anchor="middle" fill="${C.ink3}">€${v}</text>`;
  const path = r.curve.map((d, i) => (i ? "L" : "M") + x(d.ccts) + "," + y(d.share)).join("");
  $("#icurve").innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%">${g}
    <rect x="${x(4)}" y="${top}" width="${x(12) - x(4)}" height="${H - top - b}" fill="${C.ember_l}"/><text x="${x(8)}" y="${top + 14}" font-size="10" text-anchor="middle" fill="${C.ember}">expected launch price</text>
    <line x1="${x(+$("#price").value)}" x2="${x(+$("#price").value)}" y1="${top}" y2="${H - b}" stroke="${C.ink}" stroke-dasharray="3 3" opacity=".5"/><text x="${x(+$("#price").value) + 4}" y="${top + 28}" font-size="10" fill="${C.ink2}">EU price</text>
    <path d="${path}" fill="none" stroke="${C.steel}" stroke-width="2.4"/>
    <circle cx="${x(Math.min(pc, xm))}" cy="${y(r.retained_share)}" r="6" fill="${C.ember}" stroke="#fff" stroke-width="2"/>
    <text x="${(W + l) / 2}" y="${H}" font-size="11" text-anchor="middle" fill="${C.ink3}">CCTS certificate price (€ per tCO2e)</text></svg>`;
  const rows = r.plants.slice().sort((a, b) => (b.gross - b.net) - (a.gross - a.net));
  $("#itable").innerHTML = `<table><thead><tr><th>Plant</th><th>State</th><th>Route</th><th class="r">Intensity</th><th class="r">Target</th><th class="r">CBAM gross €/t</th><th class="r">Deducted €/t</th><th class="r">Kept</th></tr></thead><tbody>
    ${rows.map((p) => `<tr><td>${esc(p.entity_name || p.registration)}</td><td>${esc(p.state)}</td><td>${esc(p.route)}</td><td class="r">${p.gei.toFixed(3)}</td><td class="r">${p.target.toFixed(3)}</td>
      <td class="r">${eur(p.gross, 1)}</td><td class="r">${eur(p.gross - p.net, 2)}</td><td class="r">${p.gross > 0 ? (100 * (p.gross - p.net) / p.gross).toFixed(1) + "%" : ""}</td></tr>`).join("")}</tbody></table>`;
}

/* ---------- evidence and sources ---------- */
const FIGS = [
  ["fig_liability.png", "Verifying wins for almost every plant", "Verified versus default CBAM cost per tonne for all 226 plants, 2026 and 2034."],
  ["fig_K_secondary.png", "Audit order adds little at today's default", "Share of the perfect-information saving captured by each policy as audit slots grow."],
  ["fig_default_2026.png", "If the EU lowers India's default", "Where uncertainty-aware planning starts to beat simple rules."],
  ["fig_contract.png", "Contracts chosen on 2026 cost", "Extra 2026 to 2034 CBAM cost of picking suppliers on this year's cost alone."],
  ["fig_article9.png", "India keeps about 1% of the CBAM bill", "Share of verified CBAM cost deducted under Reg. (EU) 2026/2498, by CCTS price and target tightness."],
  ["fig_K_all.png", "All plant types", "Audit-slot curve when integrated majors are in the pool."],
  ["fig_flowchart.png", "Method", "From gazette data to the audit plan and sourcing decision."],
];
function loadEvidence() {
  $("#evi").innerHTML = FIGS.map(([f, t, s]) => `<figure><img src="/figures/${f}" alt="${esc(t)}" loading="lazy"><figcaption><b>${esc(t)}</b>${esc(s)}</figcaption></figure>`).join("");
}
async function loadSources() {
  const r = await api("/api/sources");
  $("#src").innerHTML = `<p>${esc(r.plants)}</p><dl>${Object.entries(r.params).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>`;
}

/* ---------- nav ---------- */
const loaded = {};
function show(v) {
  document.querySelectorAll("#nav button").forEach((b) => b.classList.toggle("on", b.dataset.view === v));
  document.querySelectorAll(".view").forEach((s) => s.classList.toggle("on", s.id === "view-" + v));
  if (v === "map") loadMap();
  if (v === "india") loadIndia();
  if (v === "evidence" && !loaded.e) { loaded.e = 1; loadEvidence(); }
  if (v === "sources" && !loaded.s) { loaded.s = 1; loadSources(); }
}
document.querySelectorAll("#nav button").forEach((b) => (b.onclick = () => show(b.dataset.view)));
$("#myear").addEventListener("input", () => { clearTimeout(state.mt); state.mt = setTimeout(loadMap, 200); $("#o-myear").textContent = $("#myear").value; });
["#iyear", "#iccts", "#istr"].forEach((s) => $(s).addEventListener("input", () => { clearTimeout(state.it); state.it = setTimeout(loadIndia, 150); }));
$("#q").addEventListener("input", () => state.map && drawMap());

(async () => {
  state.meta = await api("/api/meta");
  buildControls(state.meta);
  runPlan();
})();
