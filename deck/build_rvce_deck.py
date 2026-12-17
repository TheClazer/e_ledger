"""Builds the E-Ledger Phase-III deck in the RVCE project-review format (Bookman Old Style, dark-red titles,
navy body, hairline section heads, outlined boxes, navy-header tables). Only the FORMAT of the template is used:
its slide master (logo, footer, slide number) and its styling; none of its content.

Usage:  python deck/build_rvce_deck.py <template.pptx> deck/E-Ledger_PhaseIII.pptx
The template is not kept in the repo (it carries another team's project).
"""
import copy, re, sys
from lxml import etree
from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.oxml.ns import qn
from pptx.util import Emu, Inches, Pt

FONT = "Bookman Old Style"
NAVY, RED, GREY, INK2 = RGBColor(0, 0x20, 0x60), RGBColor(0xC0, 0, 0), RGBColor(0xBF, 0xBF, 0xBF), RGBColor(0x44, 0x54, 0x6A)
BRIGHT, PALE, GREEN = RGBColor(0xFF, 0, 0), RGBColor(0xEA, 0xF0, 0xF8), RGBColor(0x0E, 0x7C, 0x66)
X0, XW = 0.4, 12.53           # left margin and content width, inches
TOK = re.compile(r"(\*\*.+?\*\*|_\{.+?\}|\^\{.+?\}|~.+?~)")

src, out = sys.argv[1], sys.argv[2]
prs = Presentation(src)
layout = [l for l in prs.slide_layouts if l.name == "Title and Content"][0]
sldnum = copy.deepcopy([sp for sp in prs.slides[1].shapes._spTree if sp.tag == qn("p:sp") and sp.xpath(".//p:ph[@type='sldNum']")][0])
ids = prs.slides._sldIdLst
for sid in list(ids):
    prs.part.drop_rel(sid.rId); ids.remove(sid)


# ---------------------------------------------------------------- primitives
def style(run, size, color=NAVY, bold=False, italic=False, base=None):
    f = run.font
    f.size = Pt(size); f.bold = bold; f.italic = italic; f.color.rgb = color; f.name = FONT
    rPr = run._r.get_or_add_rPr()
    for t in ("ea", "cs", "sym"):
        etree.SubElement(rPr, qn("a:" + t)).set("typeface", FONT)
    if base: rPr.set("baseline", str(base))


def fill_par(p, text, size, color, bold, italic):
    for part in TOK.split(text):
        if not part: continue
        b, i, base = bold, italic, None
        if part.startswith("**"): part, b = part[2:-2], True
        elif part.startswith("_{"): part, base = part[2:-1], -25000
        elif part.startswith("^{"): part, base = part[2:-1], 30000
        elif part.startswith("~"): part, i = part[1:-1], True
        r = p.add_run(); r.text = part; style(r, size, color, b, i, base)


def pstyle(p, line, before, after, align, bullet, size):
    p.line_spacing = line; p.space_before = Pt(before); p.space_after = Pt(after)
    p.alignment = {"l": PP_ALIGN.LEFT, "c": PP_ALIGN.CENTER, "r": PP_ALIGN.RIGHT}[align]
    pPr = p._p.get_or_add_pPr()
    if bullet:
        pPr.set("marL", str(int(size * 12700 * 1.1))); pPr.set("indent", str(-int(size * 12700 * 1.1)))
        etree.SubElement(pPr, qn("a:buClr")).append(etree.fromstring('<a:srgbClr xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" val="002060"/>'))
        etree.SubElement(pPr, qn("a:buFont")).set("typeface", "Arial")
        etree.SubElement(pPr, qn("a:buChar")).set("char", "•")
    else:
        pPr.set("marL", "0"); pPr.set("indent", "0")
        etree.SubElement(pPr, qn("a:buNone"))


def tb(slide, x, y, w, h, paras, size=14, color=NAVY, bold=False, italic=False, align="l", anchor="t", bullet=False,
       line=1.05, after=3, fill=None, outline=None, ow=1.25, shape=None, inset=(0, 0.02, 0, 0.02), name=None):
    if shape is None:
        s = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    else:
        s = slide.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
        s.shadow.inherit = False
    if fill is None: s.fill.background()
    else: s.fill.solid(); s.fill.fore_color.rgb = fill
    if outline is None: s.line.fill.background()
    else: s.line.color.rgb = outline; s.line.width = Pt(ow)
    tf = s.text_frame; tf.word_wrap = True
    tf.margin_left, tf.margin_top, tf.margin_right, tf.margin_bottom = [Inches(v) for v in inset]
    tf.vertical_anchor = {"t": MSO_ANCHOR.TOP, "m": MSO_ANCHOR.MIDDLE, "b": MSO_ANCHOR.BOTTOM}[anchor]
    if isinstance(paras, str): paras = [paras]
    for i, it in enumerate(paras):
        o = it if isinstance(it, dict) else {"t": it}
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        sz = o.get("size", size)
        pstyle(p, o.get("line", line), o.get("before", 0), o.get("after", after), o.get("align", align), o.get("bullet", bullet), sz)
        fill_par(p, o["t"], sz, o.get("color", color), o.get("bold", bold), o.get("italic", italic))
    return s


def hair(slide, x, y, w):
    r = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(y), Inches(w), Emu(10973))
    r.fill.solid(); r.fill.fore_color.rgb = GREY; r.line.fill.background(); r.shadow.inherit = False
    return r


def head(slide, x, y, w, text):
    tb(slide, x, y, w, 0.32, text, size=16, bold=True, anchor="b", after=0)
    hair(slide, x, y + 0.34, w)


def arrow(slide, x1, y1, x2, y2, color=NAVY, w=1.5):
    c = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(x1), Inches(y1), Inches(x2), Inches(y2))
    c.line.color.rgb = color; c.line.width = Pt(w)
    ln = c.line._get_or_add_ln()
    etree.SubElement(ln, qn("a:tailEnd")).set("type", "triangle")
    return c


def add_num(slide):
    el = copy.deepcopy(sldnum)
    ids_ = [int(x) for x in slide.shapes._spTree.xpath(".//p:cNvPr/@id")] or [1]
    el.xpath(".//p:cNvPr")[0].set("id", str(max(ids_) + 1))
    slide.shapes._spTree.append(el)


def new_slide(title, notes=None):
    s = prs.slides.add_slide(layout)
    for sh in list(s.shapes._spTree):
        if sh.tag == qn("p:sp") or sh.tag == qn("p:pic"): s.shapes._spTree.remove(sh)
    n = len(title)
    tb(s, 1.517, 0.159, 10.755, 0.918, title, size=40 if n <= 24 else 36 if n <= 31 else 32 if n <= 38 else 28,
       bold=True, color=RED, align="c", anchor="m", line=1.0, after=0, inset=(0.1, 0.05, 0.1, 0.05))
    add_num(s)
    if notes: s.notes_slide.notes_text_frame.text = notes
    return s


def border(cell, color="BFBFBF", w=9525, sides=("B",)):
    tcPr = cell._tc.get_or_add_tcPr()
    for side in ("L", "R", "T", "B"):
        tag = qn(f"a:ln{side}")
        for old in tcPr.findall(tag): tcPr.remove(old)
        ln = etree.SubElement(tcPr, tag)
        if side in sides:
            ln.set("w", str(w)); sf = etree.SubElement(ln, qn("a:solidFill")); etree.SubElement(sf, qn("a:srgbClr")).set("val", color)
        else:
            ln.set("w", "0"); etree.SubElement(ln, qn("a:noFill"))
    # fill must come after borders in tcPr: move any fill to the end
    for f in tcPr.findall(qn("a:solidFill")) + tcPr.findall(qn("a:noFill")):
        tcPr.remove(f); tcPr.append(f)


