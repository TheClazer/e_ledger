"""StarLedger paper content, rendered to LaTeX (IEEEtran) and to PDF by build_paper.py.
Every number comes from NUMBERS.md and the result files it names. No em dashes anywhere.
Draft for submission."""

TITLE = ("Gate-to-Gate Is Not Product Carbon: Verifiable Green Steel Ratings "
         "Carried on India's GST E-Invoices")
AUTHORS = ["Rayyan Shaikh, Mohith S D Gowda, Prajwal M, Tentan M S, Sanjana",
           "Dept. of CSE (Cyber Security), Dept. of Computer Science and Engineering, and Dept. of Information Science and Engineering, "
           "RV College of Engineering, Bengaluru, India. Guide: Dr. K. N. Subramanya, Principal."]
KEYWORDS = ("green steel, product carbon footprint, mass balance, chain of custody, e-invoicing, "
            "GST, carbon border adjustment, India, supply chain verification")

ABSTRACT = (
    "India's Green Steel Taxonomy rates steel with stars by its emission intensity, counting the plant's own "
    "emissions plus the carbon embodied in what the plant buys. The only plant-level intensities India publishes, "
    "the draft targets of the Carbon Credit Trading Scheme (CCTS) for 255 iron and steel units, are gate-to-gate. "
    "We show that the difference decides who looks green: read as stars, the gazette yields 23.84 Mt of 5-star "
    "steel, and 23.7 Mt of it comes from units that buy their steel or iron. With bought coil counted, every coater "
    "and cold-roller loses its star, and only 0.18 Mt can be confirmed 5-star from the data. We propose StarLedger, "
    "which carries each lot's intensity in attribute fields that India's GST e-invoice already has, carries it through "
    "processors by carbon conservation, and enforces a residual rule: when a mill allocates low-carbon lots, every "
    "other lot it issues must carry the higher remaining intensity. Buyers and a registry verify claims by replaying "
    "the record. On 300 simulated supply networks built on the real plants (43,294 lots) the check raised no false "
    "alarm and caught 9 of 10 cheat types at purchase and all 10 at year close. Run on the real register of 92 green "
    "steel certificates (11.14 Mt) it refused every oversold order, and on a public project claiming a green share "
    "it cut the share from 35.7% on paper to 21.3% checked. A check costs about 0.8 ms and adds 349 bytes to an "
    "invoice. The same record gives an exporting coater its real precursor value for the EU carbon border "
    "adjustment, about EUR 170 to 211 per tonne below the default in 2026. We release code, data and a live demo."
)

SECTIONS = []
S = SECTIONS.append

# I. Introduction
S(("h1", "Introduction"))
S(("p", "Buyers of steel increasingly pay for, or are asked to prove, low embodied carbon. In December 2024 India's "
        "Ministry of Steel notified a Green Steel Taxonomy that rates finished steel with stars: 5-star below 1.6 "
        "tCO2e per tonne of finished steel, 4-star from 1.6 to 2.0 and 3-star from 2.0 to 2.2 [1]. Its boundary is "
        "the plant's scope 1 and 2 emissions plus a limited scope 3 that includes \"embodied emissions in purchased "
        "raw materials and intermediary products\" [1, cl. 4]. The National Institute of Secondary Steel Technology "
        "(NISST) certifies plants under it and had listed 92 certificates covering 11.14 Mt by 30 November 2026 [4], "
        "[5]. A public procurement share for green steel from FY 2027-28 has been reported in draft form [7], [32], "
        "and the European Union is extending its Carbon Border Adjustment Mechanism (CBAM) to downstream steel goods "
        "and to \"resource shuffling\" [25]."))
S(("p", "Two gaps make these ratings hard to trust in a supply chain. First, a large share of India's finished steel "
        "is made by units that buy hot-rolled coil, billets, sponge iron or scrap and only roll, coat or melt it [9]. "
        "Their own gate-to-gate intensity is small, and nothing in the Taxonomy or NISST's guideline tells them how to "
        "obtain the carbon of what they bought [1], [4]. Second, when a mill sells part of its output as green, "
        "nothing records what intensity the rest of its output then carries, so the same reduction can be claimed "
        "for green lots and silently kept in the average of the others. In December 2025 the Ministry told "
        "Parliament that no monitoring or compliance mechanism exists for green steel procurement [6]."))
