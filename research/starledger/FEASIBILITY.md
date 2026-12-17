# Feasibility, scale, cost and pilot path (Sustain X criterion 4, 20 marks)

Stored as data for the later report and slides. Every number is either measured here or sourced; assumptions are marked.

## Scale for all of India's finished steel
- Finished steel consumption FY 2025-26: 164 Mt (Ministry of Steel statement, Business Standard, 8 Apr 2026). Crude steel 168.4 Mt.
- Assumption: average B2B steel invoice of 25 t (not sourced; change it and the numbers scale linearly). That gives about 6.6 million invoices a year.
- For size against what the IRP already handles: 327.4 crore (3.27 billion) e-invoices were reported in FY 2025-26, 24.6 to 28.5 crore a month from Jul 2025 to Jun 2026 (GSTN, "GST Statistics: 9 years" report, tables on e-invoices; the report says its e-invoice data is not reconciled or audited, and two of its tables disagree for June 2026). On the 25 t assumption, steel lines would be about 0.2% of that volume. The busiest month, 28.5 crore, is about 110 invoices a second on average; one laptop core runs the buyer check at more than 1,000 a second.
- Extra data per invoice: 349 bytes measured (web/bench). 6.6 M x 349 B = about 2.3 GB a year for the whole country.
- Buyer check: 0.5 to 0.9 ms for chains up to 10 processing steps, 7.3 ms at 100 steps (results/bench.json, one laptop core). 6.6 M checks x 0.9 ms = about 1.7 CPU-hours a year.
- Order desk fill: 0.164 ms per order (run_certs, 8,000 orders).
- Measured at one month of national volume (web/scale.mjs, results/scale_550000.json, one core of this container, Node 22): 550,000 invoices and 1.1 million lots, recorded in 60 s; a buyer's check on 10,000 random invoices took 0.23 ms each, all passed; a full audit of every lot and invoice took 208 s and found 0 issues; 2.1 GB of memory. The network is synthetic (20 mills, 200 processors, 500 buyers, 25 t lots, half going through one processing step), so this shows the code's speed, not India's trade pattern. A year (6.6 M) would be about 12 times the memory on one machine, so a real registry would keep closed months on disk; nothing in the checks needs more than one lot's chain at a time.
- Conclusion: compute and storage are not the constraint. The constraints are institutional (who runs the record, who signs).

## Cost to a mill or coater
- No new hardware, no blockchain, no tokens. The carbon fields ride in existing NIC e-invoice v1.1 fields (AttribDtls, BchDtls); the IRP already signs the invoice.
- Software change: add the lot record and the residual rule to the seller's ERP export. Not costed here; a fair statement is "an ERP field mapping plus one library".
- For scale of what a mill already pays: a green steel certificate costs about Rs 95,000 per mill regardless of size, 10% upfront (BigMint, 20 Nov 2025, citing NISST sources). StarLedger adds no fee of its own; the registry's cost would sit inside that scheme.
- What small exporters already spend: industry sources put CBAM compliance at Rs 15 to 20 lakh per MSME unit (carbon accounting, third-party verification, reporting systems, training), and the central government is reported to be working on a scheme to absorb 90% of it, details not public (Kotak Neo news, undated, 2026; treat as reported, not policy). For a coater, part of that work is getting its coil supplier's value; with StarLedger that value arrives on the purchase invoice. We have not costed how much of the Rs 15 to 20 lakh that removes.
- Benefit side (measured, results/cbam_precursor.csv): an EU importer using the mill's actual value instead of India's default saves about EUR 170 to 211 per tonne of coated steel in 2026 and EUR 204 to 245 in 2027. Assumptions: EU default values and carbon prices from the EU implementing rules, direct share 0.9.