def table(slide, x, y, colw, rows, size=10.5, hsize=11, rowh=0.3, bold_first=True, first_color=NAVY):
    w = sum(colw)
    gf = slide.shapes.add_table(len(rows), len(colw), Inches(x), Inches(y), Inches(w), Inches(rowh * len(rows)))
    t = gf.table
    tblPr = t._tbl.tblPr
    for a in ("firstRow", "bandRow"): tblPr.set(a, "0")
    sid = tblPr.find(qn("a:tableStyleId"))
    if sid is None: sid = etree.SubElement(tblPr, qn("a:tableStyleId"))
    sid.text = "{2D5ABB26-0587-4C30-8999-92F81FD0307C}"
    for j, cw in enumerate(colw): t.columns[j].width = Inches(cw)
    for i, row in enumerate(rows):
        t.rows[i].height = Inches(rowh)
        for j, txt in enumerate(row):
            c = t.cell(i, j)
            c.margin_left = c.margin_right = Inches(0.07); c.margin_top = c.margin_bottom = Inches(0.035)
            c.vertical_anchor = MSO_ANCHOR.MIDDLE
            tf = c.text_frame; tf.word_wrap = True
            lines = txt if isinstance(txt, list) else [txt]
            for k, ln_ in enumerate(lines):
                p = tf.paragraphs[0] if k == 0 else tf.add_paragraph()
                p.space_after = Pt(0); p.line_spacing = 1.0
                if i == 0: fill_par(p, ln_, hsize, RGBColor(255, 255, 255), True, False)
                else: fill_par(p, ln_, size, first_color if (j == 0 and bold_first) else NAVY, bool(j == 0 and bold_first), False)
            if i == 0:
                c.fill.solid(); c.fill.fore_color.rgb = NAVY; border(c, sides=())
            else:
                c.fill.background(); border(c, sides=("B",))
    return gf


def flowbox(slide, x, y, w, h, title, desc, tsize=12.5, dsize=10.5):
    return tb(slide, x, y, w, h, [{"t": title, "bold": True, "size": tsize, "align": "c", "after": 1},
                                   {"t": desc, "size": dsize, "color": INK2, "align": "c"}], anchor="m", outline=NAVY, ow=1.25,
              inset=(0.08, 0.04, 0.08, 0.04), line=1.0)


def numbered_step(slide, x, y, n, title, desc, w=3.0):
    c = slide.shapes.add_shape(MSO_SHAPE.OVAL, Inches(x), Inches(y), Inches(0.42), Inches(0.42))
    c.fill.solid(); c.fill.fore_color.rgb = NAVY; c.line.fill.background(); c.shadow.inherit = False
    tf = c.text_frame; tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER; r = p.add_run(); r.text = str(n); style(r, 13, RGBColor(255, 255, 255), True)
    tb(slide, x + 0.52, y - 0.02, w, 0.46, title, size=13, bold=True, anchor="m", after=0)
    if desc: tb(slide, x, y + 0.5, w + 0.5, 1.0, desc, size=12.5, line=1.05)


def bars(slide, x, y, rows, maxv, barw=2.6, lab=1.45, gap=0.52, size=12.5, unit=""):
    for i, (label, v, col, shown) in enumerate(rows):
        yy = y + i * gap
        tb(slide, x, yy, lab, 0.34, label, size=size, bold=(col == NAVY), anchor="m", after=0)
        b = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x + lab), Inches(yy + 0.04), Inches(max(0.05, barw * v / maxv)), Inches(0.27))
        b.fill.solid(); b.fill.fore_color.rgb = col; b.line.fill.background(); b.shadow.inherit = False
        tb(slide, x + lab + barw * v / maxv + 0.08, yy, 1.6, 0.34, shown, size=size - 1, anchor="m", after=0)


def picture(slide, path, x, y, w=None, h=None, round_=0.04, shadow=True):
    p = slide.shapes.add_picture(path, Inches(x), Inches(y), Inches(w) if w else None, Inches(h) if h else None)
    spPr = p._element.spPr
    g = spPr.find(qn("a:prstGeom")); g.set("prst", "roundRect")
    av = g.find(qn("a:avLst"))
    if av is None: av = etree.SubElement(g, qn("a:avLst"))
    gd = etree.SubElement(av, qn("a:gd")); gd.set("name", "adj"); gd.set("fmla", f"val {int(round_ * 100000)}")
    if shadow:
        eff = etree.SubElement(spPr, qn("a:effectLst"))
        sh = etree.SubElement(eff, qn("a:outerShdw"), blurRad="76200", dist="38100", dir="7800000", algn="tl", rotWithShape="0")
        c = etree.SubElement(sh, qn("a:srgbClr")); c.set("val", "000000"); etree.SubElement(c, qn("a:alpha")).set("val", "40000")
    return p


def trim(path, out_path, bg=(246, 245, 241), pad=24):
    im = Image.open(path).convert("RGB"); w, h = im.size; px = im.load()
    last = 0
    for yy in range(h - 1, 0, -1):
        if any(abs(px[xx, yy][0] - bg[0]) > 6 for xx in range(0, w, 7)): last = yy; break
    im.crop((0, 0, w, min(h, last + pad))).save(out_path); return Image.open(out_path).size


M = "deck/media2/"
SC, SR, SE = [M + n for n in ("coater_plan.png", "registry.png", "eu.png")]

# ================================================================= 1. Title
s = prs.slides.add_slide(layout)
for sh in list(s.shapes._spTree):
    if sh.tag in (qn("p:sp"), qn("p:pic")): s.shapes._spTree.remove(sh)
canvas = Image.new("RGB", (3000, 660), (246, 245, 241))
for k, pth in enumerate((SC, SR, SE)):
    im = Image.open(pth).convert("RGB"); im = im.crop((0, 0, im.width, int(im.width * 0.66))).resize((990, 653))
    canvas.paste(im, (k * 1005 + 5, 4))
canvas.save(M + "banner.png")
picture(s, M + "banner.png", 0.46, 1.2, w=12.2, round_=0.07)
tb(s, 0.38, 3.72, 12.57, 0.9, "E-LEDGER: Zero-Knowledge Proven Product Carbon", size=29, bold=True, color=BRIGHT, align="c", anchor="m",
   fill=NAVY, outline=RGBColor(0x42, 0x71, 0x9B), ow=1, shape=MSO_SHAPE.ROUNDED_RECTANGLE, inset=(0.1, 0.05, 0.1, 0.05), after=0)
tb(s, 0.38, 4.72, 12.49, 0.9, "SDG-9 : Industry, Innovation, Infrastructure", size=29, bold=True, color=BRIGHT, align="c", anchor="m",
   fill=NAVY, outline=RGBColor(0x42, 0x71, 0x9B), ow=1, shape=MSO_SHAPE.ROUNDED_RECTANGLE, inset=(0.1, 0.05, 0.1, 0.05), after=0)
