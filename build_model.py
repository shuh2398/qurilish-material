# -*- coding: utf-8 -*-
"""Qurilish materiallari talab prognozi modeli — Qashqadaryo va qo'shni viloyatlar."""
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side, NamedStyle
from openpyxl.utils import get_column_letter

wb = Workbook()

# ---------- Uslublar ----------
TITLE = Font(name="Calibri", size=14, bold=True, color="FFFFFF")
HDR = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
BOLD = Font(name="Calibri", size=11, bold=True)
NORM = Font(name="Calibri", size=11)
NOTE = Font(name="Calibri", size=9, italic=True, color="666666")

FILL_TITLE = PatternFill("solid", fgColor="1F4E78")
FILL_HDR = PatternFill("solid", fgColor="2E75B6")
FILL_INPUT = PatternFill("solid", fgColor="FFF2CC")   # sariq = kiritiladigan
FILL_CALC = PatternFill("solid", fgColor="E2EFDA")    # yashil = hisoblanadi
FILL_TOTAL = PatternFill("solid", fgColor="D9E1F2")

thin = Side(style="thin", color="BFBFBF")
BORDER = Border(left=thin, right=thin, top=thin, bottom=thin)
CENTER = Alignment(horizontal="center", vertical="center", wrap_text=True)
LEFT = Alignment(horizontal="left", vertical="center", wrap_text=True)
RIGHT = Alignment(horizontal="right", vertical="center")

NUM = "#,##0"
NUM1 = "#,##0.0"
NUM2 = "#,##0.00"


def style_header_row(ws, row, cols, fill=FILL_HDR, font=HDR):
    for c in range(1, cols + 1):
        cell = ws.cell(row=row, column=c)
        cell.fill = fill
        cell.font = font
        cell.alignment = CENTER
        cell.border = BORDER


def box(ws, r1, c1, r2, c2):
    for r in range(r1, r2 + 1):
        for c in range(c1, c2 + 1):
            ws.cell(row=r, column=c).border = BORDER


def title(ws, text, span):
    ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=span)
    cell = ws.cell(row=1, column=1, value=text)
    cell.font = TITLE
    cell.fill = FILL_TITLE
    cell.alignment = Alignment(horizontal="left", vertical="center")
    ws.row_dimensions[1].height = 26


# ====================================================================
# 1) PARAMETRLAR (kiritiladigan asosiy raqamlar)
# ====================================================================
ws = wb.active
ws.title = "Parametrlar"
title(ws, "ASOSIY PARAMETRLAR (sariq kataklarni o'zgartiring)", 4)
ws.append([])
ws.append(["Ko'rsatkich", "Qiymat", "Birlik", "Izoh"])
style_header_row(ws, 3, 4)

params = [
    # (nom, qiymat, birlik, izoh, defined_name)
    ("Qashqadaryo aholisi", 3500000, "kishi", "taxminiy", "AHOLI"),
    ("Yiliga quriladigan uy-joy", 30000, "uy ekvivalenti", "xususiy + ko'p qavatli", "UYJOY_SONI"),
    ("O'rtacha uy-joy maydoni", 120, "m2", "bitta uy ekvivalenti", "UY_MAYDON"),
    ("Sement sarfi", 0.35, "t / m2", "norma", "N_SEMENT"),
    ("Devor materiali sarfi (g'isht/blok)", 130, "dona / m2", "norma", "N_GISHT"),
    ("Armatura sarfi", 0.027, "t / m2", "norma", "N_ARMATURA"),
    ("Qum-shag'al sarfi", 0.9, "m3 / m2", "norma", "N_QUM"),
    ("Qo'shni viloyatlar koeffitsienti", 0.50, "ulush", "kengaytirilgan bozor", "K_QOSHNI"),
    ("Sement narxi", 750000, "so'm / t", "o'rtacha", "P_SEMENT"),
    ("G'isht/blok narxi", 1200, "so'm / dona", "o'rtacha", "P_GISHT"),
    ("Armatura narxi", 8500000, "so'm / t", "o'rtacha", "P_ARMATURA"),
    ("Qum-shag'al narxi", 90000, "so'm / m3", "o'rtacha", "P_QUM"),
]
r = 4
for nom, val, birlik, izoh, dn in params:
    ws.cell(row=r, column=1, value=nom).font = NORM
    c = ws.cell(row=r, column=2, value=val)
    c.font = BOLD
    c.fill = FILL_INPUT
    c.alignment = RIGHT
    c.number_format = NUM2 if isinstance(val, float) else NUM
    ws.cell(row=r, column=3, value=birlik).font = NORM
    ws.cell(row=r, column=4, value=izoh).font = NOTE
    wb.defined_names.add.__self__  # no-op guard
    # defined name -> 'Parametrlar'!$B$r
    from openpyxl.workbook.defined_name import DefinedName
    wb.defined_names.add(DefinedName(dn, attr_text=f"Parametrlar!$B${r}"))
    r += 1
