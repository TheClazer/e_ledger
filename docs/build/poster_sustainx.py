"""Fill the Sustain X 2026 poster template (Word, two pages: front and reverse) with the E-Ledger content.
Every box, colour, font and position stays exactly as in the template; only text, table rows, the two
photos and the three QR codes change. Each text box exists twice in the file (Word's copy and its
fallback copy) and both are filled.
Usage: python docs/build/poster_sustainx.py <template.docx> docs/poster/E-Ledger_Poster.docx
Then:  powershell -ExecutionPolicy Bypass -File docs/build/word_pdf_readonly.ps1 docs/poster/E-Ledger_Poster.docx"""
import copy, io, os, sys, zipfile
from lxml import etree
from PIL import Image
import qrcode

SRC, OUT = sys.argv[1], sys.argv[2]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
REPO = "https://github.com/TheClazer/e_ledger/blob/main/"
B = True   # bold marker for segments

# ---------------------------------------------------------------- paragraph text -> new text
# value: str, or list of (text, bold) segments; ("keep1", ...) keeps the paragraph's first run (a section letter)
TEXT = {
 # front header (line counts and lengths follow the template; "\n" is a line break)
 "Dept. of Mechanical Engineering · EL Project · Team 156": "Depts. of CSE (CY), CSE, ISE · EL Project · Sustain X 2026",
 "Eco-Friendly Ink Production from Industrial Waste": "E-Ledger: Zero-Knowledge\nProven Product Carbon",
 "Kiln carbon ash study and fly ash ink formulation": "From Indian steel mills to the EU CBAM declaration",
 "Ayush K Kalagond (1RV23ME029)": {"scale": 0.74, "text": "Rayyan Shaikh (1RV24CY044)"},
 "Diya Sunilkumar Gunaki (1RV23ME046) Bhoomith Gowda (1RV23ME000)": {"scale": 0.74, "text": "Mohith S D Gowda (1RV24CS158)\nPrajwal M (1RV24CS192)"},
 "Kalp Raval (1RV23ME046)": {"scale": 0.74, "text": "Tentan M S (1RV24IS138)\nSanjana (1RV25IS410)"},
 "Vinutha Moses": "Dr. K. N. Subramanya",
 # 1 objectives: bullets are drawn per line, so line 1, line 2 and the next paragraph each start a bullet
 "To study kiln-based carbon production from biomass and alternative fuels, and the basis for treating kiln ash and fly ash alike as a pigment. "
 "To pre-process and acid-treat fly ash and formulate a water-based ink with biodegradable binders, a humectant, a preservative and minimal surfactant.":
   "To carry the carbon figure of every steel lot from a verified plant figure, through processors and sales, to the EU CBAM declaration.\n"
   "To make every figure checkable by anyone, while no firm reveals its emissions, tonnes or prices, and to stop any double use of a lot\n"
   "or figure.",
 "To evaluate the ink for appearance, viscosity, pH, 7-day stability and microbial growth, and to document its limitations.":
   "To measure speed, size and security, and what a proven figure is worth at India's 239 plants and 6 coaters.",
 # 2 methodology (text-box steps)
 "fly ash, biochar, bio-based inks": "ZK claims, PCF, CBAM",
 "ash waste vs harmful inks": "default vs verified",
 "appearance, viscosity, pH, stability": "cheats, crashes, CBAM value",
 # 3 tools: one bullet per line
 "Sieve (s45 µm) for pigment size control": [("Circom 2.2.3", B), (" proof rules, Poseidon hash", False)],
 "Drying at 105—120 °C (washed fly ash)": [("Groth16", B), (" on BN254 via snarkjs 0.8", False)],
 "Magnetic stirrer for dispersing and mixing the ink Digital pH meter for acid rinse and final ink Beakers and filter for washing and bottling":
   [("Node.js 22", B), (" registry, firm nodes, e-invoice bridge\n", False), ("React", B), (" screens with a guided walkthrough\n", False),
    ("HiGHS", B), (" coil planner and the CBAM model", False)],
 "Literature and simulation-tool survey for the Phase 1 kiln study (no simulation was run)":
   [("Data:", B), (" CCTS gazette (255 units), 92 green steel\ncertificates, EU CBAM defaults", False)],
 # 4 experimental work
 "Class F fly ash was sieved to s45 µm, washed, dried (105—120": "We attacked the system with every cheat we could think of:",
 "°C), acid-treated with 1% HCl / H₂SO₄ and rinsed to about pH 7.": "102 tries over 18 kinds, plus 4 at the export declaration.",
 "Ink recipe per 100 mL water:": "Cheats and what stopped them:",
 "Ink being mixed in the laboratory": "The coater's screen: plan and buy",
 "Final ink: pH 8.0": "EU: proven",
 # 5 results
 "Smooth, grey-to-brown ink with moderate viscosity, suitable for brush and dip-pen use.":
   [("232 of 239", B), (" Indian iron-making units: a proven figure beats the\nEU default (2026).", False)],
 "pH 8.0, within the usual writing-ink range.": [("EUR 140 to 181/t", B), (" saved by coaters on bought coil", False)],
 "No sedimentation over 7 days in sealed storage.": [("EUR 65/t instead of 245/t", B), (" CBAM on a 1,000 t GI shipment", False)],
 "No microbial growth or odour observed.": [("29 of 29", B), (" system checks pass, crashes included", False)],
 "Particles s45 µm, set by sieving.": [("256-byte proofs", B), (", checked in about 10 ms", False)],
 "Limits: one batch, qualitative observations only. Not tested: lightfastness, water resistance, adhesion, print quality, particle-size "
 "distribution, viscosity values, heavy-metal leaching, comparison with commercial inks. Triton X-100 and sodium polyacrylate are synthetic, "
 "so the ink is only mostly bio-based.":
   [("Limits:", B), (" a proof shows a figure traces to a verified plant figure, not\nthat the plant figure is true; the EU's accredited verifier is still\n"
    "needed. EU values are from secondary sources; the demo keys come\nfrom a single-party setup; the programs trust each other on one\nmachine.", False)],
 # 6 conclusion
 "Fly ash was turned into a smooth, pH-8, water-based ink with mostly biodegradable or food-grade additives, stable for 7 days. "
 "This shows feasibility at laboratory scale only.":
   "E-Ledger makes product carbon checkable across firms that do\nnot trust each other, for about a second and 256 bytes a step.\n"
   "A proven figure is worth over EUR 100 a tonne.",
 "Next: standard ink tests, heavy-metal leaching analysis, bio-based replacements for Triton X-100 and polyacrylate, and a life-cycle assessment.":
   [("Next:", B), (" nodes at three real firms reading their own e-invoices,\na public setup ceremony for the keys, and a pilot on one real\nshipment.", False)],
 # 7 references (each wraps like the template's)
 "ScienceDirect (2019). Cement and Concrete Research — Sustainable Processes.": "EU Regulation 2023/956 (CBAM); Impl. Regs. 2025/2620 and 2025/2621.",
 "ScienceDirect (2021). Engineering Topics — Clinker Production.": "MoEFCC, draft G.S.R. 517(E): CCTS intensity targets, 26 Jun 2026.",
 "ScienceDirect (2021). Cement and Concrete Research — Clinker Chemistry.": "J. Groth, “On the size of pairing-based SNARKs,” EUROCRYPT 2016.",
 "ResearchGate. A Review Paper of Various Industrial Material Handling Systems.": "L. Grassi et al., “Poseidon,” USENIX Security Symposium, 2021.",
 "Bioresource Technology. Biochar Production from Biomass in Rotary Kiln Systems.": "M. Bellés-Muñoz et al., “Circom,” IEEE TDSC, vol. 20, 2023.",
 "Journal of Hazardous Materials. Environmental Impact of Fly Ash Disposal and Leaching Risk Assessment.": "J. Man et al., “Emission Impossible: privacy-preserving carbon emissions claims,” arXiv, 2025.",
 "J. Coatings Technology and Research. Xanthan Gum and CMC as Biodegradable Rheological Modifiers in Water-Based Ink Systems.":
   "J. Kiesel and J. Heiss, “Confidentiality-preserving verifiable business processes via ZKPs,” arXiv, 2025.",
 "Advanced Materials (2020). Carbon Particle-Based Inks for Writing and Printing Applications.": "R. S. Kaplan and K. Ramanna, “Accounting for climate change,” HBR, 2021.",
 "Int. J. Sustainable Production Systems. Fly Ash Utilization in Value-Added Industrial Applications.": "WBCSD PACT Technical Specifications v3; Catena-X CX-0136 Use Case PCF.",
 # reverse header
 "RV COLLEGE OF ENGINEERING® · MECHANICAL ENGINEERING": "RV COLLEGE OF ENGINEERING® · CSE (CY), CSE AND ISE",
 "Eco-Friendly Ink Production from Industrial Waste · Team 156": "E-Ledger: Zero-Knowledge Proven Product Carbon · Sustain X",
 "Guide: Vinutha Moses": "Guide: Dr. K. N. Subramanya",
 "B.E. Mechanical Engineering, 2022 scheme": "B.E. CSE (CY), CSE and ISE, 2022 scheme",
 # A
 "ACourses from Semesters I–VII relevant to the project": ("keep1", "Courses from Semesters I–V relevant to the project"),
 "Total courses mapped: 12": {"subst": ("12", "5")},
 "Sem VII: no course used beyond the EL project itself. Titles and codes from the RVCE Mechanical 2022 scheme (Sem I—II codes depend on the":
   "Codes and titles from the RVCE CSE (Cyber Security) 2022 scheme for Sem V and the DAA Experiential Learning course for Sem IV; each",
 "student' s cycle).": "member to confirm their own scheme's codes.",
 # B
 "COs (ME367P Interdisciplinary Project):": "COs (Experiential Learning project):",
 # D
 "DHow the project evaluation aligns with Programme Outcomes (POs) SDG 9": ("keep1", "How the project evaluation aligns with Programme Outcomes (POs) SDG 9, 13"),
 "Target 9.4 sustainable industry: a power-plant waste becomes an ink pigment in a water-based process with no VOC solvents (PO7).":
   [("Target 9.4", B), (" cleaner industry: a cleaner plant's lower\nfigure reaches the EU buyer, so lower carbon\ncosts less CBAM (PO6).", False)],
 "Target 9.5 research and innovation: a new use of fly ash from literature study and lab trials (PO3, PO4, PO5).":
   [("SDG 13.2", B), (" climate policy: links India's CCTS and Green\nSteel Taxonomy to the EU CBAM declaration\n(PO2, PO4).", False)],
 "Mapping basis: COs are from the RVCE Mechanical 2022 scheme (ME367P). Links between WP, WK, CO, PO and SDG 9 are the team' s proposed mapping for this":
   [("Mapping basis:", B), (" COs from the RVCE Experiential Learning course. Links between WK, CO, PO and SDG are the team's proposed mapping for this", False)],
 "project. SDG 9 evidence is lab scale only; SDG 12 is a secondary fit.": "project. SDG evidence comes from modelled CBAM costs on official data.",
 # footers
 "RV College of Engineering · Department of Mechanical Engineering": "RV College of Engineering · Depts. of CSE (CY), CSE and ISE",
 "Team 156 · Eco-Friendly Ink Production from Industrial Waste · Front": "Sustain X 2026 · E-Ledger · Front",
 "Team 156 · Eco-Friendly Ink Production from Industrial Waste · Reverse": "Sustain X 2026 · E-Ledger · Reverse",
}