tb(s, 0.3, 5.8, 12.73, 0.8, [{"t": "Rayyan Shaikh (1RV24CY044)  ·  Mohith S D Gowda (1RV24CS158)  ·  Prajwal M (1RV24CS192)  ·  Tentan M S (1RV24IS138)  ·  Sanjana (1RV25IS410)", "size": 11, "bold": True},
                                {"t": "Guide: Dr. K. N. Subramanya, Principal, RVCE   |   EL Phase-III   |   Sustain X 2026", "size": 12}],
   align="c", anchor="m", after=2)
add_num(s)
s.notes_slide.notes_text_frame.text = (
    "Open with one line: E-Ledger carries a steel lot's carbon from a verified Indian plant to the EU CBAM declaration, and every step is proven without any firm opening its books. "
    "Introduce the team in one breath. The three screens in the banner are the real system: the coater's node, the public registry and the EU importer's checker.")

# ================================================================= 2. Project Overview
s = new_slide("Project Overview", (
    "One sentence: the figure travels with the steel, the books stay home. Walk the four boxes left to right. "
    "Likely questions: 'What is zero-knowledge in one line?' A proof that a hidden number follows the rules, checked in about 10 ms without seeing the number. "
    "'Who is the user?' A mill, a coater or trader in the chain, and the EU importer who must declare CBAM. 'Is it live?' No: a working three-firm demo on real gazette figures; GSTINs are synthetic, prices are demo assumptions."))
tb(s, X0, 1.1, XW, 0.85, "**E-Ledger** carries the carbon of every steel lot from a **verified Indian plant** to the **EU CBAM declaration**. "
   "Each firm **proves its own step** with a zero-knowledge proof, so the next firm and the EU importer can trust the figure and **no firm opens its books**.", size=17, line=1.05)
bw, gp = 2.85, 0.377
boxes = [("Mill", "draws a lot at its gazette-verified plant figure"), ("Sale on the e-invoice", "proof binds tonnes, carbon and buyer to the invoice"),
         ("Coater", "adds its own verified emissions to the coil it bought"), ("EU importer", "checks one file: green tick or red cross")]
for i, (a, b) in enumerate(boxes):
    x = X0 + i * (bw + gp)
    flowbox(s, x, 2.1, bw, 1.0, a, b, tsize=13.5, dsize=11.5)
    if i < 3: arrow(s, x + bw + 0.04, 2.6, x + bw + gp - 0.04, 2.6)
head(s, X0, 3.35, 7.3, "Why it matters")
tb(s, X0, 3.82, 7.3, 3.0, [
    "From 2026 the EU charges **CBAM** on the embedded carbon of imported steel. Without proof, **India's default** (4.28 t CO_{2}/t plus 10%) applies.",
    "**232 of 239** Indian iron-making units beat that default, yet their verified figure rarely arrives: coaters and traders will not share their books.",
    "E-Ledger lets the figure ride on the **GST e-invoice** that firms already issue; prices, tonnes and suppliers stay private.",
    "On one 1,000 t galvanised-coil shipment: **EUR 65/t instead of EUR 245/t**.",
], size=14, bullet=True, after=8)
head(s, 8.0, 3.35, 4.93, "Key terms")
table(s, 8.0, 3.82, [1.65, 3.28], [
    ["Term", "Meaning"],
    ["ZK proof", "proves a hidden number follows the rules"],
    ["CBAM", "EU Carbon Border Adjustment Mechanism"],
    ["CCTS gazette", "India's verified plant intensities (255 units)"],
    ["Spent tag", "marks a lot as used; a second use is refused"],
    ["Registry", "checks proofs; keeps only hashes and tags"],
], size=11.5, hsize=12, rowh=0.5)

# ================================================================= 3. Problem Statement
s = new_slide("Problem Statement", (
    "The problem is a disclosure dilemma, not a lack of data: the verified plant figure exists (CCTS gazette) but cannot reach the EU declaration without every firm in between exposing prices, tonnes and suppliers. "
    "Numbers: default 4.28 t/t x 1.10 = 4.708 t/t; benchmark for galvanised coil 1.491 x 97.5% free share = 1.454; certificate EUR 75.32; so the default costs 75.32 x (4.708 - 1.454) = EUR 245.1/t. "
    "Likely question: 'Why not just ask suppliers for data?' They will not, and a self-declared number cannot be checked or stopped from being sold twice."))
head(s, X0, 1.05, 7.55, "Problem")
tb(s, X0, 1.52, 7.55, 1.5, "Given a **chain of firms** that will not share their books (mill, coater, trader), carry a **verified plant carbon figure** through every sale and "
   "processing step to the **EU importer's CBAM declaration**, so the figure can be **checked by anyone** while nothing else is revealed.", size=16, line=1.05)
head(s, X0, 3.2, 7.55, "Why today's practice fails")
tb(s, X0, 3.68, 7.55, 3.2, [
    "**Disclosure dilemma.** Proving a processor's carbon means showing its supplier's name, price and tonnes.",
    "**Unchecked claims.** A self-declared figure cannot be verified, and nothing stops it being edited later.",
    "**Double counting.** The same low-carbon tonne can back two sales. Phase II measured about 10.7 Mt of coated coil counted twice in star ratings.",
    "**Default as fallback.** With no proof the EU uses India's default value, which is above the real figure at 232 of 239 plants.",
], size=14, bullet=True, after=9)
head(s, 8.35, 1.05, 4.58, "What it costs")
tb(s, 8.35, 1.5, 4.58, 0.3, "CBAM per tonne of galvanised coil, 2026", size=11, italic=True, color=INK2)
bars(s, 8.35, 1.95, [("India default", 245.1, RGBColor(0xA6, 0xA6, 0xA6), "EUR 245/t"), ("Proven figure", 65.4, NAVY, "EUR 65/t")], 245.1, barw=1.7, lab=1.3, gap=0.6, size=12)
tb(s, 8.35, 3.5, 4.58, 3.4, [
    {"t": "**232 of 239** iron-making units beat India's default (CCTS gazette).", "after": 8},
    {"t": "**EUR 140 to 181** lost per tonne by coaters that buy coil and cannot carry the mill's figure.", "after": 8},
    {"t": "**EUR 179,714** on one 1,000 t shipment between default and proven.", "after": 8},
    {"t": "Research gap: no method conserves tonnes and carbon across several firms, stops double use and ends in a CBAM declaration.", "italic": True, "color": INK2, "size": 12.5},
], size=14, bullet=False)

# ================================================================= 4. Objectives and Scope
s = new_slide("Objectives and Scope", (
    "Each objective maps to one measured result later: 1 and 2 to the proof rules and the registry log, 3 to the spent-tag cheats, 4 to the EU check, 5 to the 239-plant analysis and the system test. "
    "Say the not-claimed list out loud before a judge asks: a proof shows the figure traces to a verified plant figure, not that the plant figure is true."))
head(s, X0, 1.05, 7.3, "Objectives")
tb(s, X0, 1.52, 7.3, 5.2, [
    "**1.  Carry** a lot's carbon from a gazette-verified plant figure through every sale and processing step.",
    "**2.  Prove** each step in zero knowledge, so no firm reveals names, prices or tonnes.",
    "**3.  Stop** a lot being sold or declared twice, with spent tags at a public registry.",
    "**4.  End** in a CBAM declaration file that the EU importer checks alone, in under a second.",
    "**5.  Measure** on India's 239 iron-making units and a working three-firm chain with cheats and crashes.",
], size=16, after=16, line=1.08)
head(s, 8.0, 1.05, 4.93, "In scope")
tb(s, 8.0, 1.52, 4.93, 2.5, ["Six proof rules in Circom (Groth16, BN254)", "Two mills, one coater, one EU importer", "GST e-invoice bridge and coil planner", "Screens for registry, firm nodes and EU checker"],
   size=14, bullet=True, after=7)
