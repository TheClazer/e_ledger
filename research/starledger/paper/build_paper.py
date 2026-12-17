"""Build starledger_paper.tex (IEEEtran, compile on Overleaf) and starledger_paper.pdf (reportlab draft render)."""
import os, re
import content as C

def _renumber():
    order = []
    texts = [C.ABSTRACT] + [b[1] for b in C.SECTIONS if b[0] in ("p",)] + [b[2] for b in C.SECTIONS if b[0] == "fig"]
    for t in texts:
        for m in re.finditer(r"\[(\d+)(?=[\],])", t):
            n = int(m.group(1))
            if n not in order: order.append(n)
    unused = [i for i in range(1, len(C.REFS) + 1) if i not in order]
    if unused: print("WARNING unused refs:", unused)
    new = {old: i + 1 for i, old in enumerate(order)}
    f = lambda t: re.sub(r"\[(\d+)(?=[\],])", lambda m: "[" + str(new[int(m.group(1))]), t)
    C.ABSTRACT = f(C.ABSTRACT)
    C.SECTIONS[:] = [(b[0], f(b[1])) + tuple(b[2:]) if b[0] == "p" else ((b[0], b[1], f(b[2])) if b[0] == "fig" else b) for b in C.SECTIONS]
    C.REFS[:] = [C.REFS[o - 1] for o in order]
_renumber()

ESC = {"&": r"\&", "%": r"\%", "$": r"\$", "#": r"\#", "_": r"\_", "{": r"\{", "}": r"\}"}
def tex(s):
    s = "".join(ESC.get(ch, ch) for ch in s)
    s = s.replace("tCO2e", "tCO$_2$e").replace("CO2", "CO$_2$")
    s = re.sub(r'"([^"]+)"', r"``\1''", s)
    s = re.sub(r"\b([a-zA-Z])\\_([a-z]+)\b", lambda m: "$" + m.group(1) + "_{" + (m.group(2) if len(m.group(2)) == 1 else r"\mathrm{" + m.group(2) + "}") + "}$", s)
    return s

def build_tex(path):
    L = [r"\documentclass[conference]{IEEEtran}", r"\usepackage{graphicx,amsmath,amssymb,booktabs}", r"\usepackage[hidelinks]{hyperref}",
         r"\begin{document}", r"\title{" + tex(C.TITLE) + "}",
         r"\author{\IEEEauthorblockN{" + tex(C.AUTHORS[0]) + r"}\IEEEauthorblockA{" + tex(C.AUTHORS[1]) + "}}",
         r"\maketitle", r"\begin{abstract}" + tex(C.ABSTRACT) + r"\end{abstract}",
         r"\begin{IEEEkeywords}" + tex(C.KEYWORDS) + r"\end{IEEEkeywords}"]
    for b in C.SECTIONS:
        k = b[0]
        if k == "h1": L.append(r"\section{" + tex(b[1]) + "}")
        elif k == "h2": L.append(r"\subsection{" + tex(b[1]) + "}")
        elif k == "p": L.append(tex(b[1]) + "\n")
        elif k == "eq": L.append(r"\begin{equation}" + b[1] + r"\end{equation}")
        elif k == "fig":
            L.append(r"\begin{figure}[t]\centering\includegraphics[width=\columnwidth]{figures/" + os.path.basename(b[1]) + r"}\caption{" + tex(b[2]) + r"}\end{figure}")
        elif k == "table":
            _, cap, head, rows = b
            L.append(r"\begin{table}[t]\centering\caption{" + tex(cap) + r"}\scriptsize\setlength{\tabcolsep}{3pt}\begin{tabular}{" + "l" * len(head) + r"}\toprule")
            L.append(" & ".join(tex(h) for h in head) + r" \\ \midrule")
            for r in rows: L.append(" & ".join(tex(str(x)) for x in r) + r" \\")
            L.append(r"\bottomrule\end{tabular}\end{table}")
    L.append(r"\begin{thebibliography}{99}")
    for i, r in enumerate(C.REFS, 1): L.append(r"\bibitem{r" + str(i) + "} " + tex(r))
    L += [r"\end{thebibliography}", r"\end{document}"]
    open(path, "w").write("\n".join(L))