# ---------------------------------------------------------------- tables (matched by their first cell)
STEPS = {  # 2 Methodology, the four middle steps: (row, col) -> lines of that cell
    (0, 0): ["Lot model", "", "Poseidon leaf,"], (1, 0): ["Merkle tree"], (2, 0): [""],
    (0, 2): ["Proof rules", "6 circuits,"], (1, 2): ["Groth16"],
    (0, 4): ["Registry, nodes", "hashes only,"], (1, 4): ["one per firm"],
    (0, 6): ["GST bridge", "invoice JSON"], (1, 6): ["to a proof"],
}
CHEATS = [["Cheat", "Stopped by", "Where"],
          ["Understate a step", "no proof", "circuit"],
          ["Sell a lot twice", "spent tag", "registry"],
          ["Edit invoice later", "proof fails", "registry"],
          ["Fake a green star", "no proof", "circuit"],
          ["Declare too low", "no proof", "circuit"],
          ["Declare a lot twice", "spent tag", "registry"],
          ["Edit EU file to 1.5", "red cross", "EU check"]]
COURSES = [["Sem", "Code", "Course", "How it relates to the project", "CO"],
           ["IV", "CD343AI", "Design and Analysis of Algorithms", "Merkle trees, hashing, complexity of proof and check times", "CO1, CO4"],
           ["V", "CS354TA", "Theory of Computation", "Proof rules written as arithmetic constraint systems (R1CS)", "CO1"],
           ["V", "CD252IA", "Database Management Systems", "Registry state: lots, spent tags, roots; consistency of updates", "CO4"],
           ["V", "CY355TBA", "Network Programming and Security", "Registry and node services, threat model, attack tests", "CO1, CO4"],
           ["V", "HS251TA", "Principles of Management and Economics", "CBAM cost model, break-even and cost analysis", "CO2, CO3"]]