head(s, 8.0, 3.85, 4.93, "Not claimed")
tb(s, 8.0, 4.32, 4.93, 2.5, ["That the verified plant figure itself is true", "A live link to the e-invoice portal (IRP)", "A public key ceremony: demo keys are single-party", "A pilot with real firms (next step)"],
   size=14, bullet=True, after=7)

# ================================================================= 5. Literature Review
s = new_slide("Literature Review", (
    "Positioning: prior work either proves ONE claim between two parties, chains generic business processes, or standardises how footprints are EXCHANGED. None of it conserves tonnes and carbon across several firms, stops double use, and ends in an EU declaration (checked Dec 2026; full notes in research/starledger/RELATED_WORK.md). "
    "Likely question: 'How is this different from Man et al.?' They prove one supplier-to-customer emissions claim; we chain proofs lot by lot and spend each lot once. "
    "Building blocks: Groth16 gives 256-byte proofs; Poseidon is cheap inside circuits; Circom is the circuit language."))
table(s, X0, 1.08, [3.75, 4.2, 4.58], [
    ["Study (venue, year)", "What it does", "What is missing"],
    ["Man et al., Emission Impossible (arXiv 2506.16347, 2025)", "Zero-knowledge proof of one emissions claim from a supplier to a customer", "One hop only; carbon not conserved across firms; no CBAM end point"],
    ["Udokwu and Crass, ZK in digital product passports (Electronics, 2026)", "Proves sustainability claims inside a product passport", "A claim per passport; no lot-by-lot conservation or double-use tag"],
    ["Kiesel and Heiss, verifiable business processes (arXiv 2509.20300, 2025)", "Chains zero-knowledge proofs across process steps", "Generic processes; no carbon arithmetic, tonnage rule or spent tag"],
    ["Kaplan and Ramanna, Accounting for climate change (HBR, 2021)", "E-liability: carbon tracked like financial flows along the chain", "Needs shared books; no privacy and no verification"],
    ["WBCSD PACT v3 and Catena-X CX-0136 (2024-25)", "Standard data model to exchange product carbon footprints", "Exchange only; no tie to an invoice, no conservation check, verification optional"],
    ["Groth16 (EUROCRYPT 2016), Poseidon (USENIX Sec. 2021), Circom (IEEE TDSC 2023)", "The proof system, circuit-friendly hash and circuit language we use", "Building blocks; no supply-chain rules"],
], size=11.5, hsize=12, rowh=0.66, first_color=NAVY)
tb(s, X0, 6.0, XW, 0.82, "**Takeaway:** existing work proves **one claim at a time** or **exchanges** footprints. None we found **conserves tonnes and carbon across several firms**, "
   "stops **double use**, and ends in an **EU CBAM declaration**. That is the gap E-Ledger fills.", size=13, fill=PALE, anchor="m", inset=(0.12, 0.05, 0.12, 0.05), shape=MSO_SHAPE.RECTANGLE, line=1.05)

# ================================================================= 6. System Architecture
s = new_slide("System Architecture", (
    "Each box is its own program with its own data folder, talking over HTTP or a shared folder, the way it would across firms. Ports: registry 7000, mill nodes 7101 and 7102, coater 7103, EU checker 7200. "
    "What goes up to the registry: a 256-byte proof, new lot hashes and spent tags. What never leaves a firm: names, GSTINs, prices, tonnes. "
    "Likely questions: 'What if the registry is down?' Nodes keep proving from their mirror of the lot tree and queue the proofs; the registry replays its log in under a second after a crash (677 ms for 11 entries in the test). "
    "'Who runs the registry?' Demo assumption: a neutral body such as a trade association or regulator."))
flowbox(s, X0, 1.1, 3.6, 1.1, "Mill nodes", "AM/NS Hazira, JSW Vijayanagar: own key, private book, prove on their own machine", tsize=13)
flowbox(s, 4.85, 1.1, 3.6, 1.1, "Coater node", "Uttam Galva: buys coil, galvanises, proves its step, declares for export", tsize=13)
flowbox(s, 9.3, 1.1, 3.63, 1.1, "EU importer", "gets one declaration file; sees only CN code, tonnes, intensity, shipping bill", tsize=13)
arrow(s, 4.04, 1.65, 4.81, 1.65); arrow(s, 8.49, 1.65, 9.26, 1.65)
tb(s, 3.98, 1.18, 0.95, 0.42, "coil +\ne-invoice", size=8.5, align="c", color=INK2, after=0, line=0.95)
tb(s, 8.43, 1.18, 0.95, 0.42, "GI coil +\nfile", size=8.5, align="c", color=INK2, after=0, line=0.95)
flowbox(s, X0, 2.5, 8.05, 0.7, "GST e-invoice bridge", "reads the ERP's e-invoice JSON, checks GSTIN, HSN and units, computes the IRN hash, asks the node to prove the sale", tsize=12, dsize=10.5)
arrow(s, 2.2, 2.2, 2.2, 2.46); arrow(s, 6.65, 2.2, 6.65, 2.46)
flowbox(s, X0, 3.65, 6.1, 1.45, "Public registry  (port 7000)", "checks every Groth16 proof (about 10 ms); keeps only hashes, spent tags and tree roots; decides one submission at a time; writes each decision to an append-only log (fsync) and replays it after a crash", tsize=13, dsize=10.5)
flowbox(s, 6.85, 3.65, 6.08, 1.45, "EU checker  (port 7200)", "four checks: the proof is valid; the file's figures are the proved ones; bound to the shipping bill; recorded once at the registry. Then prices it under CBAM", tsize=13, dsize=10.5)
arrow(s, 3.45, 3.2, 3.45, 3.61); tb(s, 3.55, 3.27, 2.6, 0.3, "proof + hashes, up", size=9, color=INK2, after=0)
arrow(s, 11.1, 2.2, 11.1, 3.61); tb(s, 11.2, 2.7, 1.7, 0.3, "declaration file", size=9, color=INK2, after=0)
arrow(s, 6.81, 4.4, 6.54, 4.4)
head(s, X0, 5.3, XW, "Inputs")
for i, (a, b) in enumerate([("CCTS gazette G.S.R. 517(E)", "255 plants, verified intensity and output"), ("NISST register", "92 green steel certificates"), ("EU CBAM values", "defaults and benchmarks, Regulations 2025/2620 and 2025/2621")]):
    flowbox(s, X0 + i * 4.23, 5.78, 4.07, 0.62, a, b, tsize=11.5, dsize=10)
tb(s, X0, 6.5, XW, 0.35, "**Crosses a firm's boundary:** proof (256 B), lot hash, spent tag.   **Never does:** names, GSTINs, prices, tonnes.", size=11.5, align="c")