S(("p", "This paper makes three contributions. (i) A measurement: we re-rate all 255 units of the CCTS iron and steel "
        "schedule [3] under the Taxonomy boundary and show that the gazette, read naively, overstates 5-star "
        "steel by more than a hundredfold, with the same pattern in cement. (ii) A mechanism, StarLedger: a lot "
        "ledger whose values ride in the GST e-invoice's own attribute fields [22], with a residual rule enforced "
        "by replay, carbon carried through processors, certificates treated as capped pools, and a privacy split "
        "between a registry and buyers. (iii) An evaluation on real data with no fitted model: randomized fraud "
        "tests on networks of real plants, the real certificate register, edge cases from Indian tax and trade "
        "rules, and a link to CBAM. We state plainly what is not new in Section II."))

# II. Background and related work
S(("h1", "Background and Related Work"))
S(("h2", "Indian rules and data"))
S(("p", "The CCTS converts India's energy-efficiency scheme into an intensity-based carbon market. Its draft "
        "notification for iron and steel lists, for each of 255 obligated units, the baseline output and greenhouse "
        "gas intensity (GEI) for 2023-24 and targets for later years [3]. These GEIs are gate-to-gate; the London "
        "School of Economics' Grantham Institute already noted that units below 1.25 t/t are likely scrap-based "
        "furnaces or finished-steel processors [8]. Credits under the CCTS equal the gap between target and "
        "achieved GEI times output [29]. NISST's certificates rate a plant's products on the previous year's output; "
        "a 6 April 2026 corrigendum lets a certificate run to June of the next year and makes it \"cease to exist "
        "retrospectively\" if the renewal rates lower [2]. Since 2020 every business above a turnover threshold must "
        "register B2B invoices on an Invoice Registration Portal (IRP), which signs the payload and returns an "
        "Invoice Reference Number (IRN). The NIC schema v1.1 has per-item attribute (AttribDtls) and batch (BchDtls) "
        "fields [22]."))
S(("h2", "Carbon accounting along supply chains"))
S(("p", "Carrying emissions with goods is the E-liability idea of Kaplan and Ramanna [10]; Tolam Earth implemented "
        "hash-linked carbon records whose mass and carbon balances tally [11]. A cap on the environmental attributes "
        "allocated to outputs and a digital passport are patented by BASF [12]. Data exchange standards such as "
        "WBCSD's PACT move product footprints between firms but tie none to a delivery or check conservation [17]. "
        "ISO 22095 defines mass balance and book and claim models of chain of custody [16]. For steel, worldsteel's "
        "guideline allows mass balance with certificates drawn from a producer's internally verified bank [13]; "
        "SteelZero does not recognise such claims automatically because reductions are \"pooled and selectively "
        "allocated\" [18], and ECOS backs single-site mass balance while relabelling the rest as conventional [28]. Buyers and verifiers in Southeast Asia name weak traceability as the main obstacle [27]. Finkbeiner et al. recommend that any mass balance claim come with the residual product's "
        "result [15], and Japan's GX Steel Guideline already publishes a yearly audited residual footprint for "
        "non-green steel [14]. Proposals for India include a certificate registry [19] and retiring claims at sale "
        "or invoicing [20]. India's pollution board already ties battery recycling certificates to the IRN of the "
        "recycler's sales [21]. Commercial carbon software in India offers order-level tracking [35]."))
S(("h2", "What is new here"))
S(("p", "Not new: the residual idea, carrying carbon with goods, hash-linked records, a cap on allocation, the "
        "IRN as an anchor, and retirement at invoicing. New as far as we found: (a) the residual enforced per lot "
        "by replay, so a mill cannot issue any ordinary lot below its remaining intensity; (b) the value written "
        "in the e-invoice's own fields and carried through processors, so the next buyer can verify it from the "
        "invoice and a public record without an accredited verifier; and (c) the measured Indian results. A formal "
        "patent search beyond the sources cited remains future work."))