OBJ_CO = [["Obj. 1: proven carbon, mill to EU", "CO1", "Rules conserve tonnes, carbon"],
          ["Obj. 2: registry, nodes, checker", "CO4", "Circom, Groth16, Node.js"],
          ["Obj. 3: attack, measure, value", "CO2", "102 attacks; 255 plants"],
          ["All objectives: team execution", "CO3", "Five-member split; limits"]]
WKS = [["WK1, WK3, WK4"], ["WK4, WK5, WK6"], ["WK1, WK4, WK8"], ["WK7, WK8"], ["WK5, WK6"]]
PO = [("PO1 Engineering knowledge", "1", "Field arithmetic, hashing and carbon accounting in six circuits"),
      ("PO2 Problem analysis", "12", "Gap found: processors understate or pay the default"),
      ("PO3 Design of solutions", "1", "Lot model, six proof rules, registry, nodes"),
      ("PO4 Investigations", "2", "Value measured at 239 plants and 6 coaters"),
      ("PO5 Engineering Tool Usage", "4", "Circom, snarkjs, Node.js, Python, HiGHS"),
      ("PO6 The Engineer and the World", "3", "Lower CBAM cost for cleaner plants"),
      ("PO7 Ethics", "3", "No firm data exposed; limits and assumptions stated"),
      ("PO8 Individual & Collaborative Team Work", "3", "Five members, split by subsystem"),
      ("PO9 Communication", "3", "Report, paper, poster, slides, demo video"),
      ("PO10 Project management", "3", "Open repository; 29-check system test"),
      ("PO11 Lifelong learning", "2", "Self-taught ZK proofs and EU CBAM law")]