# ================================================================= 7. How a Proof Works
s = new_slide("How a Proof Works: The Rules", (
    "Each rule is a Circom circuit; the firm's private inputs are the witness, the public signals are what the registry sees. All amounts are fixed-point integers: intensity x10^4 (four decimals), tonnes x10^3. "
    "Issue: the plant's gazette row (gei, cap) sits under the registry's plant root, so a mill cannot choose its own number; the running totals T and C stop it drawing more tonnes or more low-carbon credit than its verified output. "
    "Process: t_out <= sum of used tonnes, and I_out is the floor of (gei*t_out + sum t_i*I_i)/t_out, so carbon can only be added by the firm's own verified emissions (note: floor means the step can understate by under 0.0001 t/t; the report text says 'rounds up', the circuit floors). "
    "Likely question: 'Why can't a mill lower its intensity?' Because a lot's intensity must match a hash already in the registry tree; any other value has no valid proof."))
table(s, X0, 1.08, [1.45, 4.35, 6.73], [
    ["Rule", "What the firm proves (public)", "Core constraint (private inputs stay hidden)"],
    ["Issue", "a lot drawn from my verified plant row under the registry's plant root", ["T + t ≤ cap ;   C + t·I ≤ cap·gei ;   I ≥ I_{min} ;   t > 0", "~T, C: tonnes and carbon drawn so far~"]],
    ["Sell", "a registered lot passes to the buyer's key on invoice hash h", "0 < t_{s} ≤ t ;   buyer lot (I, t_{s}, pk_{b}) ;   change lot (I, t − t_{s}) ;   h fixed in the proof"],
    ["Process", "up to 2 input lots become one output lot at my plant", "t_{out} ≤ Σ t_{i} ;   I_{out} = ⌊ (gei·t_{out} + Σ t_{i}·I_{i}) / t_{out} ⌋"],
    ["Declare", "this whole lot is exported on shipping bill h at intensity D", "I_{lot} ≤ D ;   product = CN code ;   t = t_{exp} ;   the lot is spent"],
    ["Claim", "I hold a lot below threshold θ of at least t_{min} tonnes", "I < θ ;   t ≥ t_{min} ;   nothing else is revealed"],
    ["Close", "this year the pool's tonnes equal its verified output", "T = verified output ;   C ≥ verified emissions"],
], size=12, hsize=12, rowh=0.56)
tb(s, X0, 5.2, XW, 1.0, [
    {"t": "**Every rule also proves**  (1) the lot is a leaf under the registry's Merkle root;  (2) the firm knows the owner's secret key sk;  "
          "(3) the spent tag  n = Poseidon(leaf, sk)  is published, so each lot can be used once.", "after": 5},
    {"t": "Amounts are fixed-point integers: intensity × 10^{4}, tonnes × 10^{3}.", "size": 11.5, "color": INK2}], size=12.5, fill=PALE,
   anchor="m", inset=(0.12, 0.05, 0.12, 0.05), shape=MSO_SHAPE.RECTANGLE)
tb(s, X0, 6.3, XW, 0.5, "Circuit size 11,844 (claim) to 33,538 (process) constraints   ·   proof 256 B (two G1 points and one G2 point)   ·   check about 10 ms   ·   prove 0.5 to 1.6 s", size=11.5, align="c", color=INK2)

# ================================================================= 8. Registry algorithm
s = new_slide("Registry Algorithm and Data", (
    "This is everything the registry does for each submission. Because it decides one submission at a time and logs before answering, two firms cannot race to spend the same lot, and a crash cannot lose an accepted entry. "
    "Likely questions: 'What if two firms submit the same spent tag at once?' Decisions are serial; the second is refused as Already spent. 'Can the registry cheat?' It sees only hashes; anyone can re-verify the log's proofs. "
    "Depth 20 gives 2^20 = 1,048,576 lot leaves; the plant tree has depth 10, so 1,024 plants (255 loaded)."))
head(s, X0, 1.05, 7.2, "For each submission (proof π, public signals σ)")
steps = [("Verify the proof", "Groth16 check of π against the rule's verification key: about 10 ms."),
         ("Check the roots", "σ names the current lot-tree root; also the plant root for issue, process, close."),
         ("Check the spent tags", "Every tag n in σ must be new. A seen tag is refused: “Already spent”."),
         ("Append the leaves", "Add the new lot hashes to the Merkle tree and the tags to the spent set."),
         ("Write the log, then answer", "Append the entry to the log and fsync it; only then reply with the entry number."),
         ("Replay after a crash", "On restart, re-read the log and rebuild the tree and tags: 11 entries in 677 ms.")]
for i, (a, b) in enumerate(steps):
    y = 1.6 + i * 0.86
    numbered_step(s, X0, y, i + 1, a, None, w=6.4)
    tb(s, X0 + 0.52, y + 0.42, 6.9, 0.42, b, size=12.5, color=INK2, after=0)
head(s, 8.0, 1.05, 4.93, "What it stores")
table(s, 8.0, 1.55, [1.5, 3.43], [
    ["Item", "Form"],
    ["Lot tree", "Merkle tree, depth 20, Poseidon hashes: 1,048,576 lots"],
    ["Plant tree", "depth 10: 1,024 plants (255 gazette rows loaded)"],
    ["Spent tags", "set of field elements, one per used lot"],
    ["Log", "append-only, fsync before each answer"],
], size=11.5, hsize=12, rowh=0.58)
head(s, 8.0, 4.6, 4.93, "What it never receives")
tb(s, 8.0, 5.08, 4.93, 1.7, ["firm names or GSTINs", "prices or invoice amounts", "tonnes held by any firm", "which mill supplied which coater"], size=13.5, bullet=True, after=5)

# ================================================================= 9. Planner and CBAM maths
s = new_slide("Coil Planner and CBAM Maths", (
    "The planner answers one question inside the coater's node: which coil should I buy for a T-tonne EU order so that coil cost plus CBAM is lowest. Any coil without a proof forces the whole export onto the EU default value, so the model has a binary switch y. "
    "Worked check: I_GI = 0.1739 + (1000 x 2.2702 + 50 x 2.6179)/1000 = 2.575 t/t. Proven: E = 0.9 x 2.575 = 2.318; (2.318 - 1.454) x 75.32 = EUR 65.1/t. Default: E = 4.28 x 1.10 = 4.708; (4.708 - 1.454) x 75.32 = EUR 245.1/t. "
    "Likely questions: 'Why MILP?' One binary decision plus linear costs; HiGHS solves it in 12.6 ms. 'Are the prices real?' Coil prices are demo assumptions; certificate price is the mean of the first two 2026 quarterly prices; direct share 0.9 is an assumption, swept 0.8 to 1.0."))
head(s, X0, 1.05, 6.2, "Coil purchase planner (mixed-integer, HiGHS)")
tb(s, X0, 1.5, 6.2, 0.65, "x_{i} tonnes bought from offer i (cost p_{i}, available a_{i});  y = 1 if the export falls back to the EU default;  z = proven-path CBAM bill in EUR.", size=11.5, color=INK2)
tb(s, X0, 2.2, 6.2, 0.62, "**minimise**   Σ p_{i}·x_{i}  +  R·( y·C_{def} + z )", size=14, fill=PALE, anchor="m", inset=(0.14, 0.05, 0.1, 0.05), shape=MSO_SHAPE.RECTANGLE)
table(s, X0, 2.92, [3.35, 2.85], [
    ["subject to", "meaning"],
    ["Σ x_{i} = 1.05 · T", "yield: coil in per tonne out"],
    ["x_{i} ≤ a_{i}", "what each supplier proved it holds"],
    ["x_{j} ≤ a_{j}·y", "coil with no proof only if y = 1"],
    ["z ≥ P·s·(I_{own}·T + Σ I_{i}x_{i}) − P·b·T − M·y", "proven-path CBAM bill; M switches it off"],
    ["y ∈ {0, 1},   z ≥ 0", "y = 1: whole export at the default"],
], size=11.5, hsize=12, rowh=0.42)
tb(s, X0, 5.75, 6.2, 1.1, ["Result in the system test: **1,000 t from Hazira + 50 t from JSW**, solved in **12.6 ms**.",
                         "Output intensity I_{GI} = I_{own} + Σ I_{i}·x_{i} / T = 0.1739 + 2.4011 = **2.575 t/t**."], size=11.5, bullet=True, after=4)
