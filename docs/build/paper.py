"""Draft paper in the IEEE Access journal layout (as in the IEEE Access LaTeX/Word template):
8 x 10.875 in page, 0.5 in margins, two 3.36 in columns 20 pt apart; IEEE Access mark and running
title in the header with a rule, VOLUME line and page number in the footer (mirrored on even pages);
22 pt blue sans title, upper-case sans author line with numbered affiliations, indented ABSTRACT and
INDEX TERMS block, blue upper-case sans section heads, grey italic sub-heads, 10 pt Times body with
a drop cap, "FIGURE n:" captions and 8 pt numbered references. Text comes from paper_text.PAPER.
Run from the repo root: python -I docs/build/paper.py
Then, with Word: powershell -ExecutionPolicy Bypass -File docs/build/word_pdf.ps1 docs/paper/E-Ledger_paper_draft.docx"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING, WD_TAB_ALIGNMENT
from docx.enum.section import WD_SECTION
from docx.oxml import parse_xml
from docx.oxml.ns import qn, nsdecls
import paper_text as PT

FIG = "docs/figures"
BLUE = RGBColor(0x00, 0x73, 0xAE)        # IEEE Access heading blue
GREY = RGBColor(0x58, 0x59, 0x5B)        # sub-heading grey
SANS, SERIF = "Arial", "Times New Roman"
TEXT_W = Pt(502)                         # text width 503 pt; right tab just inside it
RUNNING = "E-Ledger: Zero-Knowledge Proven Product Carbon to the EU CBAM Declaration"
AUTHORS = [("Rayyan Shaikh", "Department of Computer Science and Engineering (Cyber Security)"),
           ("Mohith S D Gowda", "Department of Computer Science and Engineering"),
           ("Prajwal M", "Department of Computer Science and Engineering"),
           ("Tentan M S", "Department of Information Science and Engineering"),
           ("Sanjana", "Department of Information Science and Engineering"),
           ("K. N. Subramanya", "Principal")]
ORG = "R V College of Engineering, Bengaluru, Karnataka 560059, India"
FIGS = {"IV. Design": ("fig1_architecture.png", "E-Ledger architecture: one node per firm, a public registry that keeps only "
                       "hashes and spent tags, the GST e-invoice and the EU-side checker."),
        "VI. Evaluation": ("fig2_cbam_mills.png", "CBAM saving per tonne, proven plant value against India's default, 2026, "
                           "239 iron-making units of the CCTS gazette.")}

d = Document()
st = d.styles["Normal"]
st.font.name = SERIF; st.font.size = Pt(10)
st.element.rPr.rFonts.set(qn("w:eastAsia"), SERIF)
pf = st.paragraph_format
pf.space_before = Pt(0); pf.space_after = Pt(0)
pf.line_spacing_rule = WD_LINE_SPACING.EXACTLY; pf.line_spacing = Pt(12)

s0 = d.sections[0]
s0.page_width, s0.page_height = Inches(8.0), Inches(10.875)
s0.left_margin, s0.right_margin = Pt(36), Pt(37)
s0.top_margin, s0.bottom_margin = Pt(60), Pt(50)
s0.header_distance, s0.footer_distance = Pt(13), Pt(30)
s0.different_first_page_header_footer = True
d.settings.odd_and_even_pages_header_footer = True

def R(p, text, size=10, bold=False, italic=False, font=SERIF, color=None, caps=False, sup=False):
    r = p.add_run(text); f = r.font
    f.size = Pt(size); f.bold = bold; f.italic = italic; f.name = font; f.all_caps = caps; f.superscript = sup
    r._r.get_or_add_rPr().get_or_add_rFonts().set(qn("w:eastAsia"), font)
    if color is not None: f.color.rgb = color
    return r
def P(align=WD_ALIGN_PARAGRAPH.JUSTIFY, before=0, after=0, indent=None, left=None, line=None, keep=False, container=None):
    p = (container or d).add_paragraph(); p.alignment = align
    f = p.paragraph_format; f.space_before = Pt(before); f.space_after = Pt(after)
    if indent is not None: f.first_line_indent = Pt(indent)
    if left is not None: f.left_indent = Pt(left)
    if line is not None: f.line_spacing_rule = WD_LINE_SPACING.EXACTLY; f.line_spacing = Pt(line)
    if keep: f.keep_with_next = True
    return p
def rule_below(p):
    p._p.get_or_add_pPr().append(parse_xml(f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="4" w:space="3" w:color="000000"/></w:pBdr>'))
def field(p, instr, size, font=SANS):
    for x in (f'<w:r {nsdecls("w")}><w:fldChar w:fldCharType="begin"/></w:r>',
              f'<w:r {nsdecls("w")}><w:rPr><w:rFonts w:ascii="{font}" w:hAnsi="{font}"/><w:sz w:val="{int(size*2)}"/></w:rPr><w:instrText xml:space="preserve"> {instr} </w:instrText></w:r>',
              f'<w:r {nsdecls("w")}><w:fldChar w:fldCharType="separate"/></w:r>',
              f'<w:r {nsdecls("w")}><w:rPr><w:rFonts w:ascii="{font}" w:hAnsi="{font}"/><w:sz w:val="{int(size*2)}"/></w:rPr><w:t>1</w:t></w:r>',
              f'<w:r {nsdecls("w")}><w:fldChar w:fldCharType="end"/></w:r>'):
        p._p.append(parse_xml(x))
def logo(p):
    R(p, "IEEE", 15, bold=True, font=SANS, color=BLUE); R(p, " Access", 15, italic=True, font=SANS, color=BLUE)

# ---------- headers and footers ----------
def edge_tab(p):
    """Header/Footer styles carry centre and right tabs at 3.25 and 6.5 in; clear them and right-align at the text edge."""
    p._p.get_or_add_pPr().append(parse_xml(f'<w:tabs {nsdecls("w")}><w:tab w:val="clear" w:pos="4680"/><w:tab w:val="clear" w:pos="9360"/>'
                                           f'<w:tab w:val="right" w:pos="{int(TEXT_W.pt * 20)}"/></w:tabs>'))
def head(part, kind):
    p = part.paragraphs[0]; p.paragraph_format.line_spacing_rule = WD_LINE_SPACING.SINGLE
    edge_tab(p)
    if kind == "first":
        p.alignment = WD_ALIGN_PARAGRAPH.RIGHT; logo(p)
    elif kind == "odd":
        R(p, RUNNING, 7, font=SANS); R(p, "\t", 7, font=SANS); logo(p)
    else:
        logo(p); R(p, "\t", 7, font=SANS); R(p, RUNNING, 7, font=SANS)
    rule_below(p)
def foot(part, kind):
    p = part.paragraphs[0]; p.paragraph_format.line_spacing_rule = WD_LINE_SPACING.SINGLE
    edge_tab(p)
    if kind == "even":
        field(p, "PAGE", 7); R(p, "\t", 7, font=SANS); R(p, "VOLUME 4, 2016", 6, font=SANS)
    else:
        R(p, "VOLUME 4, 2016", 6, font=SANS); R(p, "\t", 7, font=SANS); field(p, "PAGE", 7)
head(s0.first_page_header, "first"); head(s0.header, "odd"); head(s0.even_page_header, "even")
foot(s0.first_page_footer, "odd"); foot(s0.footer, "odd"); foot(s0.even_page_footer, "even")

# ---------- front matter (one column) ----------
items = PT.PAPER
title = items[1][1]
p = P(WD_ALIGN_PARAGRAPH.LEFT)
R(p, "Date of publication xxxx 00, 0000, date of current version xxxx 00, 0000.", 7, font=SANS)
p = P(before=4); R(p, "Digital Object Identifier 10.1109/ACCESS.2026.DOI", 6, italic=True)
p = P(WD_ALIGN_PARAGRAPH.LEFT, before=22, after=14, line=25.5); R(p, title, 22, bold=True, font=SANS, color=BLUE)
p = P(WD_ALIGN_PARAGRAPH.LEFT, line=11.5)
for i, (name, _) in enumerate(AUTHORS, 1):
    R(p, name.upper(), 9.9, bold=True, font=SANS); R(p, str(i), 9.9, bold=True, font=SANS, sup=True)
    if i < len(AUTHORS): R(p, ", ", 9.9, bold=True, font=SANS)
for i, (_, dept) in enumerate(AUTHORS, 1):
    p = P(WD_ALIGN_PARAGRAPH.LEFT, line=8)
    R(p, str(i), 7.7, sup=True); R(p, f"{dept}, {ORG}" if dept != "Principal" else f"Principal, {ORG}", 7.7)
p = P(WD_ALIGN_PARAGRAPH.LEFT, before=14, line=10)
R(p, "This work was carried out at R V College of Engineering, Bengaluru, India, as part of the Experiential Learning "
     "programme of the Departments of Computer Science and Engineering and Information Science and Engineering.", 7.7)

def block(label, text, before):
    # the template marks each block with a small grey dotted mark in the margin
    p = P(WD_ALIGN_PARAGRAPH.JUSTIFY, before=before, left=9, line=12)
    p.paragraph_format.first_line_indent = Pt(-9); p.paragraph_format.tab_stops.add_tab_stop(Pt(9))
    R(p, "\u205D\t", 10, bold=True, font=SANS, color=RGBColor(0xA7, 0xA9, 0xAC))
    R(p, label + " ", 10, bold=True, font=SANS, color=BLUE); R(p, text, 10)
abstract = next(t for k, t in items if k == "p" and items[items.index((k, t)) - 1] == ("h", "Abstract"))
keywords = next(t for t in PT.ABSTRACT_REPORT if t.startswith("Keywords:"))[len("Keywords:"):].strip().rstrip(".")
block("ABSTRACT", abstract, 26)
block("INDEX TERMS", ", ".join(w[0].upper() + w[1:] for w in keywords.split(", ")), 14)
P(after=14)

# ---------- body: two columns ----------
sec = d.add_section(WD_SECTION.CONTINUOUS)
cols = sec._sectPr.find(qn("w:cols"))
if cols is None: cols = parse_xml(f'<w:cols {nsdecls("w")}/>'); sec._sectPr.append(cols)
cols.set(qn("w:num"), "2"); cols.set(qn("w:space"), "400")

def h1(text):
    p = P(WD_ALIGN_PARAGRAPH.LEFT, before=14, after=3, line=11, keep=True)
    R(p, text.upper(), 9, bold=True, font=SANS, color=BLUE)
def h2(text):
    p = P(WD_ALIGN_PARAGRAPH.LEFT, before=4, after=2, line=11, keep=True)
    R(p, text.upper(), 9, bold=True, italic=True, font=SANS, color=GREY)
first_in_section = [True]
def body(text, drop=False):
    if drop:
        word, rest = re.match(r"(\S+)(.*)", text, re.S).groups()
        dc = P(WD_ALIGN_PARAGRAPH.LEFT, line=24)
        dc._p.get_or_add_pPr().insert(0, parse_xml(f'<w:framePr {nsdecls("w")} w:dropCap="drop" w:lines="2" w:wrap="around" w:vAnchor="text" w:hAnchor="text"/>'))
        R(dc, word[0], 29)
        p = P(); R(p, word[1:].upper()); text = rest
    else:
        p = P(indent=0 if first_in_section[0] else 10)
    first_in_section[0] = False
    m = re.match(r"^([A-Z][A-Za-z ]{2,40}):\s(.*)$", text, re.S)
    if m: R(p, m.group(1) + ": ", italic=True); R(p, m.group(2))
    else: R(p, text)
NF = [0]
def figure(name, caption):
    p = P(WD_ALIGN_PARAGRAPH.CENTER, before=8, keep=True); p.paragraph_format.line_spacing_rule = WD_LINE_SPACING.SINGLE
    p.add_run().add_picture(os.path.join(FIG, name), width=Pt(242))
    NF[0] += 1
    c = P(WD_ALIGN_PARAGRAPH.JUSTIFY, before=4, after=10); R(c, f"FIGURE {NF[0]}: {caption}", 10)

cur, intro_done = None, False
for kind, text in items[3:]:
    if kind == "h":
        cur = text
        if text in ("References", "Abstract"): continue
        h1(text); first_in_section[0] = True
    elif kind == "h3":
        h2(text); first_in_section[0] = True
    elif cur in ("Abstract", "References"):
        continue
    else:
        drop = cur.startswith("I.") and not intro_done
        intro_done = intro_done or drop
        body(text, drop=drop)
        if cur in FIGS: figure(*FIGS.pop(cur))

h1("References")
for i, ref in enumerate(PT.REFS, 1):
    p = P(WD_ALIGN_PARAGRAPH.JUSTIFY, left=18, line=9.5, after=1)
    p.paragraph_format.first_line_indent = Pt(-18); p.paragraph_format.tab_stops.add_tab_stop(Pt(18))
    R(p, f"[{i}]\t{ref}", 8)
p = P(WD_ALIGN_PARAGRAPH.RIGHT, before=14); R(p, "• • •", 8, color=RGBColor(0xA7, 0xA9, 0xAC))

os.makedirs("docs/paper", exist_ok=True)
out = "docs/paper/E-Ledger_paper_draft.docx"; d.save(out); print("wrote", out)
