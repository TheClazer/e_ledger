"""Standalone draft paper (IEEE article order) from paper_text.PAPER. Run: python3 -I docs/build/paper.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from docx import Document
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
import paper_text as PT
d = Document(); st = d.styles["Normal"]; st.font.name = "Times New Roman"; st.font.size = Pt(10)
st.element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
for s in d.sections: s.left_margin = s.right_margin = Cm(1.9); s.top_margin = s.bottom_margin = Cm(2.0)
items = PT.PAPER
t = d.add_paragraph(); t.alignment = WD_ALIGN_PARAGRAPH.CENTER; r = t.add_run(items[1][1]); r.bold = True; r.font.size = Pt(18)
a = d.add_paragraph(); a.alignment = WD_ALIGN_PARAGRAPH.CENTER; a.add_run(items[2][1]).font.size = Pt(11)
FIGS = {"IV. Design": ("fig1_architecture.png", "Fig. 1. E-Ledger architecture."),
        "VI. Evaluation": ("fig2_cbam_mills.png", "Fig. 2. CBAM saving per tonne, proven plant value vs India's default, 2026, 239 units.")}
for kind, text in items[3:]:
    if kind == "h":
        if text == "References": break
        h = d.add_paragraph(); r = h.add_run(text); r.bold = True; r.font.size = Pt(11); cur = text
    else:
        p = d.add_paragraph(text); p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY; p.paragraph_format.space_after = Pt(4)
        if cur in FIGS:
            f, c = FIGS.pop(cur); d.add_picture(os.path.join("docs/figures", f), width=Cm(15))
            d.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
            cp = d.add_paragraph(c); cp.alignment = WD_ALIGN_PARAGRAPH.CENTER; cp.runs[0].font.size = Pt(9)
h = d.add_paragraph(); r = h.add_run("References"); r.bold = True
for i, ref in enumerate(PT.REFS, 1):
    p = d.add_paragraph(f"[{i}] {ref}"); p.runs[0].font.size = Pt(8.5); p.paragraph_format.space_after = Pt(1)
os.makedirs("docs/paper", exist_ok=True); d.save("docs/paper/E-Ledger_paper_draft.docx"); print("wrote docs/paper/E-Ledger_paper_draft.docx")