# III. The measurement
S(("h1", "The Purchased-Input Gap"))
S(("p", "We transcribed the 255 rows of the steel schedule [3] and tagged each unit's role (makes its own iron, "
        "melts bought metallics, or processes bought steel) from company reports. A processor's Taxonomy intensity "
        "is its own GEI plus the carbon of its input per tonne of output. With yield y (input tonnes per output "
        "tonne, 1.05 from India's input-output norms, DGFT SION C-469) and input intensity e_in:"))
S(("eq", r"e_{\mathrm{out}} = g_{\mathrm{own}} + y\,e_{\mathrm{in}}",
        "e_out = g_own + y e_in"))
S(("p", "Table I compares the naive reading (gazette GEI as stars) with the carried reading. The naive reading "
        "gives 23.84 Mt of 5-star steel from 17 units, which matches a CEEW estimate of about 24 Mt [7]. Of those, six "
        "coaters and cold-rollers (10.72 Mt) buy coil; with their group's coil or the cleanest domestic mill "
        "(2.27 t/t) none is eligible for any star, and even a certified 4-star coil lot at 1.97 puts them at 2.18 to "
        "2.24, 3-star at best (Fig. 1). Seven melt shops (11.35 Mt) run on bought scrap, sponge iron or ferro-alloys "
        "whose carbon is unpublished, so their rating is undecided; for them to stay 5-star, coal-route sponge iron "
        "can be at most 0.39 to 0.56 t per tonne of steel. One unit (0.18 Mt) makes its own iron and stays below 1.6."))
S(("table", "Re-rating the 255 CCTS steel units, baseline FY 2023-24 (units / Mt)",
   ["Rating", "Gazette read as stars", "Purchased input carried"],
   [["5-star", "17 / 23.84", "1 / 0.18"],
    ["4-star", "8 / 1.68", "8 / 1.68"],
    ["3-star", "30 / 3.83", "30 / 3.83"],
    ["Not eligible", "200 / 119.36", "206 / 130.08"],
    ["Undecided (input unknown)", "0 / 0", "10 / 12.94"]]))
S(("fig", "figures/fig1_flat_processors.png",
       "Six coaters and cold-rollers: gazette intensity against the intensity carried with certified 4-star coil "
       "and with their own group's coil, against the star bands."))
S(("p", "Three checks support the result. Moving every unit's GEI by its own random error of up to 10% (10,000 "
        "draws) leaves the naive count at 23.7 to 24.4 Mt in 90% of draws, and no coater reaches even 3-star. "
        "Industry declarations agree in order of magnitude: JSW's environmental product declaration gives its "
        "coated coil 2.76 tCO2e/t cradle to gate [26], against 0.12 to 0.15 for its coating units in the gazette and "
        "2.92 to 2.96 carried by our rule. Tata's declarations put a processor's own step at 1% (tubes) and 8% "
        "(rebar) of product carbon [26]. Read as product carbon, the six processors' gazette numbers would leave "
        "22.1 to 28.3 MtCO2e a year out of buyers' claims; these tonnes are counted at the mills, so the gap is in "
        "purchase claims, not in India's inventory."))
S(("p", "The gap is not specific to steel. In the draft cement schedule [31], 56 grinding units (117.9 Mt) are "
        "listed at an output-weighted 0.031 t/t, while slag cement made with bought clinker carries at least 0.224 "
        "(Fig. 2). Three aluminium rolling units are listed at 1.17 to 1.44 t/t while the metal they roll carries "
        "over ten times more (aluminium values from a third-party extraction of the "
        "draft schedule, not yet checked against the official PDF)."))
S(("fig", "figures/fig2_cement_grinding.png",
       "Cement grinding units: gazette intensity against the intensity carried with bought clinker, for "
       "Portland pozzolana and slag cement."))

