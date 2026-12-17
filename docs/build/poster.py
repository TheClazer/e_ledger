"""A1 poster, front and reverse, in the Sustain X 2026 EL poster layout. Run: python3 -I docs/build/poster.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from reportlab.lib.pagesizes import A1
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.platypus import Paragraph, Frame, Image, Table, TableStyle, Spacer, KeepTogether
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from nums import N

FD = "/usr/share/fonts/truetype/crosextra/"
FONTS = (("Car", "Carlito-Regular", "calibri"), ("CarB", "Carlito-Bold", "calibrib"), ("CarI", "Carlito-Italic", "calibrii"),
         ("CarBI", "Carlito-BoldItalic", "calibriz"))
for n, f, win in FONTS:   # Carlito where installed, else Calibri (the same metrics) on Windows
    path = FD + f + ".ttf"
    pdfmetrics.registerFont(TTFont(n, path if os.path.exists(path) else os.path.join(os.environ.get("WINDIR", "C:/Windows"), "Fonts", win + ".ttf")))
pdfmetrics.registerFontFamily("Car", normal="Car", bold="CarB", italic="CarI", boldItalic="CarBI")

INK = colors.HexColor("#1F2A2E"); MUTED = colors.HexColor("#66757A"); STEEL = colors.HexColor("#2F5D7C")
EMBER = colors.HexColor("#C8553D"); MOSS = colors.HexColor("#4E8A5B"); TINT = colors.HexColor("#EEF2F4"); LINE = colors.HexColor("#C9D3D8")
FIG = "docs/figures"
REPO = "https://github.com/TheClazer/e_ledger"
TITLE = "E-Ledger: Zero-Knowledge Proven Product Carbon from Indian Steel Mills to the EU CBAM Declaration"
TEAM = [("Rayyan Shaikh", "1RV24CY044"), ("Mohith S D Gowda", "1RV24CS158"), ("Prajwal M", "1RV24CS192"),
        ("Tentan M S", "1RV24IS138"), ("Sanjana", "1RV25IS410")]

S = lambda name, **k: ParagraphStyle(name, fontName=k.pop("font", "Car"), textColor=k.pop("textColor", k.pop("color", INK)), **k)
BODY = S("b", fontSize=22, leading=28, spaceAfter=8)
SMALL = S("s", fontSize=19, leading=23, spaceAfter=5)
TINY = S("t", fontSize=16, leading=19)
CAP = S("c", fontSize=17, leading=20, textColor=MUTED, font="CarI", spaceAfter=8)
BUL = S("bu", fontSize=22, leading=28, leftIndent=24, bulletIndent=4, spaceAfter=5)
CELL = S("ce", fontSize=18, leading=21)
CELLB = S("cb", fontSize=18, leading=21, font="CarB")

BASE = {st: (st.fontSize, st.leading, st.spaceAfter) for st in (BODY, SMALL, TINY, CAP, BUL, CELL, CELLB)}
K = [1.0]; HEADGAP = [6*mm]
def scale(k):
    """Grow every text style of a column by k (layout, widths and images stay as designed)."""
    K[0] = k
    for st, (fs, ld, sa) in BASE.items():
        st.fontSize, st.leading, st.spaceAfter = fs * k, ld * k, sa * k

def head(num, text):
    t = Table([[Paragraph(f'<font name="CarB" color="white">{num}</font>', S("n", fontSize=30, leading=34, alignment=1)),
                Paragraph(f'<font name="CarB">{text}</font>', S("h", fontSize=36, leading=42))]],
              colWidths=[17*mm, None])   # row grows when a title wraps to two lines
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (0, 0), STEEL), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                           ("LEFTPADDING", (1, 0), (1, 0), 14), ("TOPPADDING", (0, 0), (-1, -1), 8),
                           ("BOTTOMPADDING", (0, 0), (-1, -1), 10)]))
    return [Spacer(1, HEADGAP[0]), t, Spacer(1, 4*mm)]

def bullets(items, st=BUL):
    return [Paragraph(x, st, bulletText="•") for x in items]

def grid(rows, widths, head_row=True, st=CELL, sb=CELLB, zebra=True):
    data = [[Paragraph(str(c), sb if (head_row and i == 0) else st) for c in r] for i, r in enumerate(rows)]
    t = Table(data, colWidths=widths, repeatRows=1)
    ts = [("GRID", (0, 0), (-1, -1), 0.6, LINE), ("VALIGN", (0, 0), (-1, -1), "TOP"),
          ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 6)]
    if head_row: ts.append(("BACKGROUND", (0, 0), (-1, 0), TINT))
    t.setStyle(TableStyle(ts)); return t

def img(path, w):
    from reportlab.lib.utils import ImageReader
    iw, ih = ImageReader(path).getSize(); im = Image(path, width=w, height=w * ih / iw); im.hAlign = "CENTER"; return im

def qr(url, size):
    w = QrCodeWidget(url); b = w.getBounds(); d = Drawing(size, size, transform=[size / (b[2] - b[0]), 0, 0, size / (b[3] - b[1]), 0, 0])
    d.add(w); return d

def need(story, w, h):
    return sum(fl.wrap(w, h)[1] + fl.getSpaceBefore() + fl.getSpaceAfter() for fl in story)

def fill_column(c, x, y, w, h, build, name):
    """Fill the column top to bottom: grow (or, if needed, slightly shrink) the text to fit (0.9x to 1.4x), then share what is left
    between the section heads, so no column ends with an empty block."""
    lo, hi = 0.9, 1.4
    HEADGAP[0] = 6*mm
    for _ in range(14):
        mid = (lo + hi) / 2; scale(mid)
        if need(build(), w, h) <= h * 0.985: lo = mid
        else: hi = mid
    scale(lo)
    story = build(); heads = sum(1 for fl in story if isinstance(fl, Spacer) and fl.height == HEADGAP[0])
    spare = h * 0.985 - need(story, w, h)
    HEADGAP[0] = 6*mm + max(0, spare) / max(1, heads)
    story = build()
    print(name, "text x%.2f, section gap %.0f mm" % (lo, HEADGAP[0] / mm))
    fill(c, x, y, w, h, story, name)
    scale(1.0); HEADGAP[0] = 6*mm

def fill(c, x, y, w, h, story, name):
    f = Frame(x, y, w, h, leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0, showBoundary=0)
    tot = need(story, w, h)
    print(name, "needs %.0f mm of %.0f mm" % (tot / mm, h / mm))
    left = f.addFromList(story, c)
    if os.environ.get("MEASURE"): story.clear(); return
    assert not story, f"{name}: {len(story)} flowables did not fit"

def footer(c, side):
    c.setFillColor(MUTED); c.setFont("Car", 17)
    c.drawCentredString(W / 2, 12*mm, f"RV College of Engineering · Departments of CSE (Cyber Security), CSE and ISE · E-Ledger · {side}")

W, H = A1; M = 22*mm; G = 16*mm; CW = (W - 2*M - G) / 2
os.makedirs("docs/poster", exist_ok=True)
c = canvas.Canvas("docs/poster/E-Ledger_Poster_A1.pdf", pagesize=A1); c.setTitle("E-Ledger poster, Sustain X 2026")

# ================================================= FRONT
top = H
c.setFillColor(INK); c.rect(0, H - 150*mm, W, 150*mm, fill=1, stroke=0)
c.setFillColor(colors.HexColor("#C9D3D8")); c.setFont("CarB", 30)
c.drawCentredString(W/2, H - 22*mm, "RV COLLEGE OF ENGINEERING® · BENGALURU – 560 059")
c.setFont("Car", 25)
c.drawCentredString(W/2, H - 34*mm, "Depts. of CSE (Cyber Security), CSE and ISE · Experiential Learning, Final Phase · Sustain X 2026 · SDG 9 and SDG 13")
tp = Paragraph(f'<font name="CarB" color="white">{TITLE}</font>', S("T", fontSize=64, leading=72, alignment=1))
tw, th = tp.wrap(W - 2*M, 300*mm); tp.drawOn(c, M, H - 52*mm - th)
sub = Paragraph('<font color="#E8B9AE">Every firm proves its carbon figure. No firm shows its books. The same carbon cannot be used twice.</font>',
                S("st", fontSize=32, leading=38, alignment=1, font="CarI"))
sw, sh = sub.wrap(W - 2*M, 60*mm); sub.drawOn(c, M, H - 140*mm)

# team strip
y0 = H - 150*mm
c.setFillColor(TINT); c.rect(0, y0 - 34*mm, W, 34*mm, fill=1, stroke=0)
c.setFillColor(STEEL); c.setFont("CarB", 21); c.drawString(M, y0 - 11*mm, "STUDENTS"); c.drawString(W - M - 150*mm, y0 - 11*mm, "PROJECT GUIDE")
c.setFillColor(INK); c.setFont("Car", 23)
c.drawString(M, y0 - 21*mm, "   ·   ".join(f"{n} ({u})" for n, u in TEAM[:3]))
c.drawString(M, y0 - 30*mm, "   ·   ".join(f"{n} ({u})" for n, u in TEAM[3:]))
c.setFont("CarB", 24); c.drawString(W - M - 150*mm, y0 - 21*mm, "Dr. K. N. Subramanya")
c.setFont("Car", 21); c.drawString(W - M - 150*mm, y0 - 30*mm, "Principal, RV College of Engineering")

# stat tiles
ty = y0 - 34*mm - 8*mm; tH = 56*mm; tW = (W - 2*M - 3*10*mm) / 4
tiles = [(f"{N['beats26']} of {N['pools']}", "Indian iron-making plants where a proven figure beats the EU default (2026)"),
         (f"€{N['co_save26_lo']:.0f} to {N['co_save26_hi']:.0f}", "saved per tonne for coaters that buy coil, against the default (2026)"),
         (f"{N['attack_tries'] + 4} / 0", "cheat attempts made / cheats that got through"),
         (f"{N['proof_bytes']} B", f"per proof; {min(N['prove'].values())/1000:.1f} to {max(N['prove'].values())/1000:.1f} s to make, about 10 ms to check")]
for i, (big, small) in enumerate(tiles):
    x = M + i * (tW + 10*mm)
    c.setFillColor(colors.white); c.setStrokeColor(LINE); c.setLineWidth(1.2); c.roundRect(x, ty - tH, tW, tH, 4*mm, fill=1, stroke=1)
    c.setFillColor(EMBER if i == 1 else STEEL); c.setFont("CarB", 54); c.drawString(x + 8*mm, ty - 22*mm, big)
    p = Paragraph(small, S("ts", fontSize=20, leading=24, textColor=MUTED)); pw, ph = p.wrap(tW - 16*mm, 30*mm)
    p.drawOn(c, x + 8*mm, ty - 28*mm - ph)

colTop = ty - tH - 4*mm; colBot = 24*mm; colH = colTop - colBot

def front_left():
    L = []
    L += head(1, "Objectives")
    L += bullets([
        "Carry the carbon figure of every lot of steel from a verified plant figure, through any number of processors and sales, to the EU CBAM declaration.",
        "Make every figure checkable by anyone, while no firm reveals its emissions, tonnes or prices.",
        "Stop the same tonnes or the same carbon from being used twice, and stop any firm from lowering a figure on the way.",
        f"Measure speed, size and security, and what a proven figure is worth at India's {N['pools']} iron-making plants and 6 coaters."])
    L += head(2, "Methodology")
    steps = [["Verified plant figure\n(CCTS gazette or green steel certificate)", "→", "Mill issues a lot\n(proof: at or above verified value)", "→", "Sale on GST e-invoice\n(proof binds invoice and buyer)"],
             ["Coater processes\n(proof: own figure + yield × input)", "→", "Exporter declares to EU\n(proof: declared ≥ carried; lot spent)", "→", "Year close at the mill\n(proof: all output issued, average kept)"]]
    sd = [[Paragraph(x.replace("\n", "<br/>"), S("fl", fontSize=19, leading=23, alignment=1)) if x != "→" else
           Paragraph('<font name="CarB" color="#C8553D">→</font>', S("ar", fontSize=34, leading=36, alignment=1)) for x in r] for r in steps]
    bw = (CW - 2*12*mm) / 3
    ft = Table(sd, colWidths=[bw, 12*mm, bw, 12*mm, bw], rowHeights=[30*mm, 30*mm])
    ft.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("BACKGROUND", (0, 0), (0, -1), TINT), ("BACKGROUND", (2, 0), (2, -1), TINT),
                            ("BACKGROUND", (4, 0), (4, -1), TINT), ("LINEBELOW", (0, 0), (-1, 0), 6, colors.white)]))
    L += [ft, Spacer(1, 6*mm), img(os.path.join(FIG, "fig1_architecture.png"), CW * 0.86),
          Paragraph("Each firm runs its own node and proves on its own computer. The registry checks proofs and keeps only hashes and spent tags.", CAP)]
    L += head(3, "Tools used")
    L += [grid([["Part", "Tool"],
                ["Proof rules (6 circuits)", "Circom 2.2.3, Poseidon hash, Merkle trees"],
                ["Proof system", "Groth16 on BN254 via snarkjs 0.8"],
                ["Registry, firm wallets, web demo", "Node.js 22; proofs also made in the browser"],
                ["CBAM model and plant analysis", "Python 3 standard library"],
                ["Data", f"CCTS gazette ({N['plants']} steel units), {N['certs']} green steel certificates, EU defaults and benchmarks"]],
               [CW * 0.38, CW * 0.62])]
    L += head(4, "Experimental work")
    L += [Paragraph(f"We attacked the system with every cheat we could think of: {N['attack_tries']} tries over {N['attack_types']} kinds, "
                    "plus 4 cheats at the export declaration. A cheating firm usually cannot even make a proof.", BODY),
          grid([["Cheat", "Stopped by"],
                ["Lower the carbon figure at a processing step", "no proof can be made"],
                ["Sell the same lot twice", "registry: spent tag already seen"],
                ["Edit the invoice or buyer after proving", "proof fails to check"],
                ["Claim a green star the lot does not meet", "no proof can be made"],
                ["Declare below the carried figure, or as another product", "no proof can be made"],
                ["Sell green lots, then close the year with the rest too low", "year-close proof cannot be made"]],
               [CW * 0.62, CW * 0.38]),
    ]
    return L
fill_column(c, M, colBot, CW, colH, front_left, "front left")

def front_right():
    global qr_table, q          # the QR table is also used on the reverse
    R = []
    R += head(5, "Results and discussions")
    R += [img(os.path.join(FIG, "fig2_cbam_mills.png"), CW * 0.88),
          Paragraph(f"CBAM saving per tonne of hot-rolled coil, proven plant figure against India's default, 2026. Output-weighted saving "
                    f"€{N['ow26']}/t (€{N['ow30']}/t in 2030); the 7 plants on the left are better off using the default.", CAP),
          img(os.path.join(FIG, "fig3_coaters.png"), CW * 0.88),
          Paragraph("Four ways a coater can declare galvanised coil (CN 7210), €/t, 2026.", CAP)]
    R += bullets([
        f"<b>Coaters are the case the ledger exists for.</b> Declaring only their own small figure costs €0 but understates by "
        f"€{N['co_under_lo']} to {N['co_under_hi']}/t. The carried figure is correct and saves €{N['co_save26_lo']} to {N['co_save26_hi']}/t "
        f"against the default (€{N['co_save30_lo']} to {N['co_save30_hi']}/t in 2030).",
        f"<b>One real export run:</b> a {N['decl_lot_t']} t galvanised lot carrying {N['decl_lot_I']} t CO2e/t was declared at {N['decl_I']}: "
        f"€{N['decl_save_eur']:,} saved against the default on this lot alone.",
        f"<b>Runs as a system:</b> registry, firm nodes, e-invoice bridge, planner and EU checker as separate programs; "
        f"{N['sys']['passed']} of {N['sys']['passed'] + N['sys']['failed']} checks pass, crashes included. Invoice to buyer's book "
        f"{N['sys']['drop_ms']/1000:.1f} s; EU check {N['sys']['eu_ms']:.0f} ms.",
        "<b>Limits:</b> a proof shows a figure traces to a verified plant figure, not that the plant figure is true; the EU's accredited "
        "verifier is still needed. EU values taken from secondary sources; demo keys from a single-party setup."])
    R += head(6, "Conclusion and next steps")
    R += [Paragraph("E-Ledger makes product carbon checkable across firms that do not trust each other, for about a second and 256 bytes per sale. "
                    "On India's real plant data a proven figure is worth more than €100 per tonne for most exported steel, and it is the only "
                    "correct option for processors that buy coil.", BODY),
          Paragraph("<b>Next:</b> nodes at three real firms reading their own e-invoice exports, a public setup ceremony for the keys, "
                    "and a pilot on one real shipment.", BODY)]
    R += head(7, "References")
    refs = ["[1] Regulation (EU) 2023/956 (CBAM) and Implementing Regs. (EU) 2025/2620, 2025/2621.",
            "[2] MoEFCC, draft G.S.R. 517(E), CCTS emission intensity targets, 26 Jun 2026.",
            "[3] J. Groth, “On the size of pairing-based non-interactive arguments,” EUROCRYPT 2016.",
            "[4] L. Grassi et al., “Poseidon,” USENIX Security 2021.",
            "[5] J. Kiesel, J. Heiss, “Confidentiality-preserving verifiable business processes through ZKPs,” arXiv:2509.20300, 2025.",
            "[6] J. Man et al., “Emission Impossible,” arXiv:2506.16347, 2025.",
            "[7] R. S. Kaplan, K. Ramanna, “Accounting for climate change,” HBR, 2021.",
            "[8] M. Finkbeiner, L. Roche, P. Holzapfel, Int. J. LCA 30:803-810, 2025."]
    R += [Paragraph(x, TINY) for x in refs]
    q = 52*mm
    def qr_table():
        t = Table([[qr(REPO, q), qr(REPO + "/blob/main/docs/E-Ledger_Final_Report.pdf", q), qr(REPO + "/blob/main/docs/paper/E-Ledger_paper_draft.pdf", q)],
                [Paragraph("<b>Code, data and demo</b><br/>public repository", S("q1", fontSize=19, leading=23, alignment=1)),
                 Paragraph("<b>Project report</b><br/>full EL report", S("q2", fontSize=19, leading=23, alignment=1)),
                 Paragraph("<b>Research paper</b><br/>draft for submission", S("q3", fontSize=19, leading=23, alignment=1))]],
               colWidths=[CW / 3] * 3)
        t.setStyle(TableStyle([("ALIGN", (0, 0), (-1, 0), "CENTER"), ("VALIGN", (0, 0), (-1, -1), "TOP")]))
        return t
    return R
fill_column(c, M + CW + G, colBot, CW, colH, front_right, "front right")
footer(c, "Front"); c.showPage()

# ================================================= REVERSE
c.setFillColor(INK); c.rect(0, H - 70*mm, W, 70*mm, fill=1, stroke=0)
c.setFillColor(colors.HexColor("#C9D3D8")); c.setFont("CarB", 26)
c.drawCentredString(W/2, H - 18*mm, "RV COLLEGE OF ENGINEERING® · DEPARTMENTS OF CSE (CYBER SECURITY), CSE AND ISE")
c.setFillColor(colors.white); c.setFont("CarB", 62); c.drawCentredString(W/2, H - 42*mm, "Course, CO, PO and WK Mapping")
c.setFillColor(colors.HexColor("#E8B9AE")); c.setFont("Car", 26)
c.drawCentredString(W/2, H - 58*mm, "E-Ledger · Guide: Dr. K. N. Subramanya · B.E. CSE (Cyber Security), CSE and ISE, 2022 scheme")
colTop = H - 70*mm - 4*mm; colH = colTop - colBot

def reverse_left():
    L = []
    L += head("A", "Courses from Semesters I to V relevant to the project")
    courses = [["Sem", "Code", "Course", "How it relates to the project", "CO"],
               ["IV", "CD343AI", "Design and Analysis of Algorithms", "Merkle trees, hashing, complexity of proof and check times", "CO1, CO4"],
               ["V", "CS354TA", "Theory of Computation", "Proof rules written as arithmetic constraint systems (R1CS)", "CO1"],
               ["V", "CD252IA", "Database Management Systems", "Registry state: lots, spent tags, roots; consistency of updates", "CO4"],
               ["V", "CY355TBA", "Network Programming and Security", "Registry and node services, threat model, attack tests", "CO1, CO4"],
               ["V", "HS251TA", "Principles of Management and Economics", "CBAM cost model, break-even, adoption and cost analysis", "CO2, CO3"]]
    L += [grid(courses, [CW*0.08, CW*0.15, CW*0.27, CW*0.38, CW*0.12]),
          Paragraph("<b>Total courses mapped: 5.</b> Codes and titles from the RVCE CSE (Cyber Security) 2022 scheme for Sem V, and the DAA "
                    "Experiential Learning course for Sem IV. Team to confirm each member's codes, as CSE and ISE schemes differ.", SMALL)]
    L += head("B", "Project objectives mapped to course outcomes")
    cos = [["CO", "Course outcome (EL project)", "Project objective that meets it"],
           ["CO1", "Critical thinking and problem solving", "Design proof rules that conserve tonnes and carbon and stop double use"],
           ["CO2", "Research, literature review, data collection and analysis", "Prior-art review (14 works); analysis of 255 gazette units and 92 certificates"],
           ["CO3", "Teamwork, leadership, project management, communication and ethics", "Five-member build split; honest limits; no plant data exposed"],
           ["CO4", "Use of appropriate engineering tools with safety and standards", "Circom, Groth16, Node.js; EU CBAM rules, ISO 22095, PACT"]]
    L += [grid(cos, [CW*0.10, CW*0.40, CW*0.50]),
          Paragraph("CO wording follows the EL course outcome format used in the Sustain X poster template; team to confirm the course code.", SMALL)]
    L += head("C", "Applicable WKs")
    wk = [["WK", "Knowledge used", "CO"],
          ["WK1, WK3", "Discrete maths and engineering fundamentals: finite fields, hashing, emissions arithmetic", "CO1"],
          ["WK4", "Specialist knowledge: zero-knowledge proofs, Merkle trees, nullifiers", "CO1, CO2"],
          ["WK5, WK6", "Design and engineering practice: circuits, registry, wallets, tests", "CO4"],
          ["WK7", "Role in society: CBAM cost for Indian exporters, cleaner plants rewarded", "CO3"],
          ["WK8", "Research literature: ZK carbon claims, chain of custody, CBAM rules", "CO2"]]
    L += [grid(wk, [CW*0.18, CW*0.64, CW*0.18])]
    return L
fill_column(c, M, colBot, CW, colH, reverse_left, "reverse left")

def reverse_right():
    R = []
    R += head("D", "How the project evaluation aligns with Programme Outcomes")
    po = [["PO", "Outcome", "CO", "Evidence in this project"],
          ["PO1", "Engineering knowledge", "CO1", "Field arithmetic, hashing and carbon accounting combined in six circuits"],
          ["PO2", "Problem analysis", "CO1, CO2", "Gap found: processors either understate or pay the default"],
          ["PO3", "Design of solutions", "CO1", "Lot model, six proof rules, registry and per-firm nodes"],
          ["PO4", "Investigations", "CO2", f"Value measured at {N['pools']} plants and 6 coaters, 2026 to 2034"],
          ["PO5", "Engineering tool usage", "CO4", "Circom, snarkjs, Node.js, Python; benchmarks on a stated machine"],
          ["PO6", "The engineer and the world", "CO3", "Lower CBAM cost for cleaner Indian plants; SDG 9 and 13"],
          ["PO7", "Ethics", "CO3", "Plant names withheld where needed; limits and assumptions stated"],
          ["PO8", "Individual and team work", "CO3", "Five members: circuits, registry, analysis, report, demo"],
          ["PO9", "Communication", "CO3", "Report, paper draft, poster and live demo"],
          ["PO10", "Project management", "CO3", "Phase 2 to final phase plan; open repository with tests"],
          ["PO11", "Lifelong learning", "CO2", "Self-taught zero-knowledge proofs and EU CBAM law"]]
    R += [grid(po, [CW*0.09, CW*0.25, CW*0.14, CW*0.52])]
    R += [Spacer(1, 8*mm), grid([["SDG target", "How E-Ledger contributes"],
                                 ["9.4 Upgrade industries to be cleaner (indicator 9.4.1, CO2 per unit of value added)",
                                  "A cleaner plant's lower figure reaches the EU buyer through every firm, so lower carbon earns a lower CBAM cost."],
                                 ["13.2 Integrate climate measures into policy and planning",
                                  "Connects India's CCTS and Green Steel Taxonomy to the EU CBAM declaration, lot by lot."]],
                                [CW*0.42, CW*0.58])]
    R += [Spacer(1, 6*mm), Paragraph("<b>Mapping basis:</b> course codes from the RVCE CSE (Cyber Security) 2022 scheme; links between WK, CO, PO and "
                                     "SDG are the team's proposed mapping for this project. SDG evidence is from modelled CBAM costs on "
                                     "official data, not from a live deployment.", SMALL)]
    R += head("E", "Measured proof times")
    R += [img(os.path.join(FIG, "fig4_timing.png"), CW * 0.9),
          Paragraph(f"Median time to make each proof (firm) and to check it (registry). {N['machine']}.", CAP)]
    R += head("F", "Scan to view")
    R += [qr_table()]
    return R
fill_column(c, M + CW + G, colBot, CW, colH, reverse_right, "reverse right")
footer(c, "Reverse"); c.showPage(); c.save()
print("wrote docs/poster/E-Ledger_Poster_A1.pdf")
