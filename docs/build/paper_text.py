"""Text shared by the report, the paper and the poster. Numbers come from nums.N only."""
from nums import N

ABSTRACT_REPORT = [
    "Since 2026 the EU charges importers for the carbon emitted in making the steel they buy (CBAM). Without verified plant data "
    f"the importer pays on India's default value, {N['default_india']} t CO2 per tonne plus a 10% mark-up, which is above the real "
    "figure for most Indian plants. Steel reaches Europe through mills, processors and traders that will not open their books to "
    "each other, so a verified plant figure rarely reaches the declaration, and processors who buy coil either understate or pay "
    "the default.",
    "E-Ledger carries the carbon figure of every lot of steel from a verified plant figure, through any number of processing steps "
    "and sales, to the EU declaration, using zero-knowledge proofs. Each firm proves on its own computer that the figure it passes on "
    "follows from what it received plus its own verified emissions; a public registry checks every proof and keeps only hashes and "
    "spent tags, so a lot cannot be used twice and no firm reveals its emissions, tonnes or prices. Six proof rules were built "
    "(issue, process, sell, green claim, year close, export declaration) in Circom with Groth16 proofs.",
    f"On a 4-core machine each proof takes {min(N['prove'].values())/1000:.1f} to {max(N['prove'].values())/1000:.1f} s, is checked in about "
    f"10 ms and is {N['proof_bytes']} bytes. {N['attack_tries']} attack attempts of {N['attack_types']} kinds, plus 4 declaration cheats, "
    f"were all stopped. On India's CCTS gazette, a proven plant figure beats the default at {N['beats26']} of {N['pools']} iron-making "
    f"units in 2026 (output-weighted saving EUR {N['ow26']} per tonne, EUR {N['ow30']} in 2030). For the six coaters that buy their coil, "
    f"the carried figure saves EUR {N['co_save26_lo']} to {N['co_save26_hi']} per tonne against the default and corrects an "
    f"understatement of EUR {N['co_under_lo']} to {N['co_under_hi']} per tonne. The system feeds the EU's accredited verifier; it does "
    "not replace it. The work addresses SDG 9 (target 9.4) and SDG 13 (target 13.2).",
    "Keywords: carbon border adjustment, zero-knowledge proofs, product carbon footprint, supply chain, steel, India.",
]