# IV. StarLedger
S(("h1", "StarLedger Design"))
S(("h2", "Pools, lots and the residual rule"))
S(("p", "A unit that makes its own iron owns a yearly pool p with verified intensity g_p and output Q_p. Every "
        "tonne it sells is issued as a lot from that pool. Lots with an allocated (low-carbon) basis may carry any "
        "intensity the pool can afford; every other lot must carry the residual intensity at the moment of issue:"))
S(("eq", r"s_p = \frac{g_p Q_p + C_p - \sum_{a \in A_p} q_a e_a}{Q_p - \sum_{a \in A_p} q_a}",
        "s_p = (g_p Q_p + C_p - sum over allocated lots of q_a e_a) / (Q_p - sum of q_a)"))
S(("p", "where A_p is the set of allocated lots so far and C_p is the carbon of any CCTS credits the mill sold from "
        "the same reduction (zero unless a regulator adopts the rule; selling both counts one reduction twice). An "
        "issue is refused if allocated tonnes or carbon would exceed the pool. For example, if AM/NS Hazira (2.27) "
        "certified a quarter of its output at 1.6, every other lot would have to carry 2.49. A NISST certificate "
        "becomes a pool with a fixed intensity and a tonnage cap, so a buyer can see that certified tonnes were not "
        "sold past the cap or twice."))
S(("h2", "Processors, boundaries and the invoice"))
S(("p", "A processor issues output lots whose carbon is its own GEI times output plus the carbon of the lots it "
        "consumed, as in (1); mixed batches split this total across outputs, with any lower-carbon part balanced by "
        "a higher remainder. Material with no Indian e-invoice upstream starts on the document that does exist: "
        "imported coil on its customs bill of entry, whose tonnage caps all lots drawn on it, and scrap on the "
        "reverse-charge self-invoices that receive an IRN from 1 January 2027 [30]. An unverified foreign value keeps "
        "its carbon in the totals but sets the star of every downstream lot to \"undecided\". Each sale writes the lot "
        "identifier in BchDtls and the intensity, star, basis, boundary and lot hash in AttribDtls of the e-invoice "
        "[22]; because the IRP signs the whole payload, the lot hash is frozen at every sale. Returns follow the "
        "steel: a credit note sends tonnes back at the same intensity and never credits the pool."))
S(("h2", "Verification and privacy"))
S(("p", "A registry holds the full record and publishes a Merkle root over lot hashes in append order [34]. A buyer "
        "receives only the lots on its own path with membership proofs, recomputes the hash chain to every source "
        "pool and the mass and carbon balance at every step, and accepts a value only if all checks pass and the "
        "registry reports no issue on those pools. The registry replays every pool and consumption at any time. "
        "We also propose an IRP-side rule: a steel line from a registry member must carry the fields and cite a "
        "lot that seller holds, which stops unrecorded output at the moment it is invoiced. SHA-256 is implemented "
        "from FIPS 180-4 [33] and checked against Node's library; the demo signs invoices with RS256 and a test key."))

# V. Evaluation
S(("h1", "Evaluation"))
S(("h2", "Randomized fraud tests"))
S(("p", "We generated 300 random supply networks on real gazette plants, with mills, certificate holders, coaters, "
        "re-rollers and buyers trading illustrative volumes: 43,294 honest lots and 23,428 invoices. No honest invoice "
        "or audit was flagged. We then injected ten cheat types (Table II), each in 265 to 300 runs. Nine were caught "
        "at purchase in every run with the correct reason: seven by the buyer from its own path alone, two by the "
        "registry's live status on pools and double sales. The tenth, green lots balanced by steel that never enters "
        "the record, passes every purchase check. The proposed IRP rule stops it at the invoice whenever that steel "
        "is e-invoiced (265 of 265 for missing fields, borrowed and invented lots, with 0 of 23,428 honest and 0 of "
        "851 slag invoices stopped); steel billed as slag, sold to consumers or not invoiced is caught only at year "
        "close from the mill's verified output."))