head(s, 6.95, 1.05, 5.98, "CBAM cost per tonne")
tb(s, 6.95, 1.52, 5.98, 1.45, [
    {"t": "**cost = P · max( 0,  E − b )**", "size": 14, "after": 5},
    {"t": "P  certificate price, EUR 75.32 (2026)", "after": 1},
    {"t": "E  emissions: default 4.28 × (1 + 10%), or proven s · I with direct share s = 0.9", "after": 1},
    {"t": "b  benchmark × free share (1.491 × 97.5% for galvanised coil)", "after": 1}], size=12, fill=PALE, anchor="m", inset=(0.14, 0.06, 0.1, 0.06), shape=MSO_SHAPE.RECTANGLE, line=1.0)
table(s, 6.95, 3.2, [2.3, 1.9, 1.78], [
    ["Worked example, 2026", "Default", "Proven"],
    ["E (t CO_{2}/t)", "4.708", "2.318"],
    ["E − b  (b = 1.454)", "3.254", "0.864"],
    ["EUR per tonne", "245.1", "65.1"],
], size=12.5, hsize=12.5, rowh=0.48)
tb(s, 6.95, 5.25, 5.98, 1.6, ["The free share falls 97.5% (2026) to 0 (2034), so the gap **widens every year**.",
                             "Direct share swept 0.8 to 1.0: proven cost **EUR 46 to 85/t**, against 245."], size=13, bullet=True, after=6)

# ================================================================= 10. Progress
s = new_slide("Progress from Phase-II to Phase-III", (
    "Phase II (StarLedger and VeriSource) measured the problem on real data and built a first single-server demo. Phase III turned it into a chain of separate programs that behaves like separate firms, survives crashes, reads e-invoices and ends in an EU check. "
    "Honest note: the Phase-II CarbonShift optimiser code was not available to reuse, so the planner was written fresh for this build. "
    "Likely question: 'What is new since the last review?' The bridge, planner, EU checker, crash recovery, screens, full system test, paper, report and poster."))
table(s, X0, 1.08, [2.1, 4.9, 5.53], [
    ["Area", "Phase II (StarLedger, VeriSource)", "Phase III (E-Ledger)"],
    ["Question", "How wrong is today's number? Gazette read as stars gives 23.84 Mt of 5-star steel; about 10.7 Mt counted twice", "Can the right number travel through firms with nothing revealed? Working three-firm chain"],
    ["Architecture", "One server with a browser prover", "Separate programs: registry, three firm nodes, e-invoice bridge, planner, EU checker"],
    ["Invoices", "No program reads an e-invoice file", "Bridge reads INV-01 JSON, checks GSTIN and HSN, binds the sale to the IRN hash"],
    ["Optimiser", "CarbonShift code not reusable", "HiGHS mixed-integer planner: proven coil against the EU default"],
    ["Failure handling", "None", "fsync log and replay (677 ms), node outbox and delivery queue, three crash tests"],
    ["Testing", "Script checks on the numbers", "29 of 29 system checks; 102 cheats over 18 types plus 4 at declaration, none through"],
    ["Interface and papers", "Single demo page", "React screens with a guided walkthrough, 84 s demo video, report, IEEE paper, poster"],
], size=12, hsize=12.5, rowh=0.68)

# ================================================================= 11. Tools and Techniques
s = new_slide("Tools and Techniques", (
    "Tools on the left, techniques on the right, each with the reason it was chosen. "
    "Likely questions: 'Why Groth16 and not PLONK or STARKs?' Smallest proof (256 B) and fastest check (about 10 ms); the price is a per-circuit trusted setup, which the demo does as a single-party setup and a real deployment would replace with a public ceremony. "
    "'Why Poseidon and not SHA-256?' It costs far fewer constraints inside a circuit. 'Why BN254?' It is the curve snarkjs and Ethereum precompiles support."))
head(s, X0, 1.05, 6.1, "Tools")
table(s, X0, 1.55, [2.2, 3.9], [
    ["Tool", "Role"],
    ["Circom 2.2.3", "writes the six proof rules as circuits"],
    ["snarkjs 0.8", "Groth16 setup, proving and checking on BN254"],
    ["Node.js 22", "registry, firm nodes, bridge, EU checker"],
    ["Python, HiGHS", "coil planner and plant-level CBAM analysis"],
    ["React 18, esbuild", "the three screens and guided walkthrough"],
    ["Playwright", "records the demo video"],
    ["CCTS gazette, NISST, EU regulations", "plant figures, certificates, CBAM values"],
], size=12, hsize=12.5, rowh=0.6)
head(s, 6.85, 1.05, 6.08, "Techniques")
table(s, 6.85, 1.55, [2.2, 3.88], [
    ["Technique", "Why we use it"],
    ["Groth16 zk-SNARK", "256-byte proof, about 10 ms to check"],
    ["Merkle accumulator", "registry holds one root, not the lots"],
    ["Spent tags (nullifiers)", "a lot can be used once, anonymously"],
    ["Poseidon hash", "cheap inside circuits (BN254 field)"],
    ["Fixed-point integers", "decimals inside a circuit: ×10^{4} and ×10^{3}"],
    ["Mixed-integer programming", "buy proven coil only when it pays"],
    ["Append-only log, fsync, replay", "no accepted entry lost in a crash"],
], size=12, hsize=12.5, rowh=0.6)

# ================================================================= 12. Implementation and Demonstration
s = new_slide("Implementation and Demonstration", (
    "The three screens are the real programs, each with a 'How this screen works' button that animates through its controls. Demo order: plan and buy (proven quotes), galvanise and declare (proofs made on the coater's own machine), EU check (four ticks, EUR 65 not 245), then the two killer moments: declare the same lot twice (refused, already spent) and kill the registry (the coater keeps proving, the queue drains on restart). "
    "Run sheet: demo/DEMO.md. A recorded 84 s video exists but shows the earlier layout of the screens."))
shots = [(SC, "Coater: plan and buy with proven quotes"), (SR, "Registry: every decision, hashes only"), (SE, "EU importer: green tick and CBAM saving")]
for i, (pth, cap) in enumerate(shots):
    sz = trim(pth, M + f"crop{i}.png")
    h = 2.4; w = h * sz[0] / sz[1]; w = min(w, 4.05); h = w * sz[1] / sz[0]
    picture(s, M + f"crop{i}.png", X0 + i * 4.24, 1.1 + (2.35 - h) / 2, w=w, round_=0.02)
    tb(s, X0 + i * 4.24, 3.6, 4.05, 0.3, cap, size=11.5, italic=True, color=INK2, align="c", after=0)
