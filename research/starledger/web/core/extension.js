// Replay of 2026: certificates for FY 2025-26 provisionally extended into April to
// June 2026 (MoS corrigendum, 6 Apr 2026), then settled by the FY 2026-27 rating.
// Intensities and stars are the register's (NISST lists as on 31.03.2026 and
// 30.11.2026, TMT bar rows); delivery tonnes and the buyer are illustrative.
import { starOf } from './ledger.js';

export const PROV_NOTE = 'extended to 30 Jun 2026; final after the FY 2026-27 rating';   // 58 characters

export function addExtensions(L, units) {
  return units.map((u, k) => {
    const reg = `GSC25-EXT-${String(k + 1).padStart(2, '0')}`;
    L.addPlant({ reg, of: `FY25-26 ${u.unit.split(',')[0]}`.slice(0, 100), name: `${u.unit.split(',')[0]} (TMT bars, FY 2025-26 certificate, extended)`,
      gei: u.fy26_I, starPrinted: u.fy26_printed, annualOutput: u.fy26_t * 3 / 12, pool: true, cert: true,
      provisional: PROV_NOTE, validFrom: '2026-04-01', validTo: '2026-06-30', state: u.state, stcd: '99', gstin: `99-DEMO-EXT-${k + 1}`, role: 'certified' });
    return { reg, u };
  });
}

// One delivery of `t` tonnes from each extended certificate to the buyer, in April to June.
export function deliver(L, ext, buyer, t = 1000, date = '2026-05-15') {
  return ext.map(({ reg, u }) => {
    const lot = L.makeFromPool(reg, 'TMT bars', t);
    return { reg, u, inv: L.invoice(lot.id, buyer, t, { hsn: '72142090', date }).inv };
  });
}

// The FY 2026-27 rating arrives: settle every extension with the register's new value.
export function settleAll(L, ext) {
  return ext.map(({ reg, u }) => ({ reg, u, lapsed: L.settle(reg, u.fy27_I, { newStar: u.fy27_printed, note: 'NISST list as on 30.11.2026' }) }));
}

export { starOf };