REFS = [
    "R. S. Kaplan and K. Ramanna, “Accounting for climate change,” Harvard Business Review, Nov.-Dec. 2021.",
    "Tolam Earth, “E-Ledger carbon traceability across varied manufacturing environments,” Working Paper T04-01, Nov. 2025.",
    "J. Man, S. Jaffer, P. Ferris, M. Kleppmann and A. Madhavapeddy, “Emission Impossible: privacy-preserving carbon emissions claims,” arXiv:2506.16347, 2025.",
    "C. Udokwu and S. Craß, “Zero-knowledge proof extensions for digital product passports in sustainability claims reporting and verifications,” Electronics, vol. 15, no. 4, Art. 745, 2026, doi: 10.3390/electronics15040745.",
    "J. Kiesel and J. Heiss, “Confidentiality-preserving verifiable business processes through zero-knowledge proofs,” arXiv:2509.20300, 2025.",
    "J. Groth, “On the size of pairing-based non-interactive arguments,” in Proc. EUROCRYPT 2016, LNCS 9666, pp. 305-326.",
    "L. Grassi, D. Khovratovich, C. Rechberger, A. Roy and M. Schofnegger, “Poseidon: a new hash function for zero-knowledge proof systems,” in Proc. 30th USENIX Security Symp., 2021, pp. 519-535.",
    "M. Bellés-Muñoz, M. Isabel, J. L. Muñoz-Tapia, A. Rubio and J. Baylina, “Circom: a circuit description language for building zero-knowledge applications,” IEEE Trans. Dependable Secure Comput., vol. 20, no. 6, pp. 4733-4751, 2023.",
    "E. Ben-Sasson et al., “Zerocash: decentralized anonymous payments from Bitcoin,” in Proc. IEEE Symp. Security and Privacy, 2014, pp. 459-474.",
    "Regulation (EU) 2023/956 of the European Parliament and of the Council establishing a carbon border adjustment mechanism, OJ L 130, 16 May 2023.",
    "Commission Implementing Regulations (EU) 2025/2620 (benchmarks) and (EU) 2025/2621 (default values), as corrected by (EU) 2026/1740. Values taken from secondary sources; to be checked against the Official Journal.",
    "Ministry of Environment, Forest and Climate Change, Government of India, draft notification G.S.R. 517(E), greenhouse gas emission intensity targets under the Carbon Credit Trading Scheme, 26 Jun. 2026.",
    "Catena-X Automotive Network, “CX-0136 Use Case PCF,” standard.",
    "WBCSD Partnership for Carbon Transparency, “PACT Technical Specifications,” v3.0.2.",
    "ISO 22095:2020, Chain of custody: general terminology and models.",
    "World Steel Association, “Guidelines for GHG accounting when using chain of custody approaches,” v1.2, Feb. 2026.",
    "Argus Media, report on Sandbag's analysis of CBAM costs for Indian steel exports, 8 Apr. 2026.",
    "Q. Huangfu and J. A. J. Hall, “Parallelizing the dual revised simplex method,” Math. Program. Comput., vol. 10, pp. 119-142, 2018.",
    "BASF SE, “Environmental attributes for materials,” WO2023117969A1.",
    "M. Finkbeiner, L. Roche and P. Holzapfel, “From analysis-LCA to message-LCA: a lost cause?,” Int. J. Life Cycle Assess., vol. 30, pp. 803-810, 2025, doi: 10.1007/s11367-025-02460-9.",
    "Ministry of Steel, Government of India, Green Steel Taxonomy, Gazette notification 763(E), 12 Dec. 2024; NISST guideline and green steel certificate register, 30 Dec. 2025.",
    "P. Das, “EU's carbon rules enter implementation phase, putting Indian MSMEs under pressure,” Down To Earth, 12 Oct. 2026.",
    "Pratama, conceptual model of zero-knowledge proofs and smart contracts for CBAM auditing, JIMA, vol. 6, no. 2, Jul. 2026.",
    "CBAM verification rules (accreditation to EN ISO/IEC 17029:2019, mandatory site visit for 2026 data, 30 Sep. 2027 first declaration, EUR 100 per tonne penalty), as summarised by cbamguide.com, accessed Dec. 2026.",
    "CEEW, green steel certification totals as of 31 Mar. 2026 (12.40 Mt from about 90 producers), reported by SteelOrbis, 17 Aug. 2026.",
]

