"""Fill the Phase-III review deck (StarLedger_PhaseIII.pptx template: RVCE frame, same slides and shapes)
with the E-Ledger content and measured numbers. Every shape keeps its position, size and font; only text,
the slide-2 figure, the slide-7 chart data and the speaker notes change.
Usage: unzip deck/template_PhaseIII.pptx into a folder, then
  python deck/fill_deck.py <folder>  and  python deck/zipdir.py <folder> deck/E-Ledger_PhaseIII.pptx"""
import os, re, sys, io
from lxml import etree

A = "{http://schemas.openxmlformats.org/drawingml/2006/main}"
P = "{http://schemas.openxmlformats.org/presentationml/2006/main}"
C = "{http://schemas.openxmlformats.org/drawingml/2006/chart}"
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
U = sys.argv[1]

# (shape name, paragraph index within that shape) -> new text; a list fills a multi-run paragraph run by run
TEXT = {
 1: {("Project name", 0): "E-Ledger",
     ("Tagline", 0): "Product carbon proven from the steel mill to the EU CBAM declaration, without opening any firm's books"},
 2: {("Problem headline", 0): "India's verified plant carbon rarely reaches the EU declaration",
     ("Stat 5-star number", 0): "EUR 254/t",
     ("Stat 5-star label", 0): "CBAM in 2026 on India's default for hot-rolled coil: 4.28 t CO2/t plus a 10% mark-up",
     ("Stat JSW number", 0): "232 of 239",
     ("Stat JSW label", 0): "Indian iron-making units whose verified figure beats that default (CCTS gazette)",
     ("Stat gap number", 0): "EUR 140 to 181",
     ("Stat gap label", 0): "lost per tonne by coaters that buy coil and cannot carry the mill's figure (2026)",
     ("Figure caption", 0): "CBAM saving per tonne of hot-rolled coil, proven plant figure against India's default, 2026: output-weighted "
                            "EUR 165/t (EUR 229.5/t in 2030); 7 units do better on the default. Sources: CCTS draft G.S.R. 517(E), "
                            "26 Jun 2026; EU Implementing Regulations 2025/2620 and 2025/2621."},
 3: {("Mill head", 0): "Mill node (AM/NS Hazira)",
     ("Mill body", 0): "Draws lots from its verified plant pool",
     ("Processor head", 0): "Coater node (Uttam Galva)",
     ("Processor body", 0): "Galvanises bought coil, proves its step",
     ("Buyer head", 0): "EU importer",
     ("Buyer body", 0): "Checks the file, pays CBAM on it",
     ("Flow label 1", 0): "coil + e-invoice",
     ("Flow label 2", 0): "GI coil + file",
     ("IRP head", 0): "GST e-invoice and bridge (the invoice exists today)",
     ("IRP body", 0): "The firm's ERP writes the e-invoice; the bridge checks the GSTIN and has the node prove the sale against the invoice hash.",
     ("Registry head", 0): "Public registry",
     ("Registry body", 0): "Checks every Groth16 proof (about 40 ms) and keeps only hashes, spent tags and tree roots. Decides one submission "
                           "at a time, logs each decision to disk and replays the log after a crash.",
     ("Check head", 0): "EU checker",
     ("Check body", 0): "Checks the proof, that the file's figures are the proved ones, the shipping bill, and one registry record. "
                        "Sees only CN code, tonnes, intensity and shipping bill.",
     ("Flow label 3", 0): "proof + record",
     ("Inputs line", 0): ["Inputs: ", "CCTS gazette G.S.R. 517(E), 255 units   |   NISST register, 92 certificates   |   EU CBAM defaults and benchmarks"]},
 4: {("Text 1", 1): "Proof Workflow",
     ("Step title 1", 0): "Mill issues a lot",
     ("Step text 1", 0): "Proof: within the plant's verified pool, at its registered intensity.",
     ("Step title 2", 0): "Sale on the e-invoice",
     ("Step text 2", 0): "Proof binds tonnes, carbon and the buyer's key to the invoice hash.",
     ("Step title 3", 0): "Coater processes",
     ("Step text 3", 0): "Own verified emissions + 1.05 x bought coil. Rounding only goes up.",
     ("Step title 4", 0): "Export declaration",
     ("Step text 4", 0): "Declared intensity at least the carried carbon. The lot is spent.",
     ("Sees heading", 0): "What the registry keeps",
     ("Sees list", 0): "Hashes, spent tags and tree roots only: no names, GSTINs, prices or tonnes",
     ("Sees list", 1): "A 256-byte proof per step, checked in about 10 ms",
     ("Refusal heading", 0): "What stops a cheat",
     ("Refusal list", 0): "A broken rule has no proof: the circuit cannot be satisfied",
     ("Refusal list", 1): "A second use of a lot hits its spent tag at the registry"},
 5: {("Module name 1", 0): "circuits/",
     ("Module role 1", 0): "6 proof rules: issue, step, transfer, claim, close, declare",
     ("Module name 2", 0): "registry/",
     ("Module role 2", 0): "checks proofs; keeps hashes, spent tags and roots",
     ("Module name 3", 0): "node/",
     ("Module role 3", 0): "one per firm: private book, outbox, deliveries",
     ("Module name 4", 0): "bridge/",
     ("Module role 4", 0): "GST e-invoice JSON to a proved sale",
     ("Module name 5", 0): "planner/",
     ("Module role 5", 0): "HiGHS coil planner: proven coil vs the default",
     ("Module name 6", 0): "eu-checker/",
     ("Module role 6", 0): "the importer's check of a declaration file",
     ("Terminal text", 0): "$ node tests/system_test.mjs",
     ("Terminal text", 1): "PASS  Planner picks proven coil, Rs 157.6 lakh below",
     ("Terminal text", 2): "PASS  Coil reached the coater's book in 1.5 s",
     ("Terminal text", 3): "PASS  Coater galvanised 1,000 t GI at 2.5748",
     ("Terminal text", 4): "PASS  EU checker: green tick, CN 7210 at 2.58",
     ("Terminal text", 5): "$ edit declaredIntensity to 1.5, check again",
     ("Terminal text", 6): "PASS  Same lot declared twice: Already spent",
     ("Terminal text", 7): "REFUSED  edited file: red cross at the EU",
     ("Terminal text", 8): "PASS  Registry killed: log replayed in 677 ms",
     ("Terminal text", 9): "29 passed, 0 failed",
     ("Terminal caption", 0): "The coater's screen: plan and buy with proven quotes, live rail on the right (React, ui/src)"},
 6: {("Result 1 number", 0): "29 of 29",
     ("Result 1 label", 0): "system checks pass: separate programs, cheats and three crashes",
     ("Result 2 number", 0): "102 / 0",
     ("Result 2 label", 0): "cheat attempts over 18 types, plus 4 at the declaration; none got through",
     ("Result 3 number", 0): "256 B, 10 ms",
     ("Result 3 label", 0): "per proof: size and check time; 0.5 to 1.6 s to make on the firm's machine",
     ("Result 4 number", 0): "1.5 s",
     ("Result 4 label", 0): "from a dropped e-invoice file to the lot in the buyer's book",
     ("Result 5 number", 0): "677 ms",
     ("Result 5 label", 0): "registry killed: 11 entries replayed, queued proofs went through",
     ("Result 6 number", 0): "0 records",
     ("Result 6 label", 0): "names, GSTINs, prices or tonnes in the registry log",
     ("Reproduce line", 0): "Every number reruns with node tests/system_test.mjs; the measured values are in results/."},
 7: {("Text 1", 1): "CBAM Impact on Indian Steel",
     ("Impact 1 number", 0): "232 of 239",
     ("Impact 1 label", 0): "iron-making units where a proven figure beats India's default (2026); EUR 165/t output-weighted",
     ("Impact 2 number", 0): "EUR 140 to 181",
     ("Impact 2 label", 0): "less CBAM per tonne for a coater's EU buyer when the mill's figure is carried (2026)",
     ("Impact 3 number", 0): "EUR 179,714",
     ("Impact 3 label", 0): "saved on one 1,000 t GI coil shipment in the system test: EUR 65.4/t against 245.1/t"},
 8: {("Demo step 1", 0): "Plan and buy",
     ("Demo detail 1", 0): "Proven quotes; the planner buys proven coil, Rs 158 lakh cheaper.",
     ("Demo step 2", 0): "Galvanise and declare",
     ("Demo detail 2", 0): "Step and export proofs made on the coater's own machine.",
     ("Demo step 3", 0): "EU check",
     ("Demo detail 3", 0): "Four checks pass: EUR 65/t, not 245/t. Edited file: red cross.",
     ("Demo step 4", 0): "Cheat",
     ("Demo detail 4", 0): "Same lot declared twice: refused, already spent.",
     ("Demo step 5", 0): "Crash",
     ("Demo detail 5", 0): "Registry killed: the coater keeps proving; restart drains the queue."},
 9: {("SDG point 9", 0): "Lets a cleaner Indian plant's verified figure reach the EU buyer through every firm (target 9.4)",
     ("SDG point 13", 0): "Connects India's CCTS and Green Steel Taxonomy to the EU CBAM declaration, lot by lot (target 13.2)",
     ("Feas list 1", 0): "No new portal: rides on the GST e-invoice firms already file",
     ("Feas list 1", 1): "One node per firm, on an ordinary laptop",
     ("Feas list 1", 2): "Pilot: one mill, one coater, one shipment",
     ("Feas list 2", 0): "256-byte proofs, checked in about 10 ms",
     ("Feas list 2", 1): "The registry keeps hashes only: two tree leaves per lot",
     ("Feas list 2", 2): "Proving runs at each firm, in parallel",
     ("Feas list 3", 0): "Cleaner plants get a lower CBAM bill",
     ("Feas list 3", 1): "Low-carbon tonnes cannot be counted twice",
     ("Feas list 3", 2): "Coaters get CBAM evidence worth EUR 140 to 181 a tonne"},
 10: {("Paper title", 0): "E-Ledger: Zero-Knowledge Proven Product Carbon",
      ("Paper detail", 0): "IEEE conference format, 25 references, figures from the real gazette and measured runs. Draft complete; target journals listed in the report.",
      ("Patent detail", 0): "Zero-knowledge carbon carried lot by lot on the e-invoice, ending in a checkable CBAM declaration, as one method. "
                            "Software claims are hard to grant in India (Section 3(k)), so the paper comes first; filing is the team's call.",
      ("Prior list", 0): "ZK emissions claims, one supplier to one customer (Man et al., 2025)",
      ("Prior list", 1): "ZK proofs for digital product passports (Udokwu and Craß, 2026)",
      ("Prior list", 2): "Chained ZK proofs of business processes (Kiesel and Heiss, 2025)",
      ("Prior list", 3): "E-liability accounting (Kaplan and Ramanna, 2021)",
      ("Ours list", 0): "Tonnes and carbon conserved across firms",
      ("Ours list", 1): "Double use stopped with spent tags",
      ("Ours list", 2): "Ends in a CBAM declaration proof",
      ("Ours list", 3): "Measured on India's 239 plants and 6 coaters"},
 11: {("Conclusion text 1", 0): "A verified Indian plant figure rarely reaches the EU declaration; processors understate or pay the default.",
      ("Conclusion text 2", 0): "Each firm proves its step with a zero-knowledge proof; the registry keeps only hashes.",
      ("Conclusion text 3", 0): "29 of 29 system checks, 102 cheats stopped, 256-byte proofs checked in 10 ms.",
      ("Conclusion text 4", 0): "Nodes at three real firms reading their own e-invoice exports, then one real shipment.",
      ("Next list", 0): "A public setup ceremony for the proving keys",
      ("Next list", 1): "Cement and aluminium on the same ledger"},
}

