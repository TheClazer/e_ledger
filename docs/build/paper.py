"""Draft paper in the IEEE conference layout used for the team's earlier RVCE paper (SolarScope):
A4, 0.75 in top margin, 45/43 pt side margins, two 246 pt columns 15 pt apart; 20 pt Times title,
authors as "Name (USN)", guide and department lines in italics; 9 pt bold abstract with "Abstract—"
and "Index Terms—"; Calibri bold centred section heads ("I. INTRODUCTION"), Calibri bold italic
sub-heads ("A. ..."); 10 pt Times body, justified, no indent; "Fig. n." captions and 8 pt references.
Text comes from paper_text.PAPER.
Run from the repo root: python -I docs/build/paper.py
Then, with Word: powershell -ExecutionPolicy Bypass -File docs/build/word_pdf.ps1 docs/paper/E-Ledger_paper_draft.docx"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from docx import Document
from docx.shared import Pt, Mm
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.enum.section import WD_SECTION
from docx.oxml import parse_xml
from docx.oxml.ns import qn, nsdecls
import paper_text as PT

FIG = "docs/figures"
SERIF, HEAD = "Times New Roman", "Calibri"
STUDENTS = [("Rayyan Shaikh", "1RV24CY044"), ("Mohith S D Gowda", "1RV24CS158"), ("Prajwal M", "1RV24CS192"),
            ("Tentan M S", "1RV24IS138"), ("Sanjana", "1RV25IS410")]
GUIDE = "Guide: Dr. K. N. Subramanya, Principal"
DEPT = ("Departments of Computer Science and Engineering (Cyber Security), Computer Science and Engineering, "
        "and Information Science and Engineering, RV College of Engineering, Bengaluru")
FIGS = {"IV. Design": ("fig1_architecture.png", "E-Ledger architecture: one node per firm, a public registry that keeps only "
                       "hashes and spent tags, the GST e-invoice and the EU-side checker."),
        "VI. Evaluation": ("fig2_cbam_mills.png", "CBAM saving per tonne, proven plant value against India's default, 2026, "
                           "239 iron-making units of the CCTS gazette.")}
ROMAN = re.compile(r"^([IVXL]+)\.\s+(.*)$")

d = Document()
st = d.styles["Normal"]
st.font.name = SERIF; st.font.size = Pt(10)
st.element.rPr.rFonts.set(qn("w:eastAsia"), SERIF)
pf = st.paragraph_format
pf.space_before = Pt(0); pf.space_after = Pt(0); pf.line_spacing_rule = WD_LINE_SPACING.SINGLE

s0 = d.sections[0]
s0.page_width, s0.page_height = Mm(210), Mm(297)
s0.top_margin, s0.bottom_margin = Pt(54), Pt(72)
s0.left_margin, s0.right_margin = Pt(45), Pt(43)

def R(p, text, size=10, bold=False, italic=False, font=SERIF):
    r = p.add_run(text); f = r.font
    f.size = Pt(size); f.bold = bold; f.italic = italic; f.name = font
    r._r.get_or_add_rPr().get_or_add_rFonts().set(qn("w:eastAsia"), font)
    return r
def P(align=WD_ALIGN_PARAGRAPH.JUSTIFY, before=0, after=0, keep=False):
    p = d.add_paragraph(); p.alignment = align
    f = p.paragraph_format; f.space_before = Pt(before); f.space_after = Pt(after)
    if keep: f.keep_with_next = True
    return p

# ---------- title block (one column) ----------
items = PT.PAPER
p = P(WD_ALIGN_PARAGRAPH.CENTER, after=8); R(p, items[1][1], 20)
p.paragraph_format.line_spacing_rule = WD_LINE_SPACING.EXACTLY; p.paragraph_format.line_spacing = Pt(24)
p = P(WD_ALIGN_PARAGRAPH.CENTER); R(p, "   ".join(f"{n} ({u})" for n, u in STUDENTS[:3]))
p = P(WD_ALIGN_PARAGRAPH.CENTER); R(p, "   ".join(f"{n} ({u})" for n, u in STUDENTS[3:]))
p = P(WD_ALIGN_PARAGRAPH.CENTER); R(p, GUIDE, italic=True)
p = P(WD_ALIGN_PARAGRAPH.CENTER, after=8); R(p, DEPT, 9, italic=True)

# ---------- two columns, 15 pt apart ----------
sec = d.add_section(WD_SECTION.CONTINUOUS)
cols = sec._sectPr.find(qn("w:cols"))
if cols is None: cols = parse_xml(f'<w:cols {nsdecls("w")}/>'); sec._sectPr.append(cols)
cols.set(qn("w:num"), "2"); cols.set(qn("w:space"), "300")

def h1(text):
    m = ROMAN.match(text); label = f"{m.group(1)}. {m.group(2).upper()}" if m else text.upper()
    p = P(WD_ALIGN_PARAGRAPH.CENTER, before=8, after=4, keep=True); R(p, label, 10, bold=True, font=HEAD)
def h2(text):
    p = P(WD_ALIGN_PARAGRAPH.LEFT, before=4, after=3, keep=True); R(p, text, 10, bold=True, italic=True, font=HEAD)
def body(text):
    p = P(after=4)
    m = re.match(r"^([A-Z][A-Za-z ]{2,40}):\s(.*)$", text, re.S)   # run-in lead, bold as in the template
    if m: R(p, m.group(1) + ". ", bold=True); R(p, m.group(2))
    else: R(p, text)
NF = [0]
def figure(name, caption):
    p = P(WD_ALIGN_PARAGRAPH.CENTER, before=6, keep=True)
    p.add_run().add_picture(os.path.join(FIG, name), width=Pt(240))
    NF[0] += 1
    c = P(WD_ALIGN_PARAGRAPH.CENTER, before=4, after=8); R(c, f"Fig. {NF[0]}. {caption}", 8)

abstract = next(t for i, (k, t) in enumerate(items) if k == "p" and items[i - 1] == ("h", "Abstract"))
keywords = next(t for t in PT.ABSTRACT_REPORT if t.startswith("Keywords:"))[len("Keywords:"):].strip()
p = P(after=3); R(p, "Abstract—", 9, bold=True, italic=True); R(p, abstract, 9, bold=True)
p = P(after=6); R(p, "Index Terms—", 9, bold=True, italic=True); R(p, keywords, 9, italic=True)

cur = None
for kind, text in items[3:]:
    if kind == "h":
        cur = text
        if text in ("References", "Abstract"): continue
        h1(text)
    elif kind == "h3":
        h2(text)
    elif cur in ("Abstract", "References"):
        continue
    else:
        body(text)
        if cur in FIGS: figure(*FIGS.pop(cur))

h1("References")
for i, ref in enumerate(PT.REFS, 1):
    p = P(WD_ALIGN_PARAGRAPH.LEFT); R(p, f"[{i}] {ref}", 8)

os.makedirs("docs/paper", exist_ok=True)
out = "docs/paper/E-Ledger_paper_draft.docx"; d.save(out); print("wrote", out)