S(("table", "Cheat types and where they are caught",
   ["Cheat", "Purchase", "Year close"],
   [["Processor writes own gate-to-gate GEI", "300/300", "300/300"],
    ["Same green lot sold twice", "300/300", "300/300"],
    ["Rest sold at plant average", "265/265", "265/265"],
    ["Upstream lot edited", "300/300", "300/300"],
    ["Edited and re-hashed", "300/300", "300/300"],
    ["Re-hashed, signed invoice edited", "300/300", "300/300"],
    ["Own emissions left out", "300/300", "300/300"],
    ["Re-roller claims own iron", "300/300", "300/300"],
    ["Phantom certified input", "300/300", "300/300"],
    ["Off-record steel", "0/265", "265/265"]]))
S(("h2", "Real certificates and a buyer's decision"))
S(("p", "We loaded the NISST register as of 30 November 2026: 92 certificates from 58 holders, 11.14 Mt, weighted "
        "intensity 1.37 t/t, 72% of it 5-star [5]. Over 200 runs an order desk placed 8,000 orders and wrote 15,319 "
        "invoices with no false alarm, and refused overselling, underclaiming and resale in 200 of 200 runs each "
        "(Fig. 3). For a public buyer we implemented an acceptance check for a project's green share. On a demo "
        "batch the supplier's paper share was 35.7% and the checked share 21.3%, 922 t short of a 26% target; over "
        "150 random projects, all 389 injected overstatements were refused and none of 619 honest deliveries. The "
        "reported draft tiers (20% 3-star, 5% 4-star, 1% 5-star [32]) pass or fail the same batch depending on whether "
        "a higher-star tonne counts toward a lower tier, which the draft does not say; a checkable rule forces that "
        "choice."))
S(("fig", "figures/fig3_certificates.png",
       "Certified tonnes in the NISST register (30 Nov 2026) by product family and star."))
S(("p", "Certificates also live in time. Of 38 holders renewed after the corrigendum, 4 printed a lower star for "
        "the same product, so their April to June sales under extension lose certification after the buyer accepted "
        "them; replay handles this without editing signed invoices. 36 of 38 were renewed after 30 June, leaving "
        "about 1.19 Mt sold in a window the rules do not address."))
S(("h2", "Edge cases from trade and tax rules"))
S(("table", "Edge-case tests (illustrative intensities, real rules)",
   ["Case", "Result"],
   [["Returns and cancellations", "1,500 notes, 600 cancels, 0 false alarms"],
    ["Mixed batches at a coater", "500 batches, 3 cheats 500/500"],
    ["Imported coil, bill of entry", "8 of 8 cheats caught"],
    ["Scrap on reverse-charge IRN", "7 of 7 cheats caught"],
    ["CCTS credits sold too", "rest 2.05 to 2.17; late claim caught"],
    ["Stock across year end", "year closes with 0 flags"],
    ["Carbon moved to non-checkers", "allowed; 96,000 t reported"],
    ["Schema fit, NIC v1.1", "2,652 documents, 10/10 broken caught"]]))
S(("p", "Mass balance permits one move we cannot prevent: a mill may give its cleaner lots to buyers who check and "
        "its dirtier lots to buyers who do not. In a test with 300,000 t at 1.95 from a 2.27 mill, the other "
        "700,000 t carried 2.41; the year close now reports the carbon moved (96,000 t), a number a rule could cap."))
S(("h2", "Cost and scale"))
S(("p", "In Node 22 on one core, a buyer's check of one invoice in a 100,000-lot record takes about 0.8 ms; with "
        "every step a mixed batch from three suppliers the check grows linearly at about 0.06 ms per record, so 64 "
        "tiers (764 records) take about 45 ms. The fields add 349 bytes per invoice. One month of national steel "
        "volume, 550,000 invoices and 1.1 million lots, was recorded in 60 s and fully audited in 208 s with 2.1 GB "
        "of memory. India registered 327.4 crore e-invoices in FY 2025-26 [36], so steel at this volume is a small "
        "addition to existing infrastructure. Timings are from one cloud machine and will vary by hardware."))