box(ws, 3, 1, r - 1, 4)
ws.cell(row=r + 1, column=1, value="Izoh: sariq kataklar — kiritiladigan; boshqa varaqlardagi yashil kataklar shu yerdan hisoblanadi.").font = NOTE

ws.column_dimensions["A"].width = 38
ws.column_dimensions["B"].width = 16
ws.column_dimensions["C"].width = 16
ws.column_dimensions["D"].width = 26


# ====================================================================
# 2) UY-JOY QURILISHI TALABI
# ====================================================================
ws2 = wb.create_sheet("Uy-joy talabi")
title(ws2, "UY-JOY QURILISHI — YILLIK MATERIAL TALABI", 5)
ws2.append([])
ws2.append(["Material", "Norma", "Birlik (norma)", "Yillik hajm", "Yillik qiymat (so'm)"])
style_header_row(ws2, 3, 5)

# umumiy m2 = UYJOY_SONI * UY_MAYDON
total_m2_formula = "(UYJOY_SONI*UY_MAYDON)"
rows = [
    ("Sement", "=N_SEMENT", "t/m2", f"=N_SEMENT*{total_m2_formula}", "=D4*P_SEMENT", NUM, NUM, NUM),
    ("Devor materiali (g'isht/blok)", "=N_GISHT", "dona/m2", f"=N_GISHT*{total_m2_formula}", "=D5*P_GISHT", NUM, NUM, NUM),
    ("Armatura", "=N_ARMATURA", "t/m2", f"=N_ARMATURA*{total_m2_formula}", "=D6*P_ARMATURA", NUM2, NUM, NUM),
    ("Qum-shag'al", "=N_QUM", "m3/m2", f"=N_QUM*{total_m2_formula}", "=D7*P_QUM", NUM1, NUM, NUM),
]
r = 4
for nom, norma, birlik, hajm, qiymat, nf_norma, nf_hajm, nf_qiymat in rows:
    ws2.cell(row=r, column=1, value=nom).font = NORM
    cn = ws2.cell(row=r, column=2, value=norma); cn.number_format = nf_norma; cn.alignment = RIGHT
    ws2.cell(row=r, column=3, value=birlik).font = NOTE
    ch = ws2.cell(row=r, column=4, value=hajm); ch.number_format = nf_hajm; ch.fill = FILL_CALC; ch.alignment = RIGHT
    cq = ws2.cell(row=r, column=5, value=qiymat); cq.number_format = nf_qiymat; cq.fill = FILL_CALC; cq.alignment = RIGHT
    r += 1
ws2.cell(row=r, column=1, value="JAMI qiymat").font = BOLD
ct = ws2.cell(row=r, column=5, value=f"=SUM(E4:E{r-1})"); ct.font = BOLD; ct.number_format = NUM; ct.fill = FILL_TOTAL; ct.alignment = RIGHT
box(ws2, 3, 1, r, 5)
ws2.cell(row=r+2, column=1, value=f"Jami quriladigan maydon: {total_m2_formula} m2").font = NOTE
ws2.cell(row=r+3, column=4, value="=UYJOY_SONI*UY_MAYDON").number_format = NUM
ws2.cell(row=r+3, column=3, value="m2 jami:").font = NOTE

for col, w in zip("ABCDE", [32, 12, 14, 18, 22]):
    ws2.column_dimensions[col].width = w


# ====================================================================
# 3) DAVLAT LOYIHALARI (Tallimarjon, Muborak)
# ====================================================================
ws3 = wb.create_sheet("Davlat loyihalari")
title(ws3, "DAVLAT LOYIHALARI — TALLIMARJON, MUBORAK (sariq = kiriting)", 6)
ws3.append([])
ws3.append(["Loyiha", "Sement (t)", "Beton (m3)", "Metallokonstruksiya (t)", "Maxsus materiallar (t)", "Taxminiy qiymat (mln so'm)"])
style_header_row(ws3, 3, 6)

