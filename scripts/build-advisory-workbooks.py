"""Builds the two free workbooks linked from the resource studio.

    python3 scripts/build-advisory-workbooks.py

Needs openpyxl and LibreOffice. Every number in the examples comes from the fictional packs in lib/sessions/sample-packs.ts.
scripts/tests/resource-studio.test.mjs checks the formulas against the packs.
"""
import subprocess
import tempfile
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.properties import PageSetupProperties

OUT = Path(__file__).resolve().parent.parent / "public/downloads/advisory"
INK, SOFT, GREEN = "171915", "4E5149", "0B6B4D"
PAPER, INPUT, HEAD = (PatternFill("solid", fgColor=c) for c in ("F3EFE6", "FFFFFF", "E8E1D2"))
LEFT = Alignment(horizontal="left", vertical="top", wrap_text=True)
RULE = Border(bottom=Side(style="thin", color="D3CBB9"))
BOX = Border(*(Side(style="thin", color="75776C"),) * 4)
NOTE = "By Frank Riemer, frankx.ai/resources. Use it, change it and share it inside your company."


def sheet(book, title, widths, heading, lead, first=False):
    ws = book.active if first else book.create_sheet()
    ws.title = title
    ws.sheet_view.showGridLines = False
    ws.page_setup.orientation, ws.page_setup.paperSize = "landscape", ws.PAPERSIZE_A4
    ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 1, 1
    ws.sheet_properties.pageSetUpPr = PageSetupProperties(fitToPage=True)
    for col, width in zip("ABCDEFGH", widths):
        ws.column_dimensions[col].width = width
    ws["A1"], ws["A2"] = heading, lead
    ws["A1"].font = Font(name="Arial", size=18, bold=True, color=INK)
    ws["A2"].font = Font(name="Arial", size=11, color=SOFT)
    ws.row_dimensions[1].height = 30
    return ws


def header(ws, row, names):
    for i, name in enumerate(names, 1):
        c = ws.cell(row, i, name)
        c.font, c.fill, c.border = Font(name="Arial", size=11, bold=True, color=INK), HEAD, RULE
        c.alignment = Alignment(wrap_text=True, vertical="center")


def put(ws, ref, value, *, entry=False, strong=False, fmt=None):
    c = ws[ref]
    c.value = value
    c.font = Font(name="Arial", size=12 if strong else 11, bold=strong, color=GREEN if strong else INK)
    c.alignment = Alignment(wrap_text=True, vertical="top")
    if entry:
        c.fill, c.border = INPUT, BOX
    if fmt:
        c.number_format = fmt
    return c


def choices(ws, ref, options):
    dv = DataValidation(type="list", formula1=f'"{",".join(options)}"', allow_blank=True)
    ws.add_data_validation(dv)
    dv.add(ref)


def cases(ws, start, columns, rows=20):
    header(ws, start, columns)
    ws.freeze_panes = ws.cell(start + 1, 1)
    for i in range(rows):
        row = start + 1 + i
        ws.row_dimensions[row].height = 32
        put(ws, f"A{row}", i + 1)
        for col in "BCDEFGH"[: len(columns) - 1]:
            put(ws, f"{col}{row}", None, entry=True)


def payback(ws, usable, minutes):
    """Inputs in B5:B11, results from row 14. `usable` and `minutes` are values or formulas."""
    rows = [
        ("Tasks a month", 120, "Count last month."),
        ("Minutes for each task today", 25, "Time ten of them. People guess low."),
        ("Cost of one hour of that work", 45, "Salary plus costs, divided by hours worked."),
        ("Price of the build or licence, once", 15000, "The quote you have."),
        ("Running cost a month", 0, "Model calls, hosting, licence and support."),
        ("Share of results that are usable", usable, "The number everything hangs on."),
        ("Minutes to check one result", minutes, "You check all of them. That is how you find the good ones."),
    ]
    header(ws, 4, ["What you know", "Yours", "How to find it"])
    for i, (label, value, how) in enumerate(rows):
        r = 5 + i
        put(ws, f"A{r}", label)
        put(ws, f"B{r}", value, entry=True, fmt="0%" if r == 10 else "€#,##0" if r in (7, 8, 9) else "0").alignment = LEFT
        put(ws, f"C{r}", how)
    header(ws, 13, ["What it means", "Your case", "If the results are weaker"])
    put(ws, "A14", "Usable share and minutes to check")
    put(ws, "B14", '=TEXT(B10,"0%")&", "&TEXT(B11,"0")&" min"')
    put(ws, "C14", '=TEXT(C20,"0%")&", "&TEXT(C21,"0")&" min"')
    lines = [
        ("Hours saved a month", "=B5*(B10*B6-B11)/60", "=B5*(C20*B6-C21)/60", "0.0"),
        ("Money saved a month, after running cost", "=B15*B7-B9", "=C15*B7-B9", "€#,##0"),
        ("Months until it pays for itself", '=IF(B16>0,B8/B16,"Never")', '=IF(C16>0,B8/C16,"Never")', "0.0"),
    ]
    for i, (label, own, weak, fmt) in enumerate(lines):
        r = 15 + i
        put(ws, f"A{r}", label)
        put(ws, f"B{r}", own, strong=True, fmt=fmt).alignment = LEFT
        put(ws, f"C{r}", weak, strong=True, fmt=fmt).alignment = LEFT
    header(ws, 19, ["The weaker case, change it if you like", "", "Weaker"])
    put(ws, "A20", "Usable share")
    put(ws, "C20", "=MAX(B10-0.2,0)", entry=True, fmt="0%").alignment = LEFT
    put(ws, "A21", "Minutes to check")
    put(ws, "C21", "=B11*1.5", entry=True, fmt="0").alignment = LEFT
    ws.merge_cells("A23:C23")
    ws.merge_cells("A24:C24")
    put(ws, "A23", "If the two columns lead to different decisions, test before you pay.")
    put(ws, "A24", NOTE).font = Font(name="Arial", size=10, color=SOFT)