NOTES = {
 1: "Open with the one line: E-Ledger carries a steel lot's carbon from a verified plant to the EU CBAM declaration, and every step is proven without any firm opening its books. Introduce the team in one breath.",
 2: "CBAM charges the EU importer on embedded carbon from 2026. Without verified data the importer pays on India's default, 4.28 t/t plus a mark-up, which is above the real figure at 232 of 239 plants (results/rerate.json). Steel reaches the EU through mills, coaters and traders that will not share their books, so the verified figure rarely arrives. Coaters that buy coil either understate or pay the default.",
 3: "Each firm runs its own node and proves on its own machine. The bridge turns the ERP's GST e-invoice into a proved sale. The registry only checks proofs and stores hashes and spent tags; it never sees names, prices or tonnes. The EU checker verifies the exporter's declaration file against the registry.",
 4: "Four steps, four proof rules (plus green claim and year close). Say: a cheat is not caught after the fact, it simply cannot produce a proof; a double sale is stopped by the spent tag.",
 5: "The screenshot is the coater's node (React, molten-steel palette). Every screen has a 'How this screen works' button that animates through its controls. Six programs, each its own process, talking over HTTP or a folder. Lines from tests/system_test.mjs, shortened; the full run is in results/system_test.json (29 of 29) and results/system_test.windows.json.",
 6: "All numbers from the system test and the benchmark scripts. Proof times from a 4 vCPU cloud container. Registry check is about 40 ms in the full system, 10 ms in the bench.",
 7: "Chart: CBAM euros per tonne, India default against the proven figure. HR coil values are output-weighted over 239 plants (2026 and 2030); GI coil is the coater case (EUR 245.1 vs 65.4 in the system test). Direct share 0.9 assumed.",
 8: "The video on the right is the 84-second recorded demo (demo/E-Ledger_demo.mp4); click it to play if the live demo cannot run. Run sheet in demo/DEMO.md. Step 3 is the key moment: let a judge edit the number in the file and drop it again.",
 9: "SDG 9 is our track, SDG 13 second. Honest limits: no partner has agreed yet; the keys come from a single-party setup; programs trust each other on localhost.",
 10: "Paper in docs/paper (IEEE conference format). Prior art to distinguish: Man et al. prove one supplier-to-customer claim; Udokwu and Craß prove passport claims; Kiesel and Heiss chain process proofs. None conserve carbon across firms or end in a CBAM declaration.",
 11: "Close on the ask: a pilot with one mill, one coater and one shipment. Limits before they are asked: a proof shows a figure traces to a verified plant figure, not that the plant figure is true; the EU's accredited verifier is still needed.",
 12: "Pause, then take questions.",
}