head(s, X0, 4.2, XW, "Demo in five steps")
demo = [("Plan and buy", "proven quotes; planner buys the cheapest proven mix"), ("Galvanise, declare", "step and export proofs made on the coater's machine"),
        ("EU check", "four checks pass: EUR 65/t, not 245/t"), ("Cheat", "same lot declared twice: refused, already spent"), ("Crash", "registry killed: proving continues, queue drains")]
for i, (a, b) in enumerate(demo):
    numbered_step(s, X0 + i * 2.52, 4.85, i + 1, a, b, w=1.85)

# ================================================================= 13. Results: Evaluation
s = new_slide("Results: System Evaluation", (
    "Machine: 4 vCPU cloud container for the proof benchmarks; Windows laptop for the 29-check system test (results/system_test.windows.json). "
    "Prove time is on the firm's own machine; check time is what the registry pays. Mean registry check in the full system is about 40 ms including HTTP and logging; the pure verify is about 10 ms. "
    "Likely questions: 'Is 1.6 s too slow?' It is paid once per business event (a sale, a coating batch) on the firm's own laptop, not per check. 'What did the 102 cheats include?' 18 attack types: editing a lot, overselling, double sale, double declaration, understating a step, fake green star, tampered invoice and tampered EU file."))
head(s, X0, 1.05, 6.6, "Cost of a proof, per rule")
table(s, X0, 1.55, [1.2, 1.35, 1.25, 1.4, 1.4], [
    ["Rule", "Constraints", "Key (MB)", "Prove (ms)", "Check (ms)"],
    ["Issue", "20,451", "9.5", "886", "9"],
    ["Sell", "14,092", "6.2", "605", "11"],
    ["Process", "33,538", "16.4", "1,582", "11"],
    ["Claim", "11,844", "5.4", "532", "10"],
    ["Close", "18,413", "8.8", "857", "7"],
], size=13, hsize=12.5, rowh=0.55)
tb(s, X0, 4.95, 6.6, 0.35, "Median of 5 to 25 runs; proof size 256 B for every rule.", size=11, italic=True, color=INK2)
tb(s, X0, 5.5, 6.6, 1.3, ["Prove time is paid **once per business event** on the firm's own machine.",
                         "The registry pays only the **check**: about 10 ms."], size=14, bullet=True, after=6)
head(s, 7.35, 1.05, 5.58, "System test across all programs")
tb(s, 7.35, 1.55, 5.58, 5.2, [
    {"t": "**29 of 29** checks pass: separate programs, cheats and three crashes", "after": 8},
    {"t": "**102 of 102** cheat attempts refused, over 18 types, plus 4 at declaration", "after": 8},
    {"t": "**1.5 s** from a dropped e-invoice file to the lot in the buyer's book", "after": 8},
    {"t": "**677 ms** to replay 11 entries after the registry was killed; queued proofs then drained in 5 ms", "after": 8},
    {"t": "**163 ms** for the EU checker to verify and price a declaration", "after": 8},
    {"t": "**0** names, GSTINs, prices or tonnes in the registry log", "after": 8},
], size=14.5, bullet=True)

# ================================================================= 14. CBAM Impact
s = new_slide("Results: CBAM Impact", (
    "HR coil figures are output-weighted over 239 iron-making units from the CCTS gazette: a proven figure saves EUR 165/t in 2026 and EUR 229.5/t in 2030 because the free allocation shrinks; 7 units do better on the default. "
    "GI coil figures are the system-test shipment: 1,000 t, declared 2.58 t/t. Sensitivity: direct share 0.8 gives EUR 46/t proven, 1.0 gives EUR 85/t, against EUR 245/t default. "
    "Sources: CCTS draft G.S.R. 517(E), 26 Jun 2026; Implementing Regulations (EU) 2025/2620 and 2025/2621. Limit: EU values were read from secondary sources; confirm against the Official Journal before citing."))
head(s, X0, 1.05, 6.1, "One 1,000 t galvanised-coil shipment, 2026")
bars(s, X0, 1.6, [("India default", 245.1, RGBColor(0xA6, 0xA6, 0xA6), "EUR 245.1/t"), ("Proven figure", 65.4, NAVY, "EUR 65.4/t")], 245.1, barw=2.4, lab=1.5, gap=0.6)
tb(s, X0, 2.95, 6.1, 0.9, "**EUR 179,714** less CBAM on the shipment (about Rs 181 lakh).", size=14, fill=PALE, anchor="m", inset=(0.12, 0.05, 0.12, 0.05), shape=MSO_SHAPE.RECTANGLE)
head(s, X0, 4.1, 6.1, "Saving per tonne of hot-rolled coil")
bars(s, X0, 4.65, [("2026", 165, NAVY, "EUR 165/t"), ("2030", 229.5, NAVY, "EUR 229.5/t")], 245.1, barw=2.4, lab=1.5, gap=0.6)
tb(s, X0, 5.95, 6.1, 0.8, "Output-weighted over 239 iron-making units; the saving grows as free allocation phases out.", size=11, italic=True, color=INK2)
head(s, 7.0, 1.05, 5.93, "What the numbers say")
tb(s, 7.0, 1.55, 5.93, 5.2, [
    "A proven figure beats India's default at **232 of 239** iron-making units; at **7** the default is lower.",
    "A coater's EU buyer saves **EUR 140 to 181 per tonne** when the mill's figure is carried through.",
    "Sensitivity: direct share 0.8 to 1.0 gives a proven cost of **EUR 46 to 85/t**, against 245 on the default.",
    "The gap **widens** as the free allocation falls from 97.5% (2026) to 0 (2034).",
    {"t": "Assumptions stated: direct share 0.9 (CCTS intensity includes grid power); certificate price held at its 2026 level.", "italic": True, "color": INK2, "size": 12.5},
], size=14.5, bullet=True, after=11)

# ================================================================= 15. Security analysis
s = new_slide("Security Analysis and Limits", (
    "Say the left column first: a cheat is not caught after the fact; it cannot produce a valid proof, or it hits a spent tag. Then own the right column before a judge does. "
    "Rounding: the process rule floors the carbon figure at four decimals, so a step can understate by under 0.0001 t/t; earlier documents said 'rounds up', which the circuit does not do. "
    "Averaging: a mill may put one lot below its plant average if the year-close proof still shows total carbon at least its verified emissions. Physical swaps: nothing ties paperwork to the actual coil; the e-invoice binding and shipping bill hash only narrow this."))
head(s, X0, 1.05, 6.9, "What stops a cheat")
table(s, X0, 1.55, [2.9, 2.2, 1.8], [
    ["Cheat tried", "Stopped by", "Where"],
    ["Understate a processing step", "no valid proof", "circuit"],
    ["Sell a lot twice", "spent tag", "registry"],
    ["Edit an invoice later", "proof binds invoice hash", "registry"],
    ["Fake a green star", "no valid proof", "circuit"],
    ["Declare below carried carbon", "no valid proof", "circuit"],
    ["Declare a lot twice", "spent tag", "registry"],
    ["Edit the EU file", "figures differ from proof: red cross", "EU check"],
], size=12, hsize=12.5, rowh=0.62)
head(s, 7.6, 1.05, 5.33, "What we assume, and do not claim")
tb(s, 7.6, 1.55, 5.33, 5.2, [
    "**Plant figure.** A proof shows a figure traces to the verified plant figure, not that the figure is true.",
    "**Trusted setup.** Demo keys come from a single-party setup; a real deployment needs a public ceremony.",
    "**Network.** Programs trust each other on localhost; no TLS or request signing yet.",
    "**Invoice number.** The IRN is computed as the IRP describes it; live use takes the IRP's own.",
    "**Averaging.** One lot may sit below the plant average if the year-close proof still holds.",
    "**Rounding.** The process rule floors carbon at 4 decimals: under 0.0001 t/t per step.",
    "**Physical swaps.** Nothing ties paperwork to the actual coil.",
], size=12.5, bullet=True, after=8)

