// EU CBAM cost of one declared tonne, at the lot's proven value versus India's default value.
// Runs in Node and in the browser. Every number below has a source in SOURCES; our own modelling
// choices are marked ASSUMPTION and are swept in scripts/cbam_numbers.mjs.

// Product code used in the ledger -> CBAM CN heading.
export const CN_OF = { 1: '7208', 2: '7210', 3: '7214', 4: '7207' };
export const NAME_OF = { 1: 'Hot-rolled coil', 2: 'Galvanised (GI) coil', 3: 'TMT bars', 4: 'Steel (semis)' };

// India default values, direct emissions, tCO2e/t. Implementing Regulation (EU) 2025/2621 Annex I as
// corrected by (EU) 2026/1740. 7214: "other" lines (7214 10 00 is 4.32). 7207: non-forged lines.
export const INDIA_DEFAULT = { '7208': 4.28, '7209': 4.28, '7210': 4.28, '7213': 4.27, '7214': 4.27, '7207': 4.27 };
// Mark-up on default values: Reg. 2025/2621, +10% 2026, +20% 2027, +30% from 2028.
export const markup = y => (y <= 2026 ? 0.10 : y === 2027 ? 0.20 : 0.30);
// Benchmarks, BF-BOF route (column C, the route of India's default row), Implementing Regulation (EU) 2025/2620.
export const BENCHMARK_BFBOF = { '7208': 1.370, '7209': 1.458, '7210': 1.491, '7213': 1.364, '7214': 1.364, '7207': 1.364 };
// Share of the benchmark still covered by free allocation: Reg. (EU) 2023/956 Art. 31 with the ETS phase-out.
export const FREE_SHARE = { 2026: .975, 2027: .95, 2028: .90, 2029: .775, 2030: .515, 2031: .39, 2032: .265, 2033: .14, 2034: 0 };
export const PRICE_2026 = 75.32;      // EUR: mean of the first two 2026 quarterly CBAM prices (75.36, 75.28)
export const INR_PER_EUR = 100.75;    // ECB reference rate, 7 Dec 2026
export const DIRECT_SHARE = 0.90;     // ASSUMPTION: CCTS GEI includes grid power; CBAM steel counts direct only

export const SOURCES = [
  'India default values: Implementing Regulation (EU) 2025/2621, Annex I, corrected by (EU) 2026/1740',
  'Mark-up 10% / 20% / 30%: Implementing Regulation (EU) 2025/2621',
  'Benchmarks (BF-BOF): Implementing Regulation (EU) 2025/2620',
  'Free allocation phase-out 97.5% (2026) to 0% (2034): Regulation (EU) 2023/956 Art. 31 and Directive 2003/87/EC',
  'Certificate price EUR 75.32: mean of the Q1 and Q2 2026 quarterly prices',
  'INR/EUR 100.75: ECB reference rate, 7 Dec 2026',
  'ASSUMPTION: direct emissions = 0.90 x ledger intensity (swept 0.80 to 1.00)',
  'ASSUMPTION: certificate price held at the 2026 level for later years',
];

// EUR owed per tonne. mode 'default' uses India's default value with its mark-up; 'proven' uses the lot's
// intensity I (tCO2e/t) times the direct share. Same benchmark both ways, so the gap is price x emissions gap.
export function eurPerT({ cn, year = 2026, mode, I = 0, price = PRICE_2026, share = DIRECT_SHARE }) {
  const e = mode === 'default' ? INDIA_DEFAULT[cn] * (1 + markup(year)) : share * I;
  const b = BENCHMARK_BFBOF[cn] * FREE_SHARE[Math.min(Math.max(year, 2026), 2034)];
  return { e, b, eur: price * Math.max(0, e - b) };
}

// One declaration: both costs for one lot, per tonne and in total.
export function compare({ product, I, tonnes, year = 2026, opts = {} }) {
  const cn = CN_OF[product], d = eurPerT({ cn, year, mode: 'default', ...opts }), p = eurPerT({ cn, year, mode: 'proven', I, ...opts });
  return { cn, year, tonnes, I, defaultE: d.e, provenE: p.e, benchmark: d.b,
    defaultEurT: d.eur, provenEurT: p.eur, saveEurT: d.eur - p.eur,
    defaultEur: d.eur * tonnes, provenEur: p.eur * tonnes, saveEur: (d.eur - p.eur) * tonnes,
    saveInr: (d.eur - p.eur) * tonnes * INR_PER_EUR };
}