parser = etree.XMLParser(remove_blank_text=False)
def set_para(p, value):
    runs = p.findall(A + "r")
    vals = value if isinstance(value, list) else [value]
    for i, r in enumerate(runs):
        r.find(A + "t").text = vals[i] if i < len(vals) else ""
    if len(vals) > len(runs): raise ValueError(f"more parts than runs: {value!r}")

for n, changes in TEXT.items():
    path = os.path.join(U, "ppt", "slides", f"slide{n}.xml")
    tree = etree.parse(path, parser)
    seen = {}
    done = set()
    for sp in tree.iter(P + "sp"):
        name = sp.find(f".//{P}cNvPr").get("name")
        for p in sp.iter(A + "p"):
            if not "".join(r.findtext(A + "t") or "" for r in p.findall(A + "r")).strip(): continue
            k = (name, seen.get(name, 0)); seen[name] = k[1] + 1
            if k in changes: set_para(p, changes[k]); done.add(k)
    missing = set(changes) - done
    assert not missing, (n, missing)
    tree.write(path, xml_declaration=True, encoding="UTF-8", standalone=True)

# speaker notes: first non-empty body paragraph gets the new text, the rest are removed
for n, text in NOTES.items():
    path = os.path.join(U, "ppt", "notesSlides", f"notesSlide{n}.xml")
    tree = etree.parse(path, parser)
    for sp in tree.iter(P + "sp"):
        ph = sp.find(f".//{P}ph")
        if ph is None or ph.get("type") != "body": continue
        body = sp.find(f".//{P}txBody")
        paras = body.findall(A + "p")
        first = next(p for p in paras if p.findall(A + "r"))
        set_para(first, [text] + [""] * (len(first.findall(A + "r")) - 1))
        for p in paras:
            if p is not first: body.remove(p)
    tree.write(path, xml_declaration=True, encoding="UTF-8", standalone=True)