# ---------------------------------------------------------------- helpers
def ptext(p):
    return "".join(t.text or "" for t in p.iter(W + "t") if not any(a.tag == W + "txbxContent" for a in t.iterancestors() if a is not p and a in p.iter()))
def own_text(p):
    out = []
    for r in p.findall(W + "r"):
        if r.find(f".//{W}drawing") is not None or r.find(".//{http://schemas.openxmlformats.org/markup-compatibility/2006}AlternateContent") is not None:
            continue
        out += [t.text or "" for t in r.iter(W + "t")]
    return "".join(out)
def is_bold(r):
    b = r.find(f"{W}rPr/{W}b")
    return b is not None and b.get(W + "val") not in ("0", "false")
def rebuild(p, value):
    if isinstance(value, dict) and "subst" in value:
        old, new = value["subst"]
        for t in p.iter(W + "t"):
            if t.text and old in t.text: t.text = t.text.replace(old, new); return
        return
    scale = 1.0
    if isinstance(value, dict): scale, value = value.get("scale", 1.0), value["text"]
    keep_first = isinstance(value, tuple)
    if keep_first: value = value[1]
    segs = [(value, None)] if isinstance(value, str) else value
    runs = [r for r in p.findall(W + "r") if r.find(f".//{W}drawing") is None and r.find(f".//{W}pict") is None
            and r.find(".//{http://schemas.openxmlformats.org/markup-compatibility/2006}AlternateContent") is None
            and "".join(t.text or "" for t in r.iter(W + "t")).strip() != "➤"]   # arrows stay as they are
    if keep_first: runs = runs[1:]
    if not runs: return
    plain = [r for r in runs if "➤" not in "".join(t.text or "" for t in r.iter(W + "t"))] or runs
    norm = next((r for r in plain if not is_bold(r) and (r.findtext(W + "t") or "").strip()), plain[0])
    bold = next((r for r in plain if is_bold(r)), None)
    anchor = runs[0]
    made = []
    for text, b in segs:
        proto = norm if b is None else (bold if b and bold is not None else norm)
        rp = copy.deepcopy(proto.find(W + "rPr")) if proto.find(W + "rPr") is not None else etree.SubElement(etree.Element(W + "r"), W + "rPr")
        if b is not None:
            for e in rp.findall(W + "b") + rp.findall(W + "bCs"): rp.remove(e)
            if b: rp.insert(0, etree.Element(W + "b"))
        if scale != 1.0:   # the header's Body Text style is 15.5 pt when the run sets no size
            for tag in ("sz", "szCs"):
                e = rp.find(W + tag)
                if e is None: e = etree.SubElement(rp, W + tag); e.set(W + "val", "31")
                e.set(W + "val", str(max(2, round(int(e.get(W + "val")) * scale))))
        for k, part in enumerate(text.split("\n")):
            r = etree.Element(W + "r"); r.append(copy.deepcopy(rp))
            if k: etree.SubElement(r, W + "br")
            t = etree.SubElement(r, W + "t"); t.text = part; t.set("{http://www.w3.org/XML/1998/namespace}space", "preserve")
            made.append(r)
    for r in made: anchor.addprevious(r)
    if scale != 1.0:   # exact line spacing shrinks with the text, so the block keeps its height
        sp = p.find(f"{W}pPr/{W}spacing")
        if sp is not None and sp.get(W + "lineRule") == "exact":
            sp.set(W + "line", str(int(int(sp.get(W + "line")) * scale)))
    for r in runs: r.getparent().remove(r)