def decision():
    book = Workbook()
    ws = sheet(book, "1 Test", (7, 34, 34, 34, 16, 14, 30), "Test it on 20 real cases", "Take your last 20 in the order they came, so easy and hard ones keep their real mix. Remove names.", first=True)
    ws.merge_cells("A3:B3")
    put(ws, "A3", "Usable so far")
    put(ws, "C3", '=IF(COUNTA(E6:E25)=0,"Fill in column E",COUNTIF(E6:E25,"yes")&" of "&COUNTA(E6:E25))', strong=True)
    cases(ws, 5, ["Case", "What came in", "The answer you would accept", "What the tool gave", "Usable without a rewrite", "Minutes to check", "What went wrong"])
    choices(ws, "E6:E25", ["yes", "no"])
    ws = sheet(book, "2 Payback", (44, 18, 48), "Does it pay for itself?", "Fill in the white boxes. Results from sheet 1 replace the last two once you have tested.")
    payback(ws, "=IF(COUNTA('1 Test'!E6:E25)=0,0.6,COUNTIF('1 Test'!E6:E25,\"yes\")/COUNTA('1 Test'!E6:E25))", "=IF(COUNT('1 Test'!F6:F25)=0,8,AVERAGE('1 Test'!F6:F25))")
    ws = sheet(book, "3 Decision", (34, 70), "Write the decision down", "One page. The next person should understand it without you.")
    header(ws, 4, ["Part", "Yours"])
    for i, part in enumerate(["The decision, in one sentence", "Options we compared", "Options we ruled out, and why", "The weakest assumption", "What would change our mind", "Where it could hurt us", "We stop when", "Who decides, and by what date"]):
        put(ws, f"A{5 + i}", part)
        put(ws, f"B{5 + i}", None, entry=True)
        ws.row_dimensions[5 + i].height = 46
    ws = sheet(book, "Example", (44, 18, 48), "Example: a €15,000 quoting assistant", "Invented company. 120 quote requests a month, 25 minutes each.")
    payback(ws, 0.6, 8)
    book.save(OUT / "ai-decision-workbook.xlsx")


def career():
    book = Workbook()
    ws = sheet(book, "1 Plan", (12, 46, 46, 16), "30 days, one finished project", "Each week ends when somebody else can see that it is finished.", first=True)
    put(ws, "A3", "Hours")
    put(ws, "B3", 6, entry=True, fmt='0" a week"').alignment = Alignment(horizontal="left")
    header(ws, 5, ["Week", "Do", "Finished when", "Done"])
    for i, (do, done) in enumerate([
        ("Write 20 test cases with the answers you would accept", "Somebody else checked all 20 and you settled every disagreement"),
        ("Run what you have on all 20 and sort every failure by cause", "You can name the most common cause"),
        ("Fix that one cause. Add a check that fails if it comes back", "You break it on purpose and the check catches it"),
        ("Write one page on the option you rejected. Record five minutes", "One architect outside your company tried to find the hole"),
    ]):
        r = 6 + i
        ws.row_dimensions[r].height = 48
        put(ws, f"A{r}", f"Week {i + 1}")
        put(ws, f"B{r}", do, entry=True)
        put(ws, f"C{r}", done, entry=True)
        put(ws, f"D{r}", None, entry=True)
    choices(ws, "D6:D9", ["yes", "no"])
    ws.merge_cells("A11:D11")
    put(ws, "A11", NOTE).font = Font(name="Arial", size=10, color=SOFT)
    ws = sheet(book, "2 Test set", (7, 36, 36, 12, 12, 34), "Your 20 test cases", "Write them yourself. Leave out client data. Include three where the right answer is “I do not know”.")
    put(ws, "A3", "Passed")
    put(ws, "D3", '=IF(COUNTA(D6:D25)=0,"-",COUNTIF(D6:D25,"yes")&"/"&COUNTA(D6:D25))', strong=True)
    put(ws, "E3", '=IF(COUNTA(E6:E25)=0,"-",COUNTIF(E6:E25,"yes")&"/"&COUNTA(E6:E25))', strong=True)
    cases(ws, 5, ["Case", "Input", "The answer you would accept", "First run", "After the fix", "Cause of the failure"])
    choices(ws, "D6:E25", ["yes", "no"])
    ws = sheet(book, "3 One page", (34, 70), "The page an interviewer can read in two minutes", "Show the judgement. The code is one click away.")
    header(ws, 4, ["Part", "Yours"])
    for i, part in enumerate(["The problem, and who has it", "What you built", "Score before and after, on how many cases", "The option you rejected, and why", "What still fails", "What it costs for each finished task", "Link to the code and the test set"]):
        put(ws, f"A{5 + i}", part)
        put(ws, f"B{5 + i}", None, entry=True)
        ws.row_dimensions[5 + i].height = 46
    book.save(OUT / "applied-ai-30-day-workbook.xlsx")


OUT.mkdir(parents=True, exist_ok=True)
decision()
career()
# Store the results in the files. Protected View and phone previews show nothing for a formula without one.
with tempfile.TemporaryDirectory() as tmp:
    names = ["ai-decision-workbook.xlsx", "applied-ai-30-day-workbook.xlsx"]
    subprocess.run(["soffice", "--headless", "--convert-to", "xlsx", "--outdir", tmp, *(str(OUT / n) for n in names)], check=True, capture_output=True)
    for n in names:
        (OUT / n).write_bytes((Path(tmp) / n).read_bytes())
print("Two workbooks written to", OUT)