# slide 2 figure: the CBAM saving per plant, same box width, height from the image
from PIL import Image
fig = os.path.join(ROOT, "docs", "figures", "fig2_cbam_mills.png")
rel = open(os.path.join(U, "ppt", "slides", "_rels", "slide2.xml.rels"), encoding="utf-8").read()
media = re.search(r'Target="\.\./media/([^"]+)"', rel).group(1)
Image.open(fig).save(os.path.join(U, "ppt", "media", media))
s2 = os.path.join(U, "ppt", "slides", "slide2.xml"); tree = etree.parse(s2, parser)
for pic in tree.iter(P + "pic"):
    ext = pic.find(f".//{A}ext"); w, h = Image.open(fig).size
    ext.set("cy", str(int(int(ext.get("cx")) * h / w)))
    pic.find(f".//{P}cNvPr").set("descr", "CBAM saving per tonne, proven plant figure against India's default, 2026, 239 units")
tree.write(s2, xml_declaration=True, encoding="UTF-8", standalone=True)

# slide 7 chart: CBAM EUR per tonne, India's default against the proven figure
CATS = ["HR coil, 2026", "HR coil, 2030", "GI coil, 2026", "GI coil, demo run"]
SERIES = [("India default value", [254.0, 365.9, 245.1, 245.1]),
          ("Proven figure on E-Ledger", [89.0, 136.4, 65.4, 43.0])]