# ---------------------------------------------------------------- draft paper (IEEE article order)
PAPER = [
    ("h", "Title"),
    ("p", "E-Ledger: Zero-Knowledge Proven Product Carbon from Indian Steel Mills to the EU CBAM Declaration"),
    ("p", "Rayyan Shaikh, Mohith S D Gowda, Prajwal M, Tentan M S, Sanjana, and K. N. Subramanya. RV College of Engineering, Bengaluru, India."),
    ("h", "Abstract"),
    ("p", " ".join(ABSTRACT_REPORT[:3])),
    ("h", "I. Introduction"),
    ("p", "CBAM makes the carbon content of imported steel a cost line for the EU importer from 2026. The figure that sets the cost is "
          "either a verified actual value from the producing installation or a default value with a mark-up. For India's flat steel the "
          f"default is {N['default_india']} t CO2 per tonne, while the median iron-making unit in India's CCTS gazette reports {N['gei_med']} "
          "t CO2e per tonne. The gap is worth hundreds of euros per tonne, but only if the verified figure reaches the declaration."),
    ("p", "It usually does not. Coated and cold-rolled products are made by processors that buy hot-rolled coil; their own emissions are "
          f"{N['co_own_lo']} to {N['co_own_hi']} t per tonne and nearly all of the product's carbon sits in the bought coil. CBAM counts "
          "precursor emissions, so the processor needs its supplier's figure for the specific coil. Supplier templates and footprint-exchange "
          "standards pass that figure as a typed number: nobody downstream can check it, and nothing stops the same verified tonnes from "
          "being allocated to two buyers."),
    ("p", "This paper asks whether a chain of firms can carry a checkable product carbon figure from plant to declaration without any firm "
          "revealing its data, quickly enough to attach one proof to every sale. Contributions: (1) a lot model and six proof rules that "
          "conserve tonnes and carbon across firms, stop double use, and end in a CBAM declaration proof; (2) an open implementation with "
          f"{N['attack_tries']} adversarial attempts, none successful; (3) proofs of 0.5 to 1.6 s and 256 bytes per step; (4) the first "
          f"plant-level estimate of what a proven figure is worth across {N['pools']} Indian iron-making units and six processors, 2026 to 2034."),
    ("h", "II. Related Work"),
    ("p", "E-liability accounting [1] proposed passing emissions with products like inventory cost; the Tolam Earth E-Ledger [2] implements "
          "signed, hash-linked records whose mass and carbon balances tally, but checking requires the records. PACT [14] and Catena-X [13] "
          "standardise footprint exchange without binding a footprint to a delivery or limiting how often it is given. Chain-of-custody "
          "guidance from ISO [15], worldsteel [16] and BASF's patent [19] caps allocation at inputs inside the producer's books; Finkbeiner et "
          "al. [20] recommend reporting the residual product alongside any mass-balance claim. Zero-knowledge work on carbon is recent: Man et "
          "al. [3] prove one supplier-to-customer emissions claim; Udokwu and Craß [4] prove passport claims with Groth16 and implement a "
          "composition circuit; Kiesel and Heiss [5] chain proofs of process steps across firms in a zkVM, at 6.25 s to 464 s per proof; Pratama "
          "[23] proposes ZK auditing of CBAM conceptually. None enforces conservation across firms, prevents double use, binds tax invoices, "
          "or ends in a CBAM declaration."),
    ("h", "III. System and Threat Model"),
    ("p", "Parties: plants with a verified intensity (from the CCTS gazette or a green steel certificate), processors, traders and exporters, "
          "a public registry, and the EU importer with its accredited verifier. Each firm holds a secret key. The registry is honest-but-"
          "curious: it verifies proofs and keeps state, and must learn no intensities, tonnes or prices. Firms are malicious toward each "
          "other: they may understate output intensity, inflate output, sell a lot twice, sell another firm's lot, alter an invoice after "
          "proving, claim a green rating they lack, or move low-carbon lots to export while the rest of a plant's output carries less than "
          "it should. Out of scope: whether the plant's verified figure itself is true (that is the accredited verifier's job) and theft of "
          "a firm's own key."),
    ("h", "IV. Design"),
    ("p", "A lot is (I, t, pk, product, salt) with public leaf Poseidon(I, t, pk, product, salt) [7] in a depth-20 Merkle tree; plant pools "
          "sit in a depth-10 tree. Using a lot reveals nullifier Poseidon(leaf, sk), as in Zerocash [9]. Every rule is a Groth16 proof [6] "
          "over the current roots. Issue creates a lot from a pool, decreasing the pool's remaining tonnes. Process enforces "
          "I_out = g + y · I_in and t_out ≤ t_in / y for own intensity g and yield y. Sell splits a lot into a sold part and a remainder at the "
          "same intensity and binds the buyer key and the e-invoice hash. Claim proves I below a Green Steel Taxonomy threshold [21]. Close "
          "proves a plant issued all its verified output and that its issued average is not below its verified average, so selling green "
          "lots forces the remainder up. Declare spends a lot and publishes CN code, tonnes and declared intensity D, with I ≤ D. All "
          "the process rule floors carbon at four decimals (under 0.0001 t/t per step); declarations round up."),
    ("h", "V. Implementation"),
    ("p", f"Circuits are written in Circom 2.2.3 [8] ({min(N['cons'].values()):,} to {max(N['cons'].values()):,} constraints) and proved "
          "with snarkjs 0.8 on BN254. The registry and wallets are Node.js modules; the same wallet runs in a browser worker. CBAM cost "
          "follows price × max(0, E − B × F(year)) with the EU benchmarks and free-allocation shares [10], [11]; India's default with "
          "mark-up is compared with the carried intensity times a direct-emission share (assumed 0.9, swept 0.8 to 1.0). Plant data are the "
          f"{N['plants']} steel units of the CCTS gazette [12] and {N['certs']} green steel certificates [21]. Code, data and results are public."),
    ("h", "VI. Evaluation"),
    ("p", f"Performance ({N['machine']}): median proving {N['prove']['claim']} ms (claim) to {N['prove']['step']} ms (process); median "
          f"checking 7 to 11 ms; proofs {N['proof_bytes']} bytes; largest proving key {max(N['pkey'].values())} MB. A nine-action chain "
          f"(issue and eight processing steps) needs {N['depth8_ms']/1000:.1f} s of proving in total, spread over the firms involved."),
    ("p", f"Security tests: {N['attack_tries']} attempts across {N['attack_types']} cheat types, and 4 declaration cheats (declare below "
          "the carried intensity, under another CN code, with different tonnes, or twice). None succeeded; most could not produce a proof, "
          "double use was rejected by the nullifier set, and post-proof edits to invoice or buyer failed verification."),
    ("p", f"Value: at 2026 parameters a proven plant figure costs less than the default at {N['beats26']} of {N['pools']} units (median "
          f"saving EUR {N['med26']}/t, output-weighted EUR {N['ow26']}/t; EUR {N['ow26_08']} and {N['ow26_10']} at shares 0.8 and 1.0); in "
          f"2030, EUR {N['ow30']}/t. For six processors on bought coil ({N['co_output_mt']} Mt/yr), declaring own emissions only costs zero "
          f"but understates by EUR {N['co_under_lo']} to {N['co_under_hi']}/t; the carried figure saves EUR {N['co_save26_lo']} to "
          f"{N['co_save26_hi']}/t against the default in 2026 and EUR {N['co_save30_lo']} to {N['co_save30_hi']}/t in 2030. In an end-to-end "
          f"run, a {N['decl_lot_t']} t galvanised lot carrying {N['decl_lot_I']} t/t was declared at {N['decl_I']}: EUR {N['decl_proven']}/t "
          f"against EUR {N['decl_default']}/t on the default."),
    ("p", f"System test: the registry, firm nodes, a GST e-invoice bridge, a linear-programming coil planner (HiGHS [18]) and an EU-side "
          f"checker were run as separate programs. {N['sys']['passed']} of {N['sys']['passed'] + N['sys']['failed']} checks passed: an e-invoice "
          f"file reaches the buyer's book in {N['sys']['drop_ms']/1000:.1f} s, the EU check takes {N['sys']['eu_ms']} ms, a registry crash is "
          f"recovered by replaying its log ({N['sys']['replay_ms']} ms) while firms keep proving, and a node killed after acceptance applies "
          f"its entry exactly once. The planned 1,000 t GI order declared at {N['sys']['declared']} t/t costs EUR {N['sys']['proven_eur']}/t "
          f"against EUR {N['sys']['default_eur']}/t on the default."),
    ("h", "VII. Discussion and Limitations"),
    ("p", "The savings come from verified plant data; E-Ledger's contribution is that such data reaches the declaration through processors "
          "without disclosure, cannot be lowered, and cannot be reused. The registry does not replace the accredited verifier or its site "
          "visit [24]. EU default and benchmark values were taken from secondary sources and must be checked against the Official Journal. "
          "The gazette is a draft with baseline-year data. The demo keys come from a single-party setup; deployment needs a multi-party "
          "ceremony. No firm has yet run the system on a live shipment."),
    ("h", "VIII. Conclusion"),
    ("p", "Zero-knowledge proofs make product carbon checkable across a chain of firms that do not trust each other, at a cost of about a "
          "second and 256 bytes per sale. On India's real plant data, carrying a proven figure is worth more than a hundred euros per tonne "
          "for most exported steel and is the only correct option for processors that buy coil. The chain already runs as separate programs; next "
          "are nodes at real firms, a pilot shipment, and a public setup ceremony."),
    ("h", "References"),
    ("p", "As in the report's reference list [1] to [25]."),
]

