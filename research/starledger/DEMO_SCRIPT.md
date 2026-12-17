# Live demo, about three and a half minutes (page order)

Open the page (works offline from web/index.html). One person drives, one talks.

1. **Headline (20 s).** "India's 5-star green steel is mostly steel someone else made." Read the gazette naively: 23.8 Mt 5-star; 23.7 Mt of it from units that buy their steel. Point at the source line (G.S.R. 517(E)).

2. **Carry the carbon on the invoice (40 s).** Real chain: AM/NS Hazira coil to Uttam Galva. Run at plant average, then at 1.60 (the 5-star line). Show the coated coil's star changing, and the e-invoice JSON with the carbon fields. Say: "No new portal. These fields already exist in the GST e-invoice." If a judge asks about imported coil, switch "Khopoli's coil comes from" to an import: with a verified foreign figure the coil is rated, with a declared one the star field reads "undecided" while the carbon still counts.

3. **Try to cheat it (30 s).** Click two attacks: double sale, and a processor writing its own gate-to-gate number. Both refused at purchase (the double sale by the registry, which sees every sale; the false number by the buyer alone). Mention the fuzz: 300 networks, 0 false alarms, 9 of 10 cheats caught at purchase, the tenth at year close.

4. **Green moves carbon, it does not remove it (20 s).** The shadow table: after a mill sells green lots, the rest of its steel must carry more. "This is the rule SteelZero says is missing; it is why they reject mass-balance credits."

5. **EU border (20 s).** Coater's CBAM bill: EUR 170 to 211 less per tonne in 2026 with the mill's real value on the invoice.

6. **Buy certified steel (40 s).** Real NISST register: 92 certificates. Place a 250,000 t TMT order in Maharashtra. Then "Sell 5,000 t past the cap": refused. Then edit the invoice JSON (lower the carbon by 0.3) and check: refused, and the page names the field the IRP-style RS256 signature no longer covers. Point at the grey line under it: "This is all the buyer is handed, its own few records with proofs. It never sees who else bought from this mill." Hand the keyboard to a judge and let them try.

6c. **Optional (25 s): a certificate lapses after delivery.** Six real FY 2025-26 certificates sell 1,000 t each in April to June 2026. Click "Apply the FY 2026-27 ratings": 4,000 t loses its certificate after the project accepted it, and the page names exactly which invoices. Line: "The rule already allows this; the ledger is how a buyer finds out."

7. **The decision (15 s).** Coater buying rule table: coil needs about 11% greenness for 3-star; the whole register backs 0.2% of coater output.

8. **Scale (10 s).** Same gap in cement: 56 grinding units at 0.031 t/t are at least 0.224 with bought clinker. If a judge asks "would this hold at national volume?", point at the Stress tests table just above: one month of India's steel invoices (550,000) recorded in a minute and fully audited in 3.5 minutes with 0 false alarms; the coater finding holds with every gazette number off by 10%. The same table answers the edge-case questions in one row each: imported coil, melt shops on scrap, a 64-tier chain, a mill selling CCTS credits as well as green steel, and coil left in the yard at year end.

9. **Close (10 s).** Limits are on the page. Pilot: one certified mill, one buyer, one month.

Backup if the laptop fails: screenshots of steps 2, 3 and 6, and results/*.json printed.

Optional extra (40 s), strongest first-user moment, consider moving it before step 7: scroll to "Accept a public project's deliveries", press Check this batch. Say: "On paper this project is 36% green and passes. Checked invoice by invoice it is 21% and 922 t short. One press orders the gap from the real register." Press the second button. Then read the line under it: "The Ministry's reported split is 20% 3-star, 5% 4-star, 1% 5-star. It never says if a 5-star tonne counts toward the 3-star share. This batch passes one way and is 922 t short the other. And the Ministry told Parliament last December that no monitoring or compliance mechanism exists. This is one."

If a judge asks about rejected steel (15 s): press New batch, Check this batch, then "Send 400 t back on a credit note". Say: "The supplier takes back 400 t. The project's green count drops by exactly 400 t, the credit note is refused if someone files it as a delivery, and the 400 t go back to the mill at the same carbon, so they can't be sold as green twice."

Optional line for the close (10 s): "This is not a stretch for government. Since July 2026 CPCB issues battery-recycling EPR certificates only against GST e-invoices and locks each IRN once used. We do the same for green steel, and carry the number through every processor."

Optional line on the CBAM band (why now): "On 1 December the EU agreed to extend CBAM to 417 downstream goods from 2028 and to act against resource shuffling, sending the clean steel to Europe and the dirty steel elsewhere. Watch the rest of the mill's invoices when I sell a green lot: the number goes up. That is shuffling, recorded at source."

Optional terminal moment (30 s), if a judge asks "can the buyer really check this on its own?": in `web/`, run `node buyer_cli.mjs check samples/bundle.json samples/root.txt samples/gazette.json` (ACCEPT, 8 lots, about 9.6 KB), then the same with `samples/tampered_rehashed_history.json` (REFUSE: not in the published log). Line: "Three files, no access to anyone else's sales, and the history can't be rewritten without the registry's root changing." Run `node buyer_cli.mjs make samples` once beforehand.