cpath = os.path.join(U, "ppt", "charts", "chart1.xml"); x = open(cpath, encoding="utf-8").read()
x = x.replace("Mt of steel a year by star, 255 units", "CBAM EUR per tonne: India's default vs the proven figure")
sers = re.findall(r"<c:ser>.*?</c:ser>", x, re.S); assert len(sers) == 2
for ser, (name, vals) in zip(sers, SERIES):
    new = re.sub(r"(<c:tx>.*?<c:v>)[^<]*(</c:v>)", lambda m: m.group(1) + name + m.group(2), ser, count=1, flags=re.S)
    cat = re.search(r"<c:cat>.*?</c:cat>", new, re.S).group(0)
    pts = iter(CATS); cat2 = re.sub(r"<c:v>[^<]*</c:v>", lambda m: f"<c:v>{next(pts)}</c:v>", cat)
    new = new.replace(cat, cat2)
    val = re.search(r"<c:val>.*?</c:val>", new, re.S).group(0)
    it = iter(vals); val2 = re.sub(r"<c:v>[^<]*</c:v>", lambda m: f"<c:v>{next(it)}</c:v>", val)
    new = new.replace(val, val2)
    x = x.replace(ser, new)
open(cpath, "w", encoding="utf-8").write(x)
from openpyxl import load_workbook
xl = os.path.join(U, "ppt", "embeddings", "Microsoft_Excel_Worksheet1.xlsx"); wb = load_workbook(xl); ws = wb.active
ws["B1"], ws["C1"] = SERIES[0][0], SERIES[1][0]
for i, c in enumerate(CATS):
    ws.cell(i + 2, 1, c); ws.cell(i + 2, 2, SERIES[0][1][i]); ws.cell(i + 2, 3, SERIES[1][1][i])
wb.save(xl)
print("filled", U)