S(("h2", "Link to the EU carbon border adjustment"))
S(("p", "A coater exporting galvanised coil must report the embedded emissions of the coil it bought [23]. Without "
        "supplier data it falls back to the EU default for India, 4.28 t/t direct for flat products plus a mark-up "
        "of 10% in 2026 and 20% in 2027 [24]. Carrying the mill's value on the invoice instead saves EUR 170 to 211 "
        "per tonne in 2026 and EUR 204 to 245 in 2027 for the six processors at a certificate price of EUR 75.32 "
        "(Table IV; both columns include the 1.05 yield and the coater's own direct emissions, and the mill value is its gazette GEI times an assumed 0.9 direct share). The same record therefore serves the Indian star and the EU precursor value."))
S(("table", "CBAM saving for coaters from carried precursor values",
   ["Unit group", "Carried (t/t)", "Default (t/t)", "2026", "2027"],
   [["JSW Coated (3 units)", "2.58-2.61", "5.05-5.08", "EUR 186", "EUR 220"],
    ["Tata Steel BSL (2 units)", "2.81-2.85", "5.07-5.11", "EUR 170", "EUR 204"],
    ["Uttam Galva", "2.30", "5.10", "EUR 211", "EUR 245"]]))

# VI. Limits
S(("h1", "Limitations"))
S(("p", "We take the gazette and certificate numbers as given; StarLedger checks that claims are consistent with "
        "verified totals, not that the totals are right. The steel schedule is a draft. Unit roles come from company "
        "reports, and supplier links are known only for some processors. Trades in the simulations, GSTINs and "
        "buyers are illustrative, and scrap is set to zero embodied carbon. We have not run on NIC's sandbox, which "
        "needs a GST Suvidha Provider account, and the IRP rule is a proposal. Off-record steel sold to consumers is "
        "caught only at year close. Moving carbon between buyers is visible but not prevented. The CBAM figures use "
        "the gazette GEI scaled by an assumed 0.9 direct share."))

# VII. Conclusion
S(("h1", "Conclusion"))
S(("p", "India's green steel ratings count purchased inputs, but the only public plant data does not, and the "
        "difference turns a 0.18 Mt confirmable 5-star supply into an apparent 23.84 Mt. StarLedger closes the gap "
        "with tools India already runs: the GST e-invoice carries each lot's value, a residual rule makes every "
        "green tonne raise the rest of the mill's output, and buyers verify by replay. On real plants and real "
        "certificates it caught every cheat we injected with no false alarm, at a cost of under a millisecond per "
        "invoice. Next steps are a run on NIC's sandbox, a pilot with one mill and one coater, and work with NISST "
        "and the Ministry of Steel on requiring the fields for certified tonnes. Code, data and the demo are "
        "available from the authors on request."))