def fill_text(root, used):
    for p in list(root.iter(W + "p")):
        t = own_text(p)
        if t in TEXT:
            rebuild(p, TEXT[t]); used.add(t)

def set_cell(tc, lines):
    ps = tc.findall(W + "p")
    while len(ps) < len(lines): n = copy.deepcopy(ps[-1]); ps[-1].addnext(n); ps.append(n)
    for p, line in zip(ps, lines): rebuild(p, line) if own_text(p) or p.findall(W + "r") else p.append(etree.fromstring(
        f'<w:r xmlns:w="{W[1:-1]}"><w:t xml:space="preserve">{line}</w:t></w:r>'))
    for p in ps[len(lines):]: tc.remove(p)
ROW_PT = 21.3   # height of one single-line row in the template's tables
def set_rows(tbl, rows, header=True):
    trs = tbl.findall(W + "tr")
    if header and rows and rows[0] is not None:
        for tc, v in zip(trs[0].findall(W + "tc"), rows[0]): set_cell(tc, [v])
    body, old = rows[1:], trs[1:]
    for tr, row in zip(old, body):
        for tc, v in zip(tr.findall(W + "tc"), row): set_cell(tc, [v])
    for tr in old[len(body):len(old)]: tbl.remove(tr)
    for row in body[len(old):]:
        tr = copy.deepcopy(old[-1]); tbl.append(tr)
        for tc, v in zip(tr.findall(W + "tc"), row): set_cell(tc, [v])
    missing = len(old) - len(body)
    if missing > 0:   # keep everything below where the template has it
        sp = etree.fromstring(f'<w:p xmlns:w="{W[1:-1]}"><w:pPr><w:spacing w:before="0" w:after="0" w:line="{int(missing * ROW_PT * 20)}" '
                              f'w:lineRule="exact"/></w:pPr><w:r><w:t xml:space="preserve"> </w:t></w:r></w:p>')
        tbl.addnext(sp)
