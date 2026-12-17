"""E-Ledger final-phase EL report in the RVCE EL report format (cover, certificate, declaration,
abstract, contents, chapters 1 to 5, references in IEEE style, appendices).
Run from the repo root: python3 -I docs/build/report.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from nums import N, ATTACKS, CO26, CO30
import paper_text as PT

FIG = "docs/figures"
TITLE = "E-Ledger: Zero-Knowledge Proven Product Carbon from Indian Steel Mills to the EU CBAM Declaration"
TEAM = [("Rayyan Shaikh", "1RV24CY044"), ("Mohith S D Gowda", "1RV24CS158"), ("Prajwal M", "1RV24CS192"),
        ("Tentan M S", "1RV24IS138"), ("Sanjana", "1RV25IS410")]
GUIDE = "Dr. K. N. Subramanya"
GUIDE_ROLE = "Principal, RV College of Engineering"

doc = Document()
st = doc.styles["Normal"]; st.font.name = "Times New Roman"; st.font.size = Pt(12)
st.element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
for lvl, sz in ((1, 16), (2, 14), (3, 12)):
    h = doc.styles[f"Heading {lvl}"]; h.font.name = "Times New Roman"; h.font.size = Pt(sz); h.font.bold = True
    h.font.color.rgb = RGBColor(0, 0, 0); h.element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
for s in doc.sections:
    s.left_margin = Cm(3.0); s.right_margin = Cm(2.5); s.top_margin = s.bottom_margin = Cm(2.5)

def page_numbers():
    p = doc.sections[0].footer.paragraphs[0]; p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run()
    for t, txt in (("begin", None), (None, "PAGE"), ("end", None)):
        if t:
            e = OxmlElement("w:fldChar"); e.set(qn("w:fldCharType"), t); r._r.append(e)
        else:
            e = OxmlElement("w:instrText"); e.set(qn("xml:space"), "preserve"); e.text = txt; r._r.append(e)
page_numbers()

def C(text, size=12, bold=False, italic=False, after=4):
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_after = Pt(after)
    r = p.add_run(text); r.font.size = Pt(size); r.bold = bold; r.italic = italic; return p
def P(text, bold_lead=None, italic=False):
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.line_spacing = 1.5; p.paragraph_format.space_after = Pt(6)
    if bold_lead: p.add_run(bold_lead).bold = True
    r = p.add_run(text); r.italic = italic; return p
def B(items):
    for t in items:
        p = doc.add_paragraph(style="List Bullet"); p.paragraph_format.line_spacing = 1.3
        if isinstance(t, tuple): p.add_run(t[0]).bold = True; p.add_run(t[1])
        else: p.add_run(t)
def NUM(items):
    for i, t in enumerate(items, 1):
        p = doc.add_paragraph(); p.paragraph_format.line_spacing = 1.3
        p.paragraph_format.left_indent = Cm(0.9); p.paragraph_format.first_line_indent = Cm(-0.6)
        p.paragraph_format.space_after = Pt(3); p.add_run(f"{i}.  ")
        if isinstance(t, tuple): p.add_run(t[0]).bold = True; p.add_run(t[1])
        else: p.add_run(t)
NT = [0]; NF = [0]
def T(head, rows, caption, widths=None, size=10):
    NT[0] += 1; C(f"Table {NT[0]}: {caption}", 11, bold=True, after=2)
    t = doc.add_table(rows=1, cols=len(head)); t.style = "Table Grid"; t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, h in enumerate(head):
        c = t.rows[0].cells[i]; c.text = ""; r = c.paragraphs[0].add_run(h); r.bold = True; r.font.size = Pt(size)
    for row in rows:
        cells = t.add_row().cells
        for i, x in enumerate(row):
            cells[i].text = ""; r = cells[i].paragraphs[0].add_run(str(x)); r.font.size = Pt(size)
    widths = widths or [16.0 / len(head)] * len(head)
    t.autofit = False
    grid = t._tbl.tblGrid
    for i, gc in enumerate(grid.findall(qn("w:gridCol"))): gc.set(qn("w:w"), str(int(widths[i] * 567)))
    for row in t.rows:
        for i, w in enumerate(widths): row.cells[i].width = Cm(w)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
def F(name, caption, w=15.5):
    doc.add_picture(os.path.join(FIG, name), width=Cm(w)); doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
    NF[0] += 1; C(f"Figure {NF[0]}: {caption}", 11, italic=True, after=10)
def H(t, l=1): doc.add_heading(t, level=l)
def BR(): doc.add_page_break()
def eq(text):
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(text); r.font.name = "Cambria Math"; r.italic = True

# =================================== cover ===================================
C("RV COLLEGE OF ENGINEERING®, BENGALURU - 560059", 14, bold=True)
C("(Autonomous Institution Affiliated to VTU, Belagavi)", 11, italic=True, after=14)
C("DEPARTMENTS OF COMPUTER SCIENCE AND ENGINEERING (CYBER SECURITY),", 12, bold=True, after=0)
C("COMPUTER SCIENCE AND ENGINEERING, AND INFORMATION SCIENCE AND ENGINEERING", 12, bold=True, after=18)
C(TITLE, 17, bold=True, after=18)
C("Experiential Learning, Semester V: Final Phase", 13, bold=True, after=0)
C("Sustain X 2026, SDG Innovation Hackathon (SDG 9 and SDG 13)", 12, after=8)
C("REPORT", 14, bold=True, after=12)
C("Submitted by", 12, italic=True, after=6)
t = doc.add_table(rows=0, cols=2); t.alignment = WD_TABLE_ALIGNMENT.CENTER
for n, u in TEAM:
    c = t.add_row().cells; c[0].text = n; c[1].text = u
doc.add_paragraph()
C("Under the guidance of", 12, italic=True, after=4)
C(GUIDE, 13, bold=True, after=0); C(GUIDE_ROLE, 12, after=14)
C("In partial fulfilment for the award of degree of", 12, italic=True, after=2)
C("Bachelor of Engineering", 13, bold=True, after=14)
C("2026-2027", 13, bold=True)
BR()

# =================================== certificate ===================================
C("RV COLLEGE OF ENGINEERING®, BENGALURU - 560059", 13, bold=True, after=14)
C("CERTIFICATE", 15, bold=True, after=14)
names = ", ".join(f"{n} ({u})" for n, u in TEAM[:-1]) + f" and {TEAM[-1][0]} ({TEAM[-1][1]})"
P(f"Certified that the project work titled “{TITLE}” is carried out by {names}, who are bonafide students of RV College of "
  "Engineering, Bengaluru, in partial fulfilment for the award of degree of Bachelor of Engineering during the year 2026-2027. "
  "It is certified that all corrections and suggestions indicated for the internal assessment have been incorporated in the report. "
  "The report has been approved as it satisfies the academic requirements in respect of the Experiential Learning work prescribed by the institution.")
for _ in range(3): doc.add_paragraph()
t = doc.add_table(rows=2, cols=2)
t.cell(0, 0).text = "Signature of Guide"; t.cell(0, 1).text = "Signature of Head of the Department / Programme Coordinator"
t.cell(1, 0).text = f"{GUIDE}, {GUIDE_ROLE}"; t.cell(1, 1).text = ""
for _ in range(2): doc.add_paragraph()
P("External Viva", bold_lead="")
t = doc.add_table(rows=3, cols=2); t.style = "Table Grid"
t.cell(0, 0).text = "Name of Examiners"; t.cell(0, 1).text = "Signature with Date"
t.cell(1, 0).text = "1"; t.cell(2, 0).text = "2"
BR()

# =================================== declaration ===================================
C("DECLARATION", 15, bold=True, after=14)
P(f"We, {', '.join(n for n, _ in TEAM[:-1])} and {TEAM[-1][0]}, students of fifth semester B.E., RV College of Engineering, Bengaluru, "
  f"hereby declare that the Experiential Learning project titled “{TITLE}” has been carried out by us and submitted in partial "
  "fulfilment for the award of degree of Bachelor of Engineering during the year 2026-2027.")
P("We also declare that any Intellectual Property Rights generated out of this project carried out at RVCE will be the property of "
  "RV College of Engineering®, Bengaluru and we will be one of the authors of the same.")
P("Place: Bengaluru"); P("Date:")
t = doc.add_table(rows=1, cols=2); t.style = "Table Grid"
t.cell(0, 0).text = "Name"; t.cell(0, 1).text = "Signature"
for i, (n, u) in enumerate(TEAM, 1):
    c = t.add_row().cells; c[0].text = f"{i}. {n} ({u})"
BR()

# =================================== abstract ===================================
C("ABSTRACT", 15, bold=True, after=12)
for para in PT.ABSTRACT_REPORT: P(para)
BR()

# =================================== contents ===================================
C("TABLE OF CONTENTS", 15, bold=True, after=12)
for line in ["Abstract", "Chapter 1: Introduction", "    1.1 Overview, evolution and significance", "    1.2 Literature survey",
             "    1.3 Problem statement and definition", "    1.4 Objectives", "Chapter 2: Solution Design",
             "    2.1 Technology stack and rationale", "    2.2 The lot and what each firm keeps private", "    2.3 System architecture",
             "    2.4 The six proof rules", "    2.5 Flow of one export lot", "Chapter 3: Implementation Details",
             "    3.1 Repository layout and build", "    3.2 Circuits", "    3.3 Registry and wallets", "    3.4 CBAM cost model",
             "    3.5 Plant-level analysis on the CCTS gazette", "    3.6 Testing approach", "    3.7 Coding practices",
             "Chapter 4: Results and Discussion", "    4.1 End-to-end export of one GI coil lot", "    4.2 Attack tests",
             "    4.3 Proof size, speed and scale", "    4.4 What a proven value is worth at 239 plants", "    4.5 Processors that buy their steel",
             "    4.6 Comparison with alternatives", "    4.7 Sustainability and cost analysis", "    4.8 The whole chain as separate programs", "    4.9 Limitations",
             "Chapter 5: Conclusion and Future Scope", "References", "Appendix A: Draft paper",
             "Appendix B: Target journals", "Appendix C: Evidence ledger (claim, script, source)", "Appendix D: Sustain X rubric map"]:
    p = doc.add_paragraph(line); p.paragraph_format.space_after = Pt(1)
BR()

# =================================== chapter 1 ===================================
H("CHAPTER 1: INTRODUCTION")
H("1.1 Overview and Objective", 2)
P("Since 1 January 2026 the European Union charges importers of iron and steel for the carbon dioxide released when that steel was made. "
  "This is the Carbon Border Adjustment Mechanism (CBAM) [10]. For every tonne imported, the importer declares the embedded emissions and "
  "buys CBAM certificates priced like EU carbon allowances. If the importer cannot show verified data from the producing plant, it must use the "
  f"EU default value for the country and product. For Indian hot-rolled, cold-rolled and coated flat steel the default is {N['default_india']} tonnes of "
  "CO2 per tonne, with a mark-up of 10% in 2026, 20% in 2027 and 30% from 2028 [11].")
P("Most Indian iron-making plants emit far less than that default, so a verified plant figure is worth real money. The difficulty is that "
  "steel reaches Europe through a chain of firms. A mill makes hot-rolled coil, a coater galvanises it, a trader or exporter ships it. "
  "The coater's own emissions are small (0.12 to 0.18 t CO2e per tonne at the six coaters in India's gazette), and almost all of the coil's carbon "
  "was emitted at the mill. To declare a correct figure the exporter needs the mill's number for that exact coil, but the mill will not open "
  "its books to the coater, and the coater will not open its books to the exporter.")
P("E-Ledger solves this with zero-knowledge proofs. A zero-knowledge proof is a short piece of data that convinces anyone that a hidden number "
  "obeys a stated rule, without revealing the number. Each firm proves on its own computer that the carbon figure it passes on follows from "
  "the figure it received and its own verified emissions. A public registry checks every proof, keeps only fingerprints (hashes) of lots, and "
  "records a spent tag for every lot used, so the same carbon cannot be passed on twice. At export, the exporter proves that the figure it "
  "declares to the EU is at least the figure the lot carries.")
P("Objective: build and test a working system that carries a verified carbon figure from an Indian steel plant through any number of processors "
  "and sales to the EU CBAM declaration, so that every figure can be checked by anyone and no firm reveals its own data; and measure, on India's "
  "real plant data, what that is worth.")

H("1.1.2 Evolution of the project", 3)
B([("Phase 2 (E-Ledger / CarbonShift): ", "a CBAM cost calculator and a sourcing optimiser that chose suppliers to cut an importer's CBAM bill. "
    "It worked on country-level trade data and used a placeholder default value of 3.0 t/t. Its weakness was that every carbon figure was typed in "
    "and trusted."),
   ("Final phase, step 1 (data): ", f"rebuilt the numbers on India's Carbon Credit Trading Scheme gazette, which lists the emission intensity of "
    f"{N['plants']} steel units (draft G.S.R. 517(E), 26 June 2026) [12], India's {N['certs']} green steel certificates [21], and the official EU "
    "default values, mark-ups and benchmarks [11]."),
   ("Final phase, step 2 (proof): ", "replaced trusted numbers with proofs. Six proof rules (issue, process, sell, green claim, year close, "
    "export declaration) written as Circom circuits, a registry that checks them, and firm wallets that make them."),
   ("Final phase, step 3 (system): ", "the chain run as separate programs: one node per firm, a bridge that reads GST e-invoice JSON, "
    "a coil-sourcing planner that buys on proven values (the Phase 2 optimiser idea, rewritten because its code was not available), and an "
    "EU-side checker.")])

H("1.1.3 Significance and SDG alignment", 3)
P("SDG 9, target 9.4, asks industries to become cleaner and more resource-efficient, measured by CO2 emitted per unit of value added "
  "(indicator 9.4.1). SDG 13, target 13.2, asks countries to build climate measures into policy and planning. CBAM is exactly such a measure "
  "on the EU side, and India's CCTS and Green Steel Taxonomy are the Indian side. E-Ledger connects the two at the level of the single lot: a "
  "cleaner plant gets paid for being cleaner, through every firm that handles its steel, and the figure cannot be inflated or reused.")
P("Who is affected: Indian exporters and processors of steel, many of them small firms; EU importers who must declare; and Indian regulators "
  "who run the CCTS and the e-invoice system. India shipped about 4 Mt of CBAM-covered steel to the EU in 2025 (2.6 Mt flat, 0.83 Mt long). "
  "Sandbag estimated the 2034 CBAM bill on that trade at €762 million if national-average emissions are used and €407 million with its own "
  "plant-level method [17], so the gap between a default and a proven figure is hundreds of millions of euros a year. Small exporters report "
  "that they cannot get product-level data from their suppliers and fall back to EU defaults, at an estimated compliance cost of Rs 5 to 10 "
  "million per firm [22].")

H("1.2 Literature Survey", 2)
T(["Study / reference", "Key contribution and finding", "What it leaves open (relevance to E-Ledger)"], [
  ["Kaplan and Ramanna, HBR 2021 [1]", "E-liability: emissions pass from firm to firm with products, like inventory cost.", "The parent idea. No proof, no privacy, no check that figures add up."],
  ["Tolam Earth E-Ledger working paper, 2025 [2]", "Signed carbon records travel with goods, hash-linked to inputs; mass and carbon balances tally.", "Records are signed, not proven; checking needs the data. No CBAM declaration step."],
  ["WBCSD PACT v3 [14]", "Standard data model and API to exchange product carbon footprints.", "No link to a delivery or invoice; no check that a producer's footprints add up or are not given twice; verification optional."],
  ["Man, Jaffer, Ferris, Kleppmann, Madhavapeddy, 2025 [3]", "zk-SNARK proof that a cloud customer's emissions equal intensity x usage, with a signature chain.", "One supplier to one customer; no benchmarks; conservation across firms and double counting out of scope; no CBAM."],
  ["Udokwu and Craß, Electronics 2026 [4]", "Groth16/Circom proofs for claims in digital product passports.", "Only a material-composition circuit implemented; no multi-tier propagation, conservation, double counting or CBAM."],
  ["Kiesel and Heiss, arXiv 2025 [5]", "Chained zero-knowledge proofs of business process steps across firms (RISC Zero), with a carbon footprint use case.", "Proving 6.25 s to 464 s per proof; no conservation rule, no double-spend registry, no invoices."],
  ["Pratama, JIMA 2026 [23]", "Concept of ZKP plus smart contracts for CBAM audit.", "Conceptual only, no prototype or measurement."],
  ["Groth, EUROCRYPT 2016 [6]", "Pairing-based proof system with constant 3-element proofs and fast verification.", "Our proof system: 256-byte proofs, about 10 ms to check."],
  ["Grassi et al., USENIX Security 2021 [7]", "Poseidon hash, cheap inside arithmetic circuits.", "Used for lot fingerprints, Merkle trees and spent tags."],
  ["Ben-Sasson et al., IEEE S&P 2014 [9]", "Zerocash: commitments plus nullifiers stop double spending of hidden coins.", "Same pattern for carbon lots: a lot can be used once, without showing which."],
  ["BASF, WO2023117969A1 [19]", "Mass-balance attribution with a digital passport; outputs may not exceed inputs.", "A cap on allocation is not new; it is enforced by the producer's books, not by a public proof."],
  ["worldsteel chain-of-custody guideline v1.2, 2026 [16]", "Mass balance for steel; certificates pass once; bank verified by a third party.", "The bank is internal, so buyers cannot check the cap; no delivery mechanism."],
  ["Finkbeiner, Roche, Holzapfel, IJLCA 2025 [20]", "Mass-balance credits split a product into a balanced part and a residual; warns of double counting; asks claimants to report the residual.", "Recommends reporting the residual; E-Ledger enforces it in the year-close proof."],
  ["EU CBAM Regulation 2023/956 and verification rules [10], [24]", "Actual emissions need an accredited verifier (EN ISO/IEC 17029); site visit mandatory for 2026 data.", "Defines where E-Ledger stops: it feeds a verifier, it does not replace one."],
], "Literature survey", widths=[3.6, 6.2, 6.2], size=9)

H("1.3 Problem Statement and Definition", 2)
H("1.3.1 Statement of the problem", 3)
P("Given a chain of firms that each keep their production data private, carry the carbon intensity of every lot of steel from a verified "
  "plant figure, through any number of processing steps and sales, to an EU CBAM declaration, such that (a) no figure can be lowered on the way, "
  "(b) the same tonnes and the same carbon cannot be used twice, (c) any party can check every step, and (d) no firm reveals its emissions, "
  "tonnes or prices to its customers or competitors.")
H("1.3.2 Context and significance", 3)
P("CBAM is in force and the first annual declaration for 2026 imports is due on 30 September 2027; certificate sales open on 1 February 2027 [24]. "
  "Verified actual emissions need an accredited verifier and, for 2026 data, a physical site visit [24]. A verifier can visit a mill. It cannot "
  "easily follow a coil through three other firms. Today the figure for a processed product therefore comes from paper declarations that "
  "nobody downstream can check, or from the default.")
H("1.3.3 Research gaps", 3)
B([("Conservation across firms: ", "prior zero-knowledge carbon work proves one firm's claim; none proves that figures passed down a chain stay "
    "consistent with what entered it [3], [4], [5]."),
   ("Double counting: ", "nothing in PACT or the CBAM supplier template stops the same verified tonnes from being given to two buyers [14]."),
   ("Processors: ", "a processor's gate-to-gate figure ignores the bought steel, so it understates the product, and the EU default for the bought "
    "precursor overstates it."),
   ("Speed: ", "the closest multi-firm system takes 6.25 s to 464 s per proof [5], too slow for one proof per invoice.")])
H("1.3.4 Consequences if not addressed", 3)
B(["Exporters pay on defaults that are far above real emissions, which punishes cleaner Indian plants.",
   "Or processors declare only their own small figure, which understates the steel and exposes the importer to penalties (EUR 100 per tonne "
   "of unreported emissions [24]).",
   "Green or low-carbon claims are sold twice or moved onto EU-bound lots while the rest of a mill's output silently carries more, the "
   "resource shuffling that analysts expect under CBAM [17]."])
H("1.3.5 Proposed solution", 3)
P("Model every lot as a hidden record (intensity, tonnes, owner, product, random salt) and publish only its Poseidon hash. Every action on a lot "
  "is a Groth16 proof that consumes old lots and creates new ones under fixed arithmetic rules, and reveals a spent tag so the old lot can never "
  "be used again. The registry accepts an action only if the proof verifies against the current Merkle root and the spent tag is new. The export "
  "declaration is one more such action: it spends the lot and publishes the CN code, tonnes and declared intensity, which must be at least the "
  "intensity the lot carries.")

H("1.4 Objectives", 2)
H("1.4.1 Main objective", 3)
P("To design, build and test a zero-knowledge carbon ledger that carries proven product carbon from Indian steel plants to the EU CBAM "
  "declaration, and to measure its cost, speed, security and value on India's real plant data.")
H("1.4.2 Specific objectives", 3)
NUM(["Model a lot, a plant pool and a sale so that tonnes and carbon are conserved and no lot can be spent twice.",
     "Write six proof rules as arithmetic circuits: issue from a verified pool, process, sell, green claim, year close and export declaration.",
     "Build a registry that verifies proofs and keeps only hashes and spent tags, and firm wallets that prove locally.",
     "Attack the system with every cheat we could think of and report how each one is stopped.",
     "Measure proof time, check time, proof size and circuit size on a stated machine.",
     f"Compute the CBAM value of a proven figure at the {N['pools']} iron-making units and six coaters in India's CCTS gazette, 2026 to 2034.",
     "Compare the design with the closest published work and state clearly what it does not do."])
BR()

# =================================== chapter 2 ===================================
H("CHAPTER 2: SOLUTION DESIGN")
H("2.1 Technology Stack and Rationale", 2)
T(["Part", "Choice", "Why"], [
  ["Proof rules", "Circom 2.2.3, compiled to R1CS", "Mature circuit language with a standard library (comparators, Poseidon) and a peer-reviewed design [8]."],
  ["Proof system", "Groth16 on BN254 via snarkjs 0.8", "Smallest proofs (256 bytes) and fastest checks (about 10 ms) of the common systems; runs in Node and in the browser."],
  ["Hash", "Poseidon", "About 240 constraints per hash instead of tens of thousands for SHA-256 [7]."],
  ["Registry and wallets", "Node.js 22 (ES modules)", "Same language as snarkjs; the browser demo reuses the wallet code."],
  ["Analysis", "Python 3 (standard library only)", "Plant-level CBAM numbers reproducible with one command and no packages."],
  ["Data", "CCTS gazette G.S.R. 517(E); NISST certificate register; EU CBAM defaults and benchmarks", "Official, public sources; no generated emission numbers."],
], "Technology stack", widths=[3.2, 4.8, 8.0], size=9.5)

H("2.2 The Lot and What Each Firm Keeps Private", 2)
P("A lot is a quantity of one product owned by one firm. It is stored as five private values: intensity I (tonnes CO2e per tonne, kept in units "
  "of 0.0001), tonnes t (kept in kilograms), the owner's public key pk, a product code, and a random salt. Only the lot's fingerprint is public:")
eq("leaf = Poseidon(I, t, pk, product, salt)")
P("When a lot is used, its owner reveals a spent tag that only the owner can compute and that cannot be linked back to the leaf:")
eq("nullifier = Poseidon(leaf, sk)")
P("Leaves sit in a Merkle tree of depth 20 (about one million lots); verified plant pools sit in a second tree of depth 10. A Merkle tree lets "
  "a firm prove that its leaf is in the tree using about 20 hashes, without saying which leaf it is. Product codes map to EU CN codes: 1 hot-rolled "
  "coil (7208), 2 galvanised coil (7210), 3 TMT bar (7214), 4 semi-finished steel (7207).")

H("2.3 System Architecture", 2)
F("fig1_architecture.png", "E-Ledger architecture: one node per firm, a public registry, the GST e-invoice, and the EU side")
P("Each firm runs a node that holds its private lots and secret key and makes proofs. Nodes never send each other books: a seller passes the "
  "buyer the opening of the lot it sells (intensity, tonnes, salt) inside the e-invoice's attribute field, and the buyer checks that it hashes "
  "to a leaf the registry accepted. The registry is a plain web service. It holds the two Merkle roots, the set of spent tags and the "
  "verification keys, and it accepts an action only if the proof verifies and every spent tag is new. The GST e-invoice binds each sale to a tax "
  "record: the invoice hash is a public input of the sale proof, so changing the invoice after the fact breaks the proof. On the EU side, the "
  "importer receives the declared figure and the proof reference; an accredited verifier still signs the declaration.")

H("2.4 The Six Proof Rules", 2)
T(["Rule", "What the firm proves (all values private unless listed)", "Public signals", "Constraints"], [
  ["issue", "The lot's intensity is at least the pool's verified intensity (plant figure, or a certificate's figure for a certified pool), and the pool's remaining certified tonnes cover the lot; the pool is updated.", "new lot leaf, old pool spent tag, new pool leaf, roots", f"{N['cons']['issue']:,}"],
  ["process (step)", "Output intensity = own verified intensity + yield x weighted input intensity; output tonnes <= input tonnes / yield; inputs owned by the prover.", "input spent tags, output leaves, root", f"{N['cons']['step']:,}"],
  ["sell (transfer)", "The sold lot plus the remainder equal the original tonnes at the same intensity; the buyer's key and the invoice hash are bound in.", "spent tag, two new leaves, invoice hash, root", f"{N['cons']['transfer']:,}"],
  ["green claim", "The lot's intensity is below a star threshold of India's Green Steel Taxonomy.", "spent tag, threshold, root", f"{N['cons']['claim']:,}"],
  ["year close", "All of a plant's verified output went onto the ledger and the average of what it issued is not below its verified average.", "pool spent tag, plant id, year, root", f"{N['cons']['close']:,}"],
  ["export declare", "The declarant owns the lot, the product matches the CN code, the tonnes match, and the declared intensity is at least the lot's intensity.", "spent tag, root, CN code, tonnes, declared intensity, invoice hash", f"{N['cons']['declare']:,}"],
], "The six proof rules", widths=[2.4, 7.4, 4.4, 1.8], size=9)
P("The processing rule is the core of the carbon arithmetic. For a coater with its own verified intensity g, buying coil at intensity I_in "
  "with yield y (tonnes of input per tonne of output; we assume 1.05 for coil to coated coil):")
eq("I_out = g + y · I_in,     t_out ≤ t_in / y")
P("Rounding always goes up: a firm may declare a figure higher than its lot carries, never lower, so integer arithmetic inside the circuit "
  "can only overstate carbon.")

H("2.5 Flow of One Export Lot", 2)
NUM(["The mill's verified pool is registered from the gazette figure (and, where present, its green steel certificate).",
     "The mill issues a lot of hot-rolled coil at or above its verified intensity; the pool's remaining tonnes drop.",
     "The mill sells the lot to a coater on a GST e-invoice; the sale proof binds the invoice hash and the coater's key.",
     "The coater processes the coil into galvanised coil; the step proof adds its own intensity and the yield.",
     "The coater sells to an exporter, or exports itself.",
     "The exporter makes the declaration proof for CN 7210 with the declared intensity and tonnes, which spends the lot.",
     "The EU importer and its verifier read the declared figure and check the proof id against the registry.",
     "At year end the mill's close proof shows that all its verified output was issued and that what it sold green did not push the rest below its average."])
BR()

# =================================== chapter 3 ===================================
H("CHAPTER 3: IMPLEMENTATION DETAILS")
H("3.1 Repository Layout and Build", 2)
T(["Path", "Contents"], [
  ["circuits/", "issue, step, transfer, claim, close and declare circuits (Circom), shared templates"],
  ["lib/registry.mjs", "registry: Merkle trees, spent-tag set, proof verification, signal layouts"],
  ["lib/wallet.mjs", "firm wallet: holds lots and the secret key, builds circuit inputs, proves, updates lots"],
  ["lib/core.mjs", "shared crypto helpers and plain-language reasons for every rejected action"],
  ["lib/cbam.mjs", "CBAM cost model: defaults, mark-ups, benchmarks, free-allocation shares, price"],
  ["app/", "web demo: server plus a browser worker that proves in the browser"],
  ["scripts/", "tests (test.sh, test_declare.mjs), benchmarks, trusted-setup script"],
  ["analysis/cbam_plants.py", "plant-level CBAM numbers on the gazette units"],
  ["data/, results/", "gazette plants and certificates; measured outputs"],
], "Repository layout (public repository e_ledger)", widths=[4.0, 12.0], size=10)
P("Build: npm install; bash scripts/setup_circuits.sh (compiles circuits and makes proving keys from a powers-of-tau file); bash test.sh; "
  "node scripts/test_declare.mjs; python3 -I analysis/cbam_plants.py; bash run.sh starts the demo at http://localhost:8080.")

H("3.2 Circuits", 2)
P("All circuits share three templates: a lot hasher (Poseidon of the five values), a Merkle membership check, and range checks that keep "
  "every number inside a fixed bit width so that field arithmetic cannot wrap around. Comparisons use LessEqThan from circomlib on 64-bit values. "
  "The declaration circuit, added in this phase, checks five things: the prover's secret key matches the lot's owner key; the lot's leaf is in "
  "the tree; the spent tag is computed from that leaf and key; the product code equals the declared CN code; the tonnes equal the declared "
  "tonnes; and the lot's intensity is less than or equal to the declared intensity. Each failing check maps to a numbered line that the wallet "
  "translates into a plain sentence (for example, “Declared intensity is below the carbon the lot carries”).")
H("3.3 Registry and Wallets", 2)
P("The registry verifies a Groth16 proof against the circuit's verification key, then checks that the public Merkle root is one it has "
  "published, that each spent tag is new, and that output leaves are appended. A rejected action changes nothing. Wallets keep their lots in "
  "memory, ask the registry for the current root and Merkle path, build the circuit input, run the witness generator and the prover, and submit "
  "proof plus public signals. The same wallet code runs in a browser Web Worker for the demo, so a firm can prove on its own laptop.")
H("3.4 CBAM Cost Model", 2)
P("lib/cbam.mjs and analysis/cbam_plants.py compute the CBAM cost per tonne the same way:")
eq("cost = price × max(0, E − B × F(year))")
P(f"where E is the declared embedded emissions, B the EU benchmark for the product (BF-BOF route: 1.370 for 7208, 1.491 for 7210, 1.364 for "
  f"7213, 7214 and 7207), and F the share of free allocation still given to EU producers (0.975 in 2026, 0.515 in 2030, zero from 2034) [11]. "
  f"The price is €{N['price']} per tonne and the exchange rate {N['fx']} INR per euro (ECB, 7 December 2026). Default E is the Indian default "
  "times the mark-up; proven E is the carried intensity times the direct-emission share, an assumption (0.9) swept from 0.8 to 1.0 because the "
  "gazette figure includes indirect emissions that CBAM steel does not charge.")
H("3.5 Plant-level Analysis on the CCTS Gazette", 2)
P(f"The gazette lists {N['plants']} steel units with baseline output and gate-to-gate intensity. {N['pools']} make their own iron or could not "
  f"be classified; their total baseline output is {N['mill_output_mt']} Mt, with intensities from {N['gei_min']} to {N['gei_max']} (median "
  f"{N['gei_med']}). Six units are flat-steel coaters or cold-rollers whose own figure is {N['co_own_lo']} to {N['co_own_hi']} because they buy "
  "coil; their known coil suppliers come from company reports. The script prints every number used in Chapter 4.")
H("3.6 Testing Approach", 2)
B([("Honest flows: ", "every rule is run on correct inputs and must be accepted."),
   ("Attack tests: ", f"{N['attack_types']} kinds of cheat, each tried 5 or 8 times with fresh random lots, plus 4 declaration cheats. A test "
    "passes only if every try is stopped, and the reason is recorded (no proof can be made, proof does not verify, or registry check)."),
   ("Chain depth: ", "chains of 1 to 8 processing steps, checking that intensity only grows and timing grows linearly."),
   ("Data checks: ", "the gazette transcription was cross-checked against published totals: CEEW reports 12.40 Mt certified from about 90 producers as of 31 March 2026 [25]; our register has 11.14 Mt in 92 certificates.")])
H("3.7 Coding Practices", 2)
B(["One circuit per rule, with shared templates, so each rule can be reviewed alone.",
   "Every rejection carries a human-readable reason; no silent failures.",
   "All parameters (defaults, benchmarks, mark-ups, prices) live in one module with their source next to them.",
   "Scripts write results to results/*.json; the report and poster read those files, so no number is typed twice.",
   "The proving keys come from a local single-party setup and the README says so."])
BR()

# =================================== chapter 4 ===================================
H("CHAPTER 4: RESULTS AND DISCUSSION")
P(f"All timings were measured on a {N['machine']}. Each number below can be reproduced with the command in Appendix C.")
H("4.1 End-to-end Export of One GI Coil Lot", 2)
P(f"A mill (verified plant average 2.2701) issues 1,000 t of hot-rolled coil at 1.97 from its certified low-carbon pool, sells it to a coater on an e-invoice, "
  f"and the coater (own intensity 0.1739) makes {N['decl_lot_t']} t of galvanised coil carrying {N['decl_lot_I']} t CO2e per tonne. The table shows "
  "the declaration attempts.")
T(["Attempt", "Result", "Reason"], [
  ["Declare the GI lot at 1.50", "Stopped", "No proof can be made: declared intensity is below the carbon the lot carries"],
  ["Declare the GI lot as hot-rolled coil (CN 7208)", "Stopped", "No proof can be made: the lot is a different product than declared"],
  ["Declare half the tonnes as the whole lot", "Stopped", "No proof can be made: tonnes declared differ from the lot"],
  [f"Declare at {N['decl_I']} (honest, rounded up)", "Accepted", f"proof {N['prove']['declare']} ms, check {N['verify']['declare']} ms"],
  ["Declare the same lot again", "Stopped", "Registry: this spent tag has been seen before"],
], "Export declaration tests (scripts/test_declare.mjs)", widths=[5.2, 2.2, 8.6], size=9.5)
P(f"At 2026 parameters the honest declaration costs €{N['decl_proven']} per tonne in CBAM against €{N['decl_default']} on India's default: "
  f"€{N['decl_save_eur']:,} saved on this one lot (Rs {N['decl_save_lakh']} lakh).")

H("4.2 Attack Tests", 2)
rows = [[a["name"], f"{a['tries']}", f"{a['gotThrough']}", "; ".join(a["stoppedBy"].keys())] for a in ATTACKS]
rows += [["Declare below the carried intensity", "1", "0", "no proof can be made"],
         ["Declare under another product's CN code", "1", "0", "no proof can be made"],
         ["Declare a different tonnage", "1", "0", "no proof can be made"],
         ["Declare the same lot twice", "1", "0", "registry: spent tag seen before"]]
T(["Cheat", "Tries", "Got through", "Stopped by"], rows, "Attack tests: every cheat stopped", widths=[7.2, 1.3, 1.8, 5.7], size=8.5)
P(f"{N['attack_tries']} tries over {N['attack_types']} cheat types plus 4 declaration cheats; none got through. Most cheats fail before they "
  "reach the registry, because the cheating firm cannot make a proof at all. Double use is stopped by the spent-tag set, and tampering with the "
  "invoice or the buyer after proving breaks the proof. The registry log for the run: "
  f"{N['reg_lots']} lots, {N['reg_acc']} accepted actions, {N['reg_rej']} rejected.")

H("4.3 Proof Size, Speed and Scale", 2)
F("fig4_timing.png", "Median proving time per rule on the firm's machine, and median check time at the registry")
T(["Rule", "Constraints", "Proving key (MB)", "Prove, median (ms)", "Check, median (ms)"],
  [[r, f"{N['cons'][k]:,}", f"{N['pkey'].get(k, '-')}", f"{N['prove'][k]}", f"{N['verify'][k]}"]
   for r, k in [("issue", "issue"), ("process", "step"), ("sell", "transfer"), ("green claim", "claim"), ("year close", "close"), ("export declare", "declare")]],
  "Circuit size and timing", size=9.5)
P(f"Every proof is {N['proof_bytes']} bytes. A chain of {N['depth8_steps']} actions (issue, 8 processing steps) took {N['depth8_ms']/1000:.1f} s of "
  "proving in total, spread across the firms that own each step, so no single firm waits more than about 1.6 s. For scale: at about 11 ms per "
  "check, one CPU core checks about 7.8 million proofs a day. Compared with the closest multi-firm "
  "system (6.25 s to 464 s per proof [5]), E-Ledger's per-step proofs are about 4 to 290 times faster, because each proof covers one fixed arithmetic step instead of a general program.")

H("4.4 What a Proven Value is Worth at 239 Plants", 2)
F("fig2_cbam_mills.png", f"CBAM saving per tonne of hot-rolled coil, proven plant value against India's default, 2026, direct share {N['share']}")
T(["Direct share (assumption)", "Units where proof beats default", "Output-weighted saving 2026 (€/t)", "Same, 2030 (€/t)"], [
  ["0.8", f"{N['beats26_08']} of {N['pools']}", f"{N['ow26_08']}", "250.5"],
  ["0.9 (base)", f"{N['beats26']} of {N['pools']}", f"{N['ow26']}", f"{N['ow30']}"],
  ["1.0", f"{N['beats26_10']} of {N['pools']}", f"{N['ow26_10']}", "208.4"],
], "Value of a proven figure at the gazette's iron-making units", size=9.5)
P(f"On India's default a tonne of hot-rolled coil costs €{N['default26']} in CBAM in 2026 and €{N['default30']} in 2030, as free allocation is "
  f"withdrawn. At the base assumption, a proven plant figure is cheaper at {N['beats26']} of {N['pools']} units; the median saving is "
  f"€{N['med26']} per tonne and the output-weighted saving €{N['ow26']} per tonne (€{N['ow30']} in 2030). The seven units where the default is "
  "cheaper are the most carbon-intensive in the gazette; for them, the rational choice is the default, and the ledger does not force a proof. "
  f"If an accredited verification costs €{N['audit_eur']:,} a year (an assumption), it pays for itself after about {N['breakeven_t']} tonnes "
  "of exports at the average saving.")
P("These savings come from having a verified plant figure, not from E-Ledger itself. What E-Ledger adds is that the figure reaches the EU "
  "declaration through every firm in between, cannot be lowered on the way, and cannot be used twice. The next section is where that matters.")

H("4.5 Processors that Buy Their Steel", 2)
F("fig3_coaters.png", "Four ways a coater can declare galvanised coil (CN 7210), CBAM cost per tonne, 2026")
T(["Coater (gazette unit)", "Own GEI", "Supplier GEI", "Own books only", "Carried (E-Ledger)", "India default", "Saving vs default"],
  [[f"Coater {i+1}: {c['unit']}", c["own_gei"], c["supplier_gei"], c["eur_t"]["own_only"], c["eur_t"]["carried"], c["eur_t"]["whole_default"],
    c["carried_saves_vs_default_eur_t"]] for i, c in enumerate(CO26)],
  "Coaters on bought coil, 2026, € per tonne (supplier: lowest-intensity known supplier)", widths=[4.6, 1.5, 1.7, 1.9, 2.0, 1.9, 2.0], size=8.5)
P(f"The six coaters make {N['co_output_mt']} Mt a year. Declaring only their own figure would cost nothing in CBAM, which is wrong: it "
  f"understates by €{N['co_under_lo']} to €{N['co_under_hi']} per tonne and exposes the importer to penalties. The default costs €{N['decl_default']}. "
  f"Using the EU default for the bought coil plus the coater's own figure costs even more (€271 to €275). The carried figure, proven through "
  f"E-Ledger, is correct and saves €{N['co_save26_lo']} to €{N['co_save26_hi']} per tonne against the default in 2026 and "
  f"€{N['co_save30_lo']} to €{N['co_save30_hi']} in 2030. This is the case the ledger exists for: the coater cannot get this figure today "
  "without the mill opening its books.")

H("4.6 Comparison with Alternatives", 2)
T(["Capability", "Supplier template / PACT", "Signed records (Tolam E-Ledger)", "Chained zkVM proofs [5]", "E-Ledger (this work)"], [
  ["Figure reaches the declaration through processors", "manual", "yes", "yes", "yes"],
  ["Buyer can check without seeing supplier data", "no", "no (needs records)", "yes", "yes"],
  ["Same tonnes cannot be given twice", "no", "by tally", "no", "yes (spent tags)"],
  ["Figure cannot be lowered on the way", "no", "signature only", "per program", "yes (circuit rule)"],
  ["Mill's unsold remainder accounted for", "no", "partial", "no", "yes (year close)"],
  ["Proof time / size", "-", "-", "6.25 s to 464 s", "0.5 s to 1.6 s, 256 B"],
  ["Replaces the accredited verifier", "no", "no", "no", "no"],
], "Comparison with the closest alternatives", widths=[4.2, 2.8, 3.0, 2.8, 3.2], size=8.5)

H("4.7 Sustainability and Cost Analysis", 2)
P("Environmental: E-Ledger does not cut emissions directly. It changes who gets paid for cutting them: a mill's lower figure now travels to "
  "the EU buyer through every intermediary, so cleaner mills sell at a lower CBAM cost and dirtier mills cannot borrow their figure. The year-close "
  "rule stops a mill from sending its cleanest lots to Europe while the rest of its output quietly carries more, the resource shuffling that analysts "
  "expect under CBAM [17].")
P("Computing cost: a proof takes 0.5 to 1.6 s on a 4-core machine and the proving key for the largest rule is 16.4 MB, so an ordinary office "
  "laptop is enough at each firm. The registry needs one small server; checking a year of Indian steel invoices takes less than one core-day. "
  "Storage per action is 256 bytes of proof plus a few hashes.")
P("Money: the software is open source; the firm's cost is an integration with its ERP or e-invoice export. The benefit for one coater shipping "
  f"1,000 t a year of galvanised coil is about €{N['co_save26_lo']*1000/1e3:.0f},000 to €{N['co_save26_hi']*1000/1e3:.0f},000 a year in 2026, "
  "rising as free allocation falls. The accredited verifier's fee is still paid, at the mill.")
P("Adoption path: (1) one mill, one coater and one exporter run nodes on a real export order alongside their normal CBAM paperwork; (2) an "
  "industry body or the certification agency (NISST runs India's green steel certificates) operates the registry; (3) the carried figure goes in "
  "the existing free-text attribute field of the GST e-invoice, so no schema change is needed to start; (4) a multi-party trusted setup "
  "ceremony replaces our single-party demo keys before any real use.")

H("4.8 The Whole Chain as Separate Programs", 2)
SY = N["sys"]
P(f"The registry, each firm's node, the e-invoice bridge, the planner and the EU checker were then run as separate programs that talk over HTTP, "
  f"with the real plant list and certificates loaded. A system test of {SY['passed'] + SY['failed']} checks passed {SY['passed']} and failed "
  f"{SY['failed']} (results/system_test.json, 17 Dec 2026).")
T(["Step", "Measured", "What it shows"], [
  ["Planner (linear program, HiGHS [18])", f"solve {SY['solve_ms']} ms; quotes with claim proofs checked in {SY['quote_ms']/1000:.1f} s",
   f"buys {SY['buy'][0].split(' t ')[0]} t and {SY['buy'][1].split(' t ')[0]} t of proven coil over a cheaper unproven offer"],
  ["Order to coil in the coater's book", f"{SY['order_ms']/1000:.1f} s", "invoice, bridge, proof, registry and delivery in one pass"],
  ["E-invoice file dropped to buyer's book", f"{SY['drop_ms']/1000:.1f} s", "the bridge turns a GST e-invoice JSON into a sale proof"],
  ["Galvanising proof (1,050 t in, 1,000 t GI out)", f"{SY['process_ms']/1000:.1f} s", f"GI carries {SY['gi']} t CO2e/t"],
  ["Export declaration proof", f"{SY['declare_ms']} ms", f"declared at {SY['declared']} t/t"],
  ["EU checker", f"{SY['eu_ms']} ms", "green tick; red cross when the file is edited to 1.5; sees no mill, price or upstream volume"],
  ["Registry down", f"replay of {SY['replayed']} entries in {SY['replay_ms']} ms", "firms keep proving and queue; queue drains after restart"],
  ["Node killed just after acceptance", f"reconciled in {SY['reconcile_ms']} ms", "the entry is applied once; no lot lost or doubled"],
], "System test of the chain as separate programs", widths=[5.0, 4.6, 6.4], size=9)
P(f"On this order the declared figure costs €{SY['proven_eur']}/t in CBAM against €{SY['default_eur']}/t on India's default: "
  f"€{SY['save_eur']:,} (Rs {SY['save_lakh']} lakh) saved on {SY['t']:,} t. Four cheats run against the live nodes were refused: editing a "
  "firm's own book, declaring below the carried figure, declaring the same lot on a second shipping bill, and selling more than a lot holds. "
  "The registry log holds only hashes: no firm names, GSTINs, prices or tonnes.")

H("4.9 Limitations", 2)
B(["A proof shows that every figure traces back to a verified plant figure. It does not show that the plant figure is true, and it is not an "
   "EU-accredited verification; the CBAM site visit and verifier opinion are still required.",
   "EU default values and benchmarks were read from secondary sources because the official journal site was unreachable from our build "
   "environment. They must be checked against the implementing regulations before the paper is submitted.",
   "The direct-emission share (0.9) is an assumption, shown swept from 0.8 to 1.0.",
   "The gazette is a draft with baseline-year figures; plant figures for a given export year will differ.",
   "The proving keys come from a single-party setup. Anyone holding the setup secret could forge proofs; a real deployment needs a "
   "multi-party ceremony.",
   "The separate programs were tested on one machine; they have not yet run across firms on different networks.",
   "No industry stakeholder has yet tested the system; the need is supported by published sector evidence [17], [22], not by our own interviews."])
BR()

# =================================== chapter 5 ===================================
H("CHAPTER 5: CONCLUSION AND FUTURE SCOPE")
P("This chapter summarises what was built and found, where it applies, and what comes next.")
H("5.1 Summary of Contributions", 2)
B([("A working zero-knowledge carbon ledger with six rules, ", "including the new export declaration rule, all accepted on honest inputs."),
   ("Every cheat stopped: ", f"{N['attack_tries']} tries over {N['attack_types']} cheat types plus 4 declaration cheats, none got through."),
   ("Fast and small: ", "0.5 to 1.6 s per proof, about 10 ms per check, 256-byte proofs."),
   ("Measured value on real data: ", f"a proven figure beats India's default at {N['beats26']} of {N['pools']} plants (€{N['ow26']}/t output-weighted, 2026); "
    f"for coaters on bought coil, the carried figure saves €{N['co_save26_lo']} to €{N['co_save26_hi']}/t and fixes an understatement of "
    f"€{N['co_under_lo']} to €{N['co_under_hi']}/t."),
   ("Runs as a system: ", f"registry, firm nodes, e-invoice bridge, planner and EU checker as separate programs; {N['sys']['passed']} of "
    f"{N['sys']['passed'] + N['sys']['failed']} system checks pass, including registry and node crashes."),
   ("Honest scope: ", "the system feeds the accredited verifier; it does not replace it.")])
H("5.2 Real-world Applicability", 2)
P("The first users are Indian processors and exporters of flat steel to the EU, who today choose between understating and paying the default; "
  "the EU importers who must sign the declaration; and India's certification and CCTS bodies, who could run the registry. The same rules work for "
  "aluminium and cement, whose processors face the same gap, and for India's green steel stars, where the green claim rule already applies.")
H("5.3 Future Roadmap", 2)
NUM([("Nodes across real networks: ", "run the firm nodes on separate machines at three firms, reading their own ERP e-invoice exports."),
     ("Planner on the full CBAM path: ", "price the 2026 to 2034 free-allocation phase-out inside the planner, not only 2026."),
     ("Multi-party setup and audit: ", "a public ceremony for the proving keys and an external review of the circuits."),
     ("Pilot: ", "one real mill-coater-exporter chain on one shipment, run alongside the normal CBAM paperwork.")])

# =================================== references ===================================
BR(); H("REFERENCES")
for i, r in enumerate(PT.REFS, 1):
    p = doc.add_paragraph(); p.paragraph_format.space_after = Pt(3); p.paragraph_format.left_indent = Cm(0.8)
    p.paragraph_format.first_line_indent = Cm(-0.8); rr = p.add_run(f"[{i}] {r}"); rr.font.size = Pt(10.5)

# =================================== appendices ===================================
BR(); H("APPENDIX A: DRAFT PAPER")
P("The full draft is in the repository (docs/paper). Its text follows, in the order of an IEEE journal article.", italic=True)
for kind, text in PT.PAPER:
    if kind == "h": H(text, 2)
    elif kind == "h3": H(text, 3)
    else: P(text)
P("Plagiarism report: to be generated by the team through the RVCE library's checker on the final submitted version.", italic=True)

BR(); H("APPENDIX B: TARGET JOURNALS")
P("Ranked by fit and by the Sustain X paper criterion (Q1 journal submission scores 17 to 20). Every metric below names its source; anything we "
  "could not confirm at the journal's own site is marked.")
T(["Journal (publisher)", "Fit", "Metrics we could confirm", "Cost and speed"], PT.JOURNALS, "Target journals", widths=[3.6, 4.2, 4.4, 3.8], size=8.5)

BR(); H("APPENDIX C: EVIDENCE LEDGER")
P("Every headline claim, the script that produces it, and the data it rests on.")
T(["Claim", "Value", "Command", "Source data"], PT.LEDGER, "Evidence ledger", widths=[4.2, 3.6, 4.4, 3.8], size=8.5)

BR(); H("APPENDIX D: SUSTAIN X RUBRIC MAP")
T(["Criterion (marks)", "Our evidence", "Where"], PT.RUBRIC, "Where each rubric row is answered", widths=[3.4, 9.0, 3.6], size=9)

os.makedirs("docs", exist_ok=True)
out = "docs/E-Ledger_Final_Report.docx"; doc.save(out); print("wrote", out)