# ================================================================= 16. SDG, feasibility
s = new_slide("SDG Fit, Feasibility and Scalability", (
    "SDG 9 is our track (target 9.4: upgrade industry for sustainability), SDG 13 second (target 13.2: integrate climate measures into policy). "
    "Honest limits: no partner firm has agreed yet; keys come from a single-party setup; programs trust each other on localhost. Pilot ask: one mill, one coater, one shipment."))
tb(s, X0, 1.1, 6.1, 1.15, [{"t": "SDG 9: Industry, Innovation and Infrastructure", "bold": True, "size": 15, "after": 4},
                          {"t": "A cleaner Indian plant's verified figure reaches the EU buyer through every firm (target 9.4).", "size": 12.5, "color": INK2}], anchor="m", outline=NAVY, inset=(0.15, 0.06, 0.15, 0.06))
tb(s, 6.83, 1.1, 6.1, 1.15, [{"t": "SDG 13: Climate Action", "bold": True, "size": 15, "after": 4},
                            {"t": "Connects India's CCTS and Green Steel Taxonomy to the EU CBAM declaration, lot by lot (target 13.2).", "size": 12.5, "color": INK2}], anchor="m", outline=NAVY, inset=(0.15, 0.06, 0.15, 0.06))
cols = [("Feasibility", ["No new portal: rides on the GST e-invoice firms already file", "One node per firm, on an ordinary laptop", "Pilot: one mill, one coater, one shipment"]),
        ("Scalability", ["256-byte proofs, checked in about 10 ms", "Registry keeps two tree leaves per lot", "Proving runs at each firm, in parallel"]),
        ("Sustainability", ["Cleaner plants get a lower CBAM bill", "Low-carbon tonnes cannot be counted twice", "Coaters get evidence worth EUR 140 to 181 a tonne"])]
for i, (h_, items) in enumerate(cols):
    x = X0 + i * 4.24
    head(s, x, 2.6, 4.05, h_)
    tb(s, x, 3.1, 4.05, 3.6, items, size=14.5, bullet=True, after=12)

# ================================================================= 17. Research output
s = new_slide("Research Output", (
    "Paper: IEEE conference format, 25 references, figures from the real gazette and measured runs; draft complete. Patent: software claims are hard to grant in India under Section 3(k), so the paper comes first and filing is the team's call. "
    "Prior art to distinguish: Man et al. prove one supplier-to-customer claim; Udokwu and Crass prove passport claims; Kiesel and Heiss chain generic process proofs. None conserve carbon across firms or end in a CBAM declaration."))
head(s, X0, 1.05, 6.0, "Deliverables")
table(s, X0, 1.55, [1.8, 4.2], [
    ["Item", "State"],
    ["Paper", "IEEE conference format, 25 references; draft complete"],
    ["Final report", "RVCE template, 38 pages"],
    ["Poster", "Sustain X template, front and reverse"],
    ["Deck and demo", "this deck; 84 s recorded demo; run sheet"],
    ["Code", "public repository, 29 of 29 system test"],
], size=12.5, hsize=12.5, rowh=0.7)
head(s, 6.75, 1.05, 6.18, "Patent readiness")
tb(s, 6.75, 1.52, 6.18, 1.6, "**Draft claim:** zero-knowledge carbon carried lot by lot on the e-invoice, ending in a checkable CBAM declaration, as one method. "
   "Software claims are hard to grant in India (Section 3(k)), so the paper comes first; filing is the team's call.", size=14, line=1.05)
head(s, 6.75, 3.65, 6.18, "Our contribution over prior art")
tb(s, 6.75, 4.13, 6.18, 2.7, ["Tonnes and carbon **conserved across firms**", "**Double use** stopped with spent tags", "Ends in a **CBAM declaration** proof", "Measured on India's **239 plants and 6 coaters**"], size=14, bullet=True, after=8)

# ================================================================= 18. Conclusion & Future Work
s = new_slide("Conclusion & Future Work", (
    "Close on the ask: a pilot with one mill, one coater and one shipment. State the limits before they are asked: a proof shows a figure traces to a verified plant figure, not that the plant figure is true, and the EU's accredited verifier is still needed. "
    "SatProof is early work, not a result of this system: monthly furnace heat from Sentinel-2 correlated 0.76 (Spearman) with official hot-metal output at RINL Vizag over 24 months, and hot pixels fell from 33 to 19 when JSW Dolvi shut a blast furnace in May 2024."))
head(s, X0, 1.05, 6.1, "Conclusion")
tb(s, X0, 1.55, 6.1, 5.2, [
    "A verified Indian plant figure **can reach the EU declaration** through every firm without any firm opening its books.",
    "Each step is a **256-byte proof** checked in about 10 ms; a cheat has no proof, and a second use hits a spent tag.",
    "**29 of 29** system checks pass, with **102 cheats** stopped and three crashes survived.",
    "On one shipment the proven figure cuts CBAM from **EUR 245 to 65 per tonne**.",
    "The honest limit: the proof shows the figure traces to the verified plant figure, not that the plant figure is true.",
], size=14.5, bullet=True, after=12)
head(s, 6.83, 1.05, 6.1, "Future work")
tb(s, 6.83, 1.55, 6.1, 5.2, [
    "**Pilot:** nodes at three real firms reading their own e-invoice exports, then one real shipment.",
    "**Trust:** a public setup ceremony for the proving keys; TLS and signed requests between programs.",
    "**Live invoices:** take the IRN from the e-invoice portal instead of computing it.",
    "**SatProof:** monthly furnace heat from Sentinel-2 to show unrecorded output within months, not at year close (Spearman 0.76 at RINL Vizag).",
    "**Other sectors:** cement and aluminium on the same ledger.",
], size=14.5, bullet=True, after=12)

# ================================================================= 19. Thank you
s = prs.slides.add_slide(layout)
for sh in list(s.shapes._spTree):
    if sh.tag in (qn("p:sp"), qn("p:pic")): s.shapes._spTree.remove(sh)
tb(s, 1.0, 2.3, 11.33, 1.2, "Thank You", size=48, bold=True, color=RED, align="c", anchor="m", after=0)
tb(s, 1.0, 3.6, 11.33, 0.8, "Questions are welcome", size=24, color=NAVY, align="c", anchor="m", after=0)
tb(s, 1.0, 4.6, 11.33, 0.6, "github.com/TheClazer/e_ledger", size=16, color=INK2, align="c", anchor="m", after=0)
add_num(s)
s.notes_slide.notes_text_frame.text = "Pause, then take questions. Backup material is in the speaker notes of slides 7 to 9 and 13 to 15."

prs.save(out)
print("wrote", out, len(prs.slides._sldIdLst), "slides")