REFS = [
    "Ministry of Steel, Government of India, \"Green Steel Taxonomy,\" Gazette of India, Notification 763(E), 12 Dec. 2024.",
    "Ministry of Steel, Government of India, \"Corrigendum to the Green Steel Taxonomy,\" Gazette of India No. 101, 6 Apr. 2026.",
    "Ministry of Environment, Forest and Climate Change, \"Greenhouse Gases Emission Intensity Target Rules (iron and steel),\" draft G.S.R. 517(E), 26 Jun. 2026.",
    "National Institute of Secondary Steel Technology (NISST), \"Guideline for Green Steel Certification,\" 30 Dec. 2025.",
    "NISST, \"Green Steel Certificates issued,\" lists as on 31 Mar. 2026 and 30 Nov. 2026. [Online]. Available: https://nisst.org/green-steel-certification/",
    "Lok Sabha, Unstarred Question No. 1526, Ministry of Steel, answered 9 Dec. 2025.",
    "K. Shetty and D. Yadav, \"How can India kickstart public and private procurement of green steel?,\" Council on Energy, Environment and Water (CEEW), 10 Aug. 2026.",
    "Grantham Research Institute, LSE, \"What does the CCTS mean for the Indian steel sector,\" Aug. 2025.",
    "R. Mundane, A. K. Sharma, N. Haque, K. Moinuddin, H. Kandra and A. Chakraborty, \"Towards green steel in India's small and medium enterprise steel sector: A critical review of cluster structures, product flows, energy use and carbon footprints,\" Sustainability, vol. 18, no. 17, 9124, 2026, doi: 10.3390/su18179124.",
    "R. S. Kaplan and K. Ramanna, \"Accounting for climate change,\" Harvard Business Review, Nov.-Dec. 2021.",
    "Tolam Earth, \"E-Ledger carbon traceability across varied manufacturing environments,\" Working Paper T04-01, Nov. 2025.",
    "BASF SE, \"Environmental attributes for materials,\" WO2023117969A1, 2023.",
    "worldsteel, \"Guidelines for GHG accounting when using chain of custody approaches,\" v1.2, Feb. 2026.",
    "Japan Iron and Steel Federation, \"GX Steel Guideline,\" rev. Jan. 2026 (English translation v4.1, May 2026).",
    "M. Finkbeiner, L. Roche and P. Holzapfel, \"From analysis-LCA to message-LCA: a lost cause?,\" Int. J. Life Cycle Assess., vol. 30, pp. 803-810, 2025.",
    "ISO 22095:2020, \"Chain of custody: general terminology and models\"; ISO 22095-2:2026, mass balance.",
    "WBCSD, \"PACT Technical Specifications,\" v3.0.2.",
    "Climate Group, \"SteelZero mass balance position,\" Sep. 2025.",
    "A. Garcia Cancino and P. Toledano, \"A market mechanism for the creation of a climate-differentiated market in the steel industry,\" Columbia CCSI, Jun. 2024.",
    "N. Jain, J. Dominguez Bennett, N. Abhyankar and A. Phadke, \"India's green steel turning point: A policy roadmap for green hydrogen-DRI/EAF steelmaking,\" India Energy and Climate Center, UC Berkeley, policy brief, May 2026.",
    "Central Pollution Control Board, \"Mandatory upload of GST e-invoices on battery waste EPR portal for generation of EPR certificates,\" under Battery Waste Management Rules, 2022, File No. CP-27/21/2022-WM-I, effective 1 Jul. 2026.",
    "Central Board of Indirect Taxes and Customs, Notification No. 60/2020-Central Tax, G.S.R. 480(E), 30 Jul. 2020 (FORM GST INV-01, e-invoice schema); NIC e-invoice JSON schema, version 1.1.",
    "Regulation (EU) 2023/956 establishing a carbon border adjustment mechanism, OJ L 130, 16 May 2023.",
    "Commission Implementing Regulation (EU) 2025/2621 on default values for CBAM goods, 2025.",
    "Council of the EU, press release on the provisional agreement extending CBAM to downstream goods, 1 Dec. 2026.",
    "International EPD System, EPDs S-P-05017 (JSW Steel), S-P-05018 and S-P-05020 (Tata Steel), 2022.",
    "S&P Global Commodity Insights, \"Southeast Asia's green steel push faces verification hurdles,\" 16 Jun. 2026.",
    "ECOS, \"Trade low-carbon steel, not credits,\" Nov. 2025.",
    "Bureau of Energy Efficiency, \"Detailed procedure for compliance mechanism under the Carbon Credit Trading Scheme,\" v1.0, Jul. 2024.",
    "Central Board of Indirect Taxes and Customs, Notification No. 04/2026-Central Tax, 26 Oct. 2026.",
    "Ministry of Environment, Forest and Climate Change, \"Greenhouse Gases Emission Intensity Target Rules (cement),\" draft G.S.R. 234(E), 2026.",
    "IEEFA, \"Feedback on the draft National Steel Policy Vision 2047,\" 30 Oct. 2026.",
    "NIST, \"Secure Hash Standard,\" FIPS PUB 180-4, 2015.",
    "B. Laurie, A. Langley and E. Kasper, \"Certificate Transparency,\" RFC 6962, 2013.",
    "\"sentra.world\" product description, The Machine Maker, 25 Aug. 2025.",
    "GSTN, \"GST Statistics: 9 years,\" 2026.",
]