def build_pdf(path):
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.units import mm
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib.enums import TA_JUSTIFY, TA_CENTER
    from reportlab.platypus import (BaseDocTemplate, Frame, PageTemplate, Paragraph, Spacer, Image, Table, TableStyle,
                                    FrameBreak, NextPageTemplate, KeepTogether)
    from reportlab.lib import colors
    W, H = A4; m = 16 * mm; gap = 6 * mm; colw = (W - 2 * m - gap) / 2
    body = ParagraphStyle("b", fontName="Times-Roman", fontSize=9.2, leading=11, alignment=TA_JUSTIFY, spaceAfter=4)
    h1 = ParagraphStyle("h1", fontName="Times-Roman", fontSize=9.5, leading=12, alignment=TA_CENTER, spaceBefore=6, spaceAfter=3)
    h2 = ParagraphStyle("h2", fontName="Times-Italic", fontSize=9.2, leading=11, spaceBefore=3, spaceAfter=2)
    cap = ParagraphStyle("c", fontName="Times-Roman", fontSize=7.8, leading=9, alignment=TA_CENTER, spaceAfter=6)
    eq = ParagraphStyle("e", fontName="Times-Italic", fontSize=8.6, leading=11, alignment=TA_CENTER, spaceAfter=4, spaceBefore=2)
    ref = ParagraphStyle("r", fontName="Times-Roman", fontSize=7.6, leading=9, leftIndent=12, firstLineIndent=-12, spaceAfter=2)
    title = ParagraphStyle("t", fontName="Times-Roman", fontSize=17, leading=20, alignment=TA_CENTER, spaceAfter=6)
    auth = ParagraphStyle("a", fontName="Times-Roman", fontSize=9.5, leading=12, alignment=TA_CENTER)
    abs_ = ParagraphStyle("ab", fontName="Times-Bold", fontSize=8.8, leading=10.5, alignment=TA_JUSTIFY, spaceAfter=4)
    esc = lambda s: re.sub(r"\b([a-zA-Z])_([a-z]+)\b", r"<i>\1</i><sub>\2</sub>", s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("CO2", "CO<sub>2</sub>"))
    doc = BaseDocTemplate(path, pagesize=A4, leftMargin=m, rightMargin=m, topMargin=m, bottomMargin=m,
                          title=C.TITLE, author="StarLedger team, RVCE")
    top_h = 62 * mm
    first = [Frame(m, H - m - top_h, W - 2 * m, top_h, id="top"),
             Frame(m, m, colw, H - 2 * m - top_h, id="l1"), Frame(m + colw + gap, m, colw, H - 2 * m - top_h, id="r1")]
    later = [Frame(m, m, colw, H - 2 * m, id="l"), Frame(m + colw + gap, m, colw, H - 2 * m, id="r")]
    def footer(c, d):
        c.setFont("Times-Roman", 8); c.drawCentredString(W / 2, 8 * mm, str(d.page))
    doc.addPageTemplates([PageTemplate("first", first, onPage=footer), PageTemplate("later", later, onPage=footer)])
    st = [Paragraph(esc(C.TITLE), title), Paragraph(esc(C.AUTHORS[0]), auth), Paragraph("<i>" + esc(C.AUTHORS[1]) + "</i>", auth),
          NextPageTemplate("later"), FrameBreak(),
          Paragraph("<i>Abstract</i>. " + esc(C.ABSTRACT), abs_), Paragraph("<b><i>Index Terms</i></b>. " + esc(C.KEYWORDS), abs_)]
    sec = 0; sub = 0; nfig = 0; ntab = 0; neq = 0
    roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"]
    for b in C.SECTIONS:
        k = b[0]
        if k == "h1":
            sec += 1; sub = 0; st.append(Paragraph(f"{roman[sec-1]}. {esc(b[1]).upper()}", h1))
        elif k == "h2":
            sub += 1; st.append(Paragraph(f"{chr(64+sub)}. {esc(b[1])}", h2))
        elif k == "p": st.append(Paragraph(esc(b[1]), body))
        elif k == "eq":
            neq += 1; st.append(Paragraph(esc(b[2]) + f"&nbsp;&nbsp;&nbsp;({neq})", eq))
        elif k == "fig":
            nfig += 1
            from reportlab.lib.utils import ImageReader
            iw, ih = ImageReader(os.path.join(os.path.dirname(path), b[1])).getSize()
            img = Image(os.path.join(os.path.dirname(path), b[1]), width=colw, height=colw * ih / iw)
            st.append(KeepTogether([img, Paragraph(f"Fig. {nfig}. {esc(b[2])}", cap)]))
        elif k == "table":
            ntab += 1; _, c, head, rows = b
            data = [head] + rows
            t = Table(data, repeatRows=1, hAlign="CENTER")
            t.setStyle(TableStyle([("FONT", (0, 0), (-1, -1), "Times-Roman", 6.8), ("FONT", (0, 0), (-1, 0), "Times-Bold", 6.8),
                                   ("LINEABOVE", (0, 0), (-1, 0), 0.6, colors.black), ("LINEBELOW", (0, 0), (-1, 0), 0.4, colors.black),
                                   ("LINEBELOW", (0, -1), (-1, -1), 0.6, colors.black), ("TOPPADDING", (0, 0), (-1, -1), 1),
                                   ("BOTTOMPADDING", (0, 0), (-1, -1), 1), ("LEFTPADDING", (0, 0), (-1, -1), 2), ("RIGHTPADDING", (0, 0), (-1, -1), 2)]))
            st.append(KeepTogether([Paragraph(f"TABLE {roman[ntab-1]}<br/>{esc(c).upper()}", cap), t, Spacer(1, 6)]))
    st.append(Paragraph("REFERENCES", h1))
    for i, r in enumerate(C.REFS, 1): st.append(Paragraph(f"[{i}] {esc(r)}", ref))
    doc.build(st)


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    os.makedirs(os.path.join(here, "figures"), exist_ok=True)
    import shutil
    for f in os.listdir(os.path.join(here, "..", "figures")):
        shutil.copy(os.path.join(here, "..", "figures", f), os.path.join(here, "figures", f))
    build_tex(os.path.join(here, "starledger_paper.tex"))
    build_pdf(os.path.join(here, "starledger_paper.pdf"))
    print("ok")
