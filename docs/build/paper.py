"""Draft paper in the IEEE conference format (IEEE Word template, US letter): 24 pt title, author blocks,
bold 9 pt Abstract and Index Terms, two columns of 10 pt Times New Roman, small-caps Roman-numbered
section heads, "Fig. n." captions and 8 pt numbered references. Text comes from paper_text.PAPER.
Run from the repo root: python -I docs/build/paper.py
Then, with Word: powershell -ExecutionPolicy Bypass -File docs/build/word_pdf.ps1 docs/paper/E-Ledger_paper_draft.docx"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml
from docx.oxml.ns import qn, nsdecls
import paper_text as PT

FIG = "docs/figures"
AUTHORS = [("Rayyan Shaikh", "Dept. of CSE (Cyber Security)"), ("Mohith S D Gowda", "Dept. of CSE"),
           ("Prajwal M", "Dept. of CSE"), ("Tentan M S", "Dept. of ISE"), ("Sanjana", "Dept. of ISE"),
           ("K. N. Subramanya", "Principal")]
ORG = ("RV College of Engineering", "Bengaluru, India")
FIGS = {"IV. Design": ("fig1_architecture.png", "E-Ledger architecture: one node per firm, a public registry that keeps only "
                       "hashes and spent tags, the GST e-invoice and the EU-side checker."),
        "VI. Evaluation": ("fig2_cbam_mills.png", "CBAM saving per tonne, proven plant value against India's default, 2026, "
                           "239 iron-making units of the CCTS gazette.")}

d = Document()
st = d.styles["Normal"]
st.font.name = "Times New Roman"; st.font.size = Pt(10)
st.element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
st.paragraph_format.space_before = Pt(0); st.paragraph_format.space_after = Pt(0); st.paragraph_format.line_spacing = 1.0

# page: US letter, IEEE conference margins; first section single column (title and authors)
s = d.sections[0]
s.page_width, s.page_height = Inches(8.5), Inches(11)
s.top_margin, s.bottom_margin = Inches(0.75), Inches(1.0)
s.left_margin = s.right_margin = Inches(0.625)
s.header_distance = Inches(0.5); s.footer_distance = Inches(0.5)

def par(text="", size=10, bold=False, italic=False, align=WD_ALIGN_PARAGRAPH.JUSTIFY, indent=True,
        before=0, after=0, small_caps=False):
    p = d.add_paragraph(); p.alignment = align
    f = p.paragraph_format; f.space_before = Pt(before); f.space_after = Pt(after)
    if indent: f.first_line_indent = Inches(0.2)
    if text:
        r = p.add_run(text); r.font.size = Pt(size); r.bold = bold; r.italic = italic; r.font.small_caps = small_caps
    return p

items = PT.PAPER
title = items[1][1]
# --- title
par(title, size=24, align=WD_ALIGN_PARAGRAPH.CENTER, indent=False, after=12)
# --- author blocks: 3 per row, borderless
tb = d.add_table(rows=2, cols=3); tb.alignment = WD_TABLE_ALIGNMENT.CENTER
for i, (name, dept) in enumerate(AUTHORS):
    c = tb.rows[i // 3].cells[i % 3]; c.width = Inches(2.4)
    p = c.paragraphs[0]; p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(name); r.font.size = Pt(11)
    for line in (dept, *ORG):
        q = c.add_paragraph(); q.alignment = WD_ALIGN_PARAGRAPH.CENTER
        rr = q.add_run(line); rr.font.size = Pt(10); rr.italic = (line == dept)
    c.paragraphs[-1].paragraph_format.space_after = Pt(10)
par("", indent=False, after=6)

# --- body in two columns of 3.5 in with 0.25 in gap (continuous section break)
body = d.add_section(WD_SECTION.CONTINUOUS)
cols = body._sectPr.find(qn("w:cols"))
if cols is None:
    cols = parse_xml(f'<w:cols {nsdecls("w")}/>'); body._sectPr.append(cols)
cols.set(qn("w:num"), "2"); cols.set(qn("w:space"), "360")

def heading(text):
    """IEEE level-1 head: 'I. Introduction' -> centred small caps, Roman numeral kept."""
    p = par(indent=False, align=WD_ALIGN_PARAGRAPH.CENTER, before=8, after=4)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text); r.font.size = Pt(10); r.font.small_caps = True
def subheading(text):
    p = par(indent=False, align=WD_ALIGN_PARAGRAPH.LEFT, before=4, after=2)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text); r.font.size = Pt(10); r.italic = True
NF = [0]
def figure(name, caption):
    p = par(indent=False, align=WD_ALIGN_PARAGRAPH.CENTER, before=6)
    p.paragraph_format.keep_with_next = True
    p.add_run().add_picture(os.path.join(FIG, name), width=Inches(3.45))
    NF[0] += 1
    c = par(indent=False, align=WD_ALIGN_PARAGRAPH.LEFT, after=8)
    r = c.add_run(f"Fig. {NF[0]}.  "); r.font.size = Pt(8)
    r = c.add_run(caption); r.font.size = Pt(8)
def body_par(text):
    # a lead phrase ending in ':' at the start of a paragraph is set in italics, as IEEE run-in heads are
    m = re.match(r"^([A-Z][A-Za-z ]{2,40}):\s(.*)$", text, re.S)
    p = par(indent=True)
    if m:
        r = p.add_run(m.group(1) + ": "); r.italic = True
        p.add_run(m.group(2))
    else:
        p.add_run(text)

keywords = next(t for t in PT.ABSTRACT_REPORT if t.startswith("Keywords:"))[len("Keywords:"):].strip().rstrip(".")
cur = None
for kind, text in items[3:]:
    if kind == "h":
        cur = text
        if text == "References": break
        if text == "Abstract": continue
        heading(text)
    elif kind == "h3":
        subheading(text)
    elif cur == "Abstract":
        p = par(indent=False, before=0, after=6)
        r = p.add_run("Abstract—"); r.bold = True; r.italic = True; r.font.size = Pt(9)
        r = p.add_run(text); r.bold = True; r.font.size = Pt(9)
        q = par(indent=False, after=4)
        r = q.add_run("Index Terms—"); r.bold = True; r.italic = True; r.font.size = Pt(9)
        r = q.add_run(keywords[0].upper() + keywords[1:]); r.bold = True; r.font.size = Pt(9)
    else:
        body_par(text)
        if cur in FIGS: figure(*FIGS.pop(cur))

heading("References")
for i, ref in enumerate(PT.REFS, 1):
    p = par(indent=False, align=WD_ALIGN_PARAGRAPH.JUSTIFY)
    f = p.paragraph_format; f.left_indent = Inches(0.25); f.first_line_indent = Inches(-0.25)
    f.tab_stops.add_tab_stop(Inches(0.25))
    r = p.add_run(f"[{i}]\t{ref}"); r.font.size = Pt(8)

os.makedirs("docs/paper", exist_ok=True)
out = "docs/paper/E-Ledger_paper_draft.docx"; d.save(out); print("wrote", out)
