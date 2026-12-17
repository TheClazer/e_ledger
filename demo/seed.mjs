// Seed the demo: each mill puts part of its year's output on the ledger at its registered intensity.
import { call } from '../lib/sys.mjs';
for (const [port, t, who] of [[7101, 1000, 'AM/NS Hazira'], [7102, 2000, 'JSW Vijayanagar']]) {
  const j = await call(`http://localhost:${port}`, '/api/issue', { tonnes: t }, 60000);
  console.log(`${who}: drew ${t} t HR coil from its pool, registry entry #${j.entry?.n} (${j.status}, proof ${j.proveMs} ms)`);
}