JOURNALS = [
    ["Journal of Cleaner Production (Elsevier)", "Primary target. Carbon accounting, CBAM, supply chains and industrial decarbonisation are core topics.",
     "IF 10.7 (5-yr 11); SJR 2023 Q1, h-index 309 (resurchify). Quartile from SJR, not checked on Clarivate.", "Hybrid journal; APC not confirmed. Review usually months."],
    ["Computers & Industrial Engineering (Elsevier)", "Alternative Q1. Strong fit for the ledger as an industrial information system.",
     "Q1 by OpenAlex subfields (journalmetrics.org); SJR and JCR quartile not checked.", "Hybrid; indicative APC USD 3,790 only if open access is chosen."],
    ["IEEE Access", "Fast fallback. Fits the security and systems contribution.",
     "IF 4.2; binary accept or reject peer review. Quartile not checked.", "APC USD 2,160 (5% off for IEEE members); about 4 to 6 weeks to publication."],
    ["IEEE Transactions on Industrial Informatics", "Stretch target for the systems and security angle.", "Not checked; confirm before submitting.", "Not checked."],
]

LEDGER = [
    ["Proven figure beats default (2026)", f"{N['beats26']} of {N['pools']} units", "python3 -I analysis/cbam_plants.py", "CCTS gazette; EU defaults and benchmarks"],
    ["Output-weighted saving 2026 / 2030", f"EUR {N['ow26']} / {N['ow30']} per t", "same", "same; direct share 0.9 (assumption)"],
    ["Coater saving vs default 2026", f"EUR {N['co_save26_lo']} to {N['co_save26_hi']} per t", "same", "gazette coaters; supplier GEI from company reports"],
    ["Coater understatement (own only)", f"EUR {N['co_under_lo']} to {N['co_under_hi']} per t", "same", "same"],
    ["Proof time, median", f"{min(N['prove'].values())} to {max(N['prove'].values())} ms", "node scripts/bench.mjs", "results/bench.json"],
    ["Proof size", f"{N['proof_bytes']} bytes", "same", "Groth16 on BN254"],
    ["Attack tests", f"{N['attack_tries']} tries, {N['attack_through']} through", "bash test.sh", "results/bench.json"],
    ["Declaration test", f"EUR {N['decl_save_eur']:,} saved on {N['decl_lot_t']} t", "node scripts/test_declare.mjs", "lib/cbam.mjs"],
    ["System test (separate programs)", f"{N['sys']['passed']} of {N['sys']['passed'] + N['sys']['failed']} checks pass", "node tests/system_test.mjs", "results/system_test.json"],
    ["CBAM price and rate", f"EUR {N['price']}; {N['fx']} INR/EUR", "lib/cbam.mjs", "Q1 and Q2 2026 CBAM prices; ECB 7 Dec 2026"],
]