## Stakeholders and what each gets
| Who | Role | What they get |
|---|---|---|
| NISST / Ministry of Steel | issues Green Steel Certificates | certificates become capped pools; overselling is caught at sale, not at audit |
| GSTN / NIC (IRP) | already signs every B2B e-invoice | no new system; two optional fields used |
| BEE (CCTS) | publishes gazette GEIs | product numbers consistent with plant numbers (residual rule) |
| Mills that make their own iron | sellers | can sell certified green tonnes without double-counting questions (SteelZero's objection answered) |
| Coaters, cold-rollers, re-rollers | processors | a true product star instead of an inflated gate-to-gate one; CBAM evidence for EU buyers |
| Buyers (public procurement, auto, EU importers) | verify | one check on the invoice they already receive |
| Cement grinding units and clinker plants | same structure | same ledger, no change (112 chains tested) |

## Pilot path (smallest real test)
Simplest first pilot (tests the certificate cap only): one certified TMT producer from the NISST list and one buyer such as a public works department or a builder, one month of invoices carrying the fields, checked with our verifier. No law change is needed for a voluntary pilot.

Second pilot (tests the residual rule and the processor case):
1. One mill and one of its own processors where the coil transfer is already invoiced, for example a group pair such as JSW Dolvi (makes iron) and a JSW coated-products unit, or a Tata Steel mill and a Tata Steel BSL unit. Named only as the natural shape of a pilot; no contact has been made.
2. Run the ledger in shadow mode for one month beside existing invoices: no change to what is filed, compare carried numbers with what the processor would otherwise report.
3. Add one external buyer who runs the check on received invoices.
4. Then one certificate holder from the NISST list selling into the same processor, to test the cap.

## Sustainability of the approach itself
- Runs on existing public infrastructure (GST e-invoicing), so no new operator has to be funded.
- Open data inputs: CCTS gazettes, NISST certificate lists, BIS standards, EU CBAM defaults.
- Extends to other CCTS sectors whose products pass through processors (cement shown; aluminium has no buyer units in the gazette, so not shown).

## Honest limits for this criterion
- No partner has agreed to anything. The pilot is a proposal.
- Average invoice size is an assumption.
- Whether the Taxonomy lets a mill certify part of its output below plant average is not stated in the published text; the ledger supports both readings.

## Why a public buyer would want this (demand side)
- CII with Climate Catalyst, "Catalysing Demand for Green Steel through Public Procurement in India" (reported by Business Standard, 26 Feb 2026): proposes a 26% certified green steel share in public projects above Rs 1 crore from FY2028, about 16 Mt a year of demand by FY2030 (up to 24 Mt at 37%), at 0.2 to 1.2% extra project cost. This is a proposal; the Ministry of Steel was reported to be working on modalities, not a notified rule.
- The coverage we read says nothing on how a procuring officer checks that a delivered lot is green: no certificate-to-delivery link, chain of custody or invoice check. That check is exactly what StarLedger's buyer step does from the e-invoice, and a public works department is the natural first user in the pilot path above.
- Supply against that demand: the certificate register as on 30.11.2026 holds 11.1 Mt for FY 2026-27 (92 certificates), against the proposal's 16 Mt a year by FY2030. Certified supply exists at the scale of the proposal, which is why counting each delivered tonne once matters: the same certified tonne could otherwise be claimed by a private buyer and a public project.
- If money follows the tonne, the stakes rise. IEEFA's feedback on the draft National Steel Policy Vision 2047 (30 Oct 2026) proposes a contract for difference paid "on certified tonnes delivered", with those tonnes counting toward procurement shares "so the Government does not pay twice". A subsidy per delivered certified tonne pays out on exactly the claim StarLedger checks, and needs the same rule the acceptance check applies to projects: a delivered tonne is counted once (core/acceptance.js refuses an invoice already counted for another project). It is a proposal in a consultation letter, not policy.

## Does every seller already issue e-invoices?
- GST e-invoicing is mandatory above Rs 5 crore aggregate turnover from 1 Aug 2023 (CBIC Notification 10/2023-Central Tax, 10 May 2023). The smallest of the 58 certificate holders (Anjar TMT Steel, 9,782 t certified) clears that threshold at any steel price above about Rs 5,112 per tonne, far below any market price. So every certified seller on the register is already inside e-invoicing; StarLedger adds fields, not a new obligation. Small traders below the threshold who resell certified steel are the gap: their resale invoices are not reported to the IRP, so a buyer from them gets the chain only up to the trader's purchase.

Schema check, 16 Dec 2026: the IRP's 1 Aug 2026 change (GSTZen, 22 Jul 2026) makes ShipDtls.Gstin conditionally mandatory and adds ship-to state and PIN validations; it does not touch ItemList, AttribDtls or BchDtls. Our invoices carry no ShipDtls, so they are unaffected; the schema checker now applies the new ship-to rule when a mill ships coil straight to a coater's site (test_schema_full.mjs, 2 of the 10 broken invoices). We found no newer schema version than 1.1 in use.

Regulator precedent, 16 Dec 2026: CPCB already ties environmental certificates to GST e-invoices. Under its circular on the Battery Waste EPR portal (listed 19 Jun 2026), from 1 Jul 2026 recyclers generate EPR certificates only from e-invoices, matched on buyer GSTIN, metal and weight, and each IRN is locked once used (per Lawrbit's summary; circular text not read). So a ministry-level body using the e-invoice as the anchor for a green claim is not hypothetical. StarLedger goes further by putting the carbon value in the invoice itself and carrying it through processors.

How the buyer gets the signed record (checked 16 Dec 2026). The IRP returns the signed invoice to the seller only; it "does not send any emails with the e-Invoice to the Recipient" (Masters India, 23 Feb 2024), and sellers usually send a PDF or print. The signed QR code on that PDF carries header fields (GSTINs, invoice number and date, value, item count, main HSN, IRN), not item attributes, so the carbon fields cannot be checked from a printed QR. Two routes do carry them: the seller forwards the signed e-invoice JSON with the PDF, or the buyer downloads it. The GST e-invoice portal's JSON download lets "suppliers/recipients ... download signed e-Invoice JSON", by IRN, by period or in bulk for a month, with a GSTIN login (vatupdate.com, citing Kofax; undated). NIC's verification app checks "the QR code/signed JSON". So the buyer check needs the signed JSON, not the PDF, and that file is already available to the recipient. We have not used the portal ourselves (it needs a GSTIN login), so this rests on those two secondary sources.

## What a seller's billing software must change (checked 16 Dec 2026)
The two fields are optional in the NIC schema, and common billing software leaves them empty by default. SAP's own India e-invoice blog for SAP Business One says "Batch Details: this is an optional block and not mapped in SAP Business One" and "Attribute Name and Attribute value are not mapped", and that other blocks need a query added to the E-Billing mapping (EFM tool); undated SAP Community post, read 16 Dec 2026. Tally's e-invoice schema notes (Release 1.1, July 2021) do not mention either field, so we do not know whether TallyPrime fills them. Tally's e-invoice FAQ (read 16 Dec 2026) says "TallyPrime does not upload any additional information while sending data for generating e-Invoice" and that customised data "is not required for e-Invoice", so a small mill on TallyPrime cannot send the two fields today without a Tally change or the portal's offline JSON upload (Tally can export the e-invoice JSON for bulk upload; the fields would be added to that file). So adoption is a mapping change in each seller's billing setup, not new software, but it is not zero work, and a pilot needs one GSP or ERP partner to ship the mapping. We have not tested any ERP.