dl = [
    ("Tallimarjon IES (kengaytirish)", 45000, 60000, 8000, 5000, 0),
    ("Muborak GQK (modernizatsiya)", 30000, 40000, 12000, 7000, 0),
    ("Boshqa sanoat ob'ektlari", 20000, 25000, 5000, 3000, 0),
]
r = 4
for nom, sem, bet, met, mat, _ in dl:
    ws3.cell(row=r, column=1, value=nom).font = NORM
    for col, val in zip([2, 3, 4, 5], [sem, bet, met, mat]):
        c = ws3.cell(row=r, column=col, value=val); c.fill = FILL_INPUT; c.number_format = NUM; c.alignment = RIGHT
    # qiymat: sement*narx + metall*narx(armatura proksi) -> mln
    cq = ws3.cell(row=r, column=6, value=f"=(B{r}*P_SEMENT + (D{r}+E{r})*P_ARMATURA)/1000000")
    cq.fill = FILL_CALC; cq.number_format = NUM; cq.alignment = RIGHT
    r += 1
ws3.cell(row=r, column=1, value="JAMI").font = BOLD
for col in [2, 3, 4, 5, 6]:
    c = ws3.cell(row=r, column=col, value=f"=SUM({get_column_letter(col)}4:{get_column_letter(col)}{r-1})")
    c.font = BOLD; c.number_format = NUM; c.fill = FILL_TOTAL; c.alignment = RIGHT
box(ws3, 3, 1, r, 6)
ws3.cell(row=r+2, column=1, value="Eslatma: hajmlar tender pasportlaridan kiritilishi kerak. Bu segmentda marja yuqori, talab davriy.").font = NOTE
for col, w in zip("ABCDEF", [30, 13, 13, 20, 20, 22]):
    ws3.column_dimensions[col].width = w


# ====================================================================
# 4) YANGI O'ZBEKISTON MASSIVLARI
# ====================================================================
ws4 = wb.create_sheet("Yangi O'zbekiston")
title(ws4, "'YANGI O'ZBEKISTON' MASSIVLARI — YILLIK TALAB", 6)
ws4.append([])
ws4.append(["Parametr", "Qiymat", "Birlik", "", "", ""])
style_header_row(ws4, 3, 6)

yo_params = [
    ("Yiliga ishga tushadigan massivlar", 4, "dona"),
    ("O'rtacha massiv hajmi (xonadon)", 1500, "xonadon"),
    ("O'rtacha xonadon maydoni", 75, "m2"),
]
r = 4
yo_cells = {}
for nom, val, birlik in yo_params:
    ws4.cell(row=r, column=1, value=nom).font = NORM
    c = ws4.cell(row=r, column=2, value=val); c.fill = FILL_INPUT; c.number_format = NUM; c.alignment = RIGHT
    ws4.cell(row=r, column=3, value=birlik).font = NOTE
    yo_cells[nom] = r
    r += 1
box(ws4, 3, 1, r-1, 3)

# Jami m2
m2_row = r + 1
ws4.cell(row=m2_row, column=1, value="Jami quriladigan maydon (m2)").font = BOLD
cm = ws4.cell(row=m2_row, column=2, value="=B4*B5*B6"); cm.font = BOLD; cm.fill = FILL_CALC; cm.number_format = NUM; cm.alignment = RIGHT

# Material jadvali
mr = m2_row + 2
ws4.cell(row=mr, column=1, value="Material").font = HDR
ws4.cell(row=mr, column=2, value="Yillik hajm").font = HDR
ws4.cell(row=mr, column=3, value="Birlik").font = HDR
ws4.cell(row=mr, column=4, value="Qiymat (so'm)").font = HDR
style_header_row(ws4, mr, 4)
mats = [
    ("Sement", f"=N_SEMENT*B{m2_row}", "t", "=B{r}*P_SEMENT", NUM),
    ("Devor materiali (blok/g'isht)", f"=N_GISHT*B{m2_row}", "dona", "=B{r}*P_GISHT", NUM),
    ("Armatura", f"=N_ARMATURA*B{m2_row}", "t", "=B{r}*P_ARMATURA", NUM),
    ("Qum-shag'al", f"=N_QUM*B{m2_row}", "m3", "=B{r}*P_QUM", NUM),
]
r = mr + 1
for nom, hajm, birlik, qiymat, nf in mats:
    ws4.cell(row=r, column=1, value=nom).font = NORM
    ch = ws4.cell(row=r, column=2, value=hajm); ch.fill = FILL_CALC; ch.number_format = nf; ch.alignment = RIGHT
    ws4.cell(row=r, column=3, value=birlik).font = NOTE
    cq = ws4.cell(row=r, column=4, value=qiymat.format(r=r)); cq.fill = FILL_CALC; cq.number_format = NUM; cq.alignment = RIGHT
    r += 1