RUBRIC = [
    ["SDG alignment and problem relevance (10)", "SDG 9.4 (CO2 per unit value added) and 13.2 (climate measures in policy). Affected users named: exporters, processors, EU importers, regulators. Urgency: CBAM payments from 2027 on 2026 imports. Sector evidence: Down To Earth on MSME costs, Argus/Sandbag on export exposure. Our own stakeholder interviews are still to be done.", "Ch. 1.1.3, 1.3"],
    ["Innovation and impact (20)", "First system that carries a proven figure across firms to the CBAM declaration with conservation and no double use; measured value on 239 real plants and 6 coaters.", "Ch. 1.2, 4.4 to 4.6"],
    ["Technical excellence and prototype (30)", "Six working proof rules, registry, firm nodes, e-invoice bridge, planner, EU checker, browser demo; 29 of 29 system checks; 102 attack tries plus 4 declaration cheats, none through; timing and size measured.", "Ch. 2 to 4.3"],
    ["Feasibility, scalability, sustainability (20)", "Runs on office laptops; one small registry server; open source; adoption path through the GST e-invoice and NISST; limits stated.", "Ch. 4.7 to 4.9"],
    ["Presentation, teamwork, demo (20)", "Live demo: issue, process, sell, declare, and a cheat being stopped; poster and slides.", "Poster, demo"],
    ["Paper and submission (20)", "Draft paper in IEEE article order; Q1 target Journal of Cleaner Production.", "Appendix A, B"],
]