def first_cell(tbl):
    tc = tbl.find(f"{W}tr/{W}tc"); return "".join(t.text or "" for t in tc.iter(W + "t")) if tc is not None else ""

def fill_tables(root):
    done = []
    for tbl in root.iter(W + "tbl"):
        f = first_cell(tbl)
        if f.startswith("Phase 1: kiln"):
            trs = tbl.findall(W + "tr")
            for (r, c), lines in STEPS.items(): set_cell(trs[r].findall(W + "tc")[c], lines)
            done.append("steps")
        elif f == "Ingredient": set_rows(tbl, CHEATS); done.append("cheats")
        elif f == "Sem": set_rows(tbl, COURSES); done.append("courses")
        elif f.startswith("Project objective"): set_rows(tbl, [None] + OBJ_CO); done.append("objco")
        elif f == "WKs used": set_rows(tbl, [None] + WKS); done.append("wks")
        elif f == "Programme outcome":
            rows = [None] + [[name] + ["✔" if str(k) in cos else "" for k in range(1, 5)] + [ev] for name, cos, ev in PO]
            set_rows(tbl, rows); done.append("po")
    return done

# ---------------------------------------------------------------- images: photos -> screens, QR codes -> our files
def crop_to(path, w, h, box):
    im = Image.open(path).convert("RGB").crop(box)
    tw, th = im.size; ratio = w / h
    if tw / th > ratio: nw = int(th * ratio); im = im.crop(((tw - nw) // 2, 0, (tw - nw) // 2 + nw, th))
    else: nh = int(tw / ratio); im = im.crop((0, 0, tw, nh))
    b = io.BytesIO(); im.resize((w, h), Image.LANCZOS).save(b, "PNG"); return b.getvalue()
def qr_png(url, px):
    q = qrcode.QRCode(border=1, box_size=10); q.add_data(url); q.make(fit=True)
    b = io.BytesIO(); q.make_image(fill_color="black", back_color="white").convert("RGB").resize((px, px), Image.NEAREST).save(b, "PNG"); return b.getvalue()
MEDIA = os.path.join(ROOT, "deck", "media")
def new_media(name, size):
    w, h = size
    if (w, h) == (783, 564): return crop_to(os.path.join(MEDIA, "coater_plan.png"), w, h, (40, 230, 2060, 1700))
    if (w, h) == (502, 564): return crop_to(os.path.join(MEDIA, "eu.png"), w, h, (40, 150, 1420, 1600))
    qr = {"image11.png": "demo/E-Ledger_demo.mp4", "image12.png": "demo/E-Ledger_demo.mp4",
          "image13.png": "deck/E-Ledger_PhaseIII.pdf", "image14.png": "deck/E-Ledger_PhaseIII.pdf",
          "image15.png": "docs/E-Ledger_Final_Report.pdf", "image16.png": "docs/E-Ledger_Final_Report.pdf"}
    if name in qr: return qr_png(REPO + qr[name], w)
    return None

# ---------------------------------------------------------------- run
zin = zipfile.ZipFile(SRC)
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
used, tables = set(), []
with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        data = zin.read(item.filename)
        if item.filename in ("word/document.xml", "word/footer1.xml", "word/footer2.xml", "word/header1.xml", "word/header2.xml"):
            root = etree.fromstring(data)
            fill_text(root, used)
            if item.filename == "word/document.xml": tables = fill_tables(root)
            data = etree.tostring(root, xml_declaration=True, encoding="UTF-8", standalone=True)
        elif item.filename.startswith("word/media/"):
            name = item.filename.split("/")[-1]
            nd = new_media(name, Image.open(io.BytesIO(data)).size)
            if nd: data = nd
        elif item.filename == "docProps/core.xml":
            data = data.replace(b"Eco-Friendly Ink Production from Industrial Waste", b"E-Ledger")
        zout.writestr(item, data)
missing = [k for k in TEXT if k not in used]
print("tables:", tables)
print("not found:", missing)