ws4.cell(row=r, column=1, value="JAMI qiymat").font = BOLD
ct = ws4.cell(row=r, column=4, value=f"=SUM(D{mr+1}:D{r-1})"); ct.font = BOLD; ct.fill = FILL_TOTAL; ct.number_format = NUM; ct.alignment = RIGHT
box(ws4, mr, 1, r, 4)
for col, w in zip("ABCDEF", [34, 18, 12, 22, 4, 4]):
    ws4.column_dimensions[col].width = w


# ====================================================================
# 5) JAMI XULOSA (dashboard)
# ====================================================================
ws5 = wb.create_sheet("Jami xulosa")
title(ws5, "UMUMIY TALAB XULOSASI", 4)
ws5.append([])
ws5.append(["Segment", "Material qiymati (so'm)", "Ulush (%)", "Izoh"])
style_header_row(ws5, 3, 4)

# Uy-joy jami qiymat katagi = 'Uy-joy talabi' last total. Topish uchun hisoblaymiz: rows 4..7 -> total row 8
seg = [
    ("Uy-joy qurilishi", "='Uy-joy talabi'!E8", "barqaror, yil davomida"),
    ("Davlat loyihalari (Tallimarjon, Muborak)", "='Davlat loyihalari'!F7*1000000", "davriy, yuqori marja"),
    ("Yangi O'zbekiston massivlari", "='Yangi O'zbekiston'!D17", "tez o'sayotgan, prognozli"),
]
r = 4
first = r
for nom, ref, izoh in seg:
    ws5.cell(row=r, column=1, value=nom).font = NORM
    c = ws5.cell(row=r, column=2, value=ref); c.number_format = NUM; c.alignment = RIGHT
    ws5.cell(row=r, column=4, value=izoh).font = NOTE
    r += 1
last = r - 1
# Qo'shni viloyatlar qatori (jami * koeff)
ws5.cell(row=r, column=1, value="Qo'shni viloyatlar (kengaytirish)").font = NORM
c = ws5.cell(row=r, column=2, value=f"=SUM(B{first}:B{last})*K_QOSHNI"); c.number_format = NUM; c.alignment = RIGHT; c.fill = FILL_CALC
ws5.cell(row=r, column=4, value="Surxondaryo, Buxoro logistikasi").font = NOTE
r += 1
total_row = r
ws5.cell(row=r, column=1, value="JAMI BOZOR").font = BOLD
ct = ws5.cell(row=r, column=2, value=f"=SUM(B{first}:B{r-1})"); ct.font = BOLD; ct.fill = FILL_TOTAL; ct.number_format = NUM; ct.alignment = RIGHT
# Ulush %
for rr in range(first, total_row):
    cp = ws5.cell(row=rr, column=3, value=f"=B{rr}/$B${total_row}"); cp.number_format = "0.0%"; cp.alignment = RIGHT
ws5.cell(row=total_row, column=3, value=f"=B{total_row}/$B${total_row}").number_format = "0.0%"
box(ws5, 3, 1, total_row, 4)
ws5.cell(row=total_row+2, column=1, value="Barcha raqamlar 'Parametrlar' varag'idagi kiritmalarga bog'liq — ularni o'zgartirsangiz, butun model qayta hisoblanadi.").font = NOTE
for col, w in zip("ABCD", [40, 24, 12, 34]):
    ws5.column_dimensions[col].width = w

# Tartib: xulosa birinchi bo'lib ko'rinsin
wb.move_sheet("Jami xulosa", -(len(wb.sheetnames)-1))

import os
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "Qurilish_materiallari_talab_modeli.xlsx")
wb.save(out)
print("Saqlandi:", out)
