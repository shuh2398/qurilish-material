# -*- coding: utf-8 -*-
"""Taklifnoma + Taqdimot + Anketa -> Word .docx generator."""
import os
from docx import Document
from docx.shared import Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from transliterate import translit
KR = "--kr" in sys.argv
def TR(s):
    return translit(s) if (KR and isinstance(s, str)) else s

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, "Taklifnoma_taqdimot_kirill.docx" if KR else "Taklifnoma_taqdimot.docx")

NAVY = RGBColor(0x0F,0x29,0x40)
GOLD = RGBColor(0xB9,0x7A,0x00)
GREY = RGBColor(0x55,0x5F,0x6A)
GREEN= RGBColor(0x1E,0x7A,0x33)

doc = Document()
st = doc.styles["Normal"]; st.font.name="Times New Roman"; st.font.size=Pt(12)
st.element.rPr.rFonts.set(qn("w:eastAsia"),"Times New Roman")

def title(t):
    p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER
    r=p.add_run(TR(t)); r.bold=True; r.font.size=Pt(16); r.font.color.rgb=NAVY
def part(t):
    p=doc.add_paragraph(); p.space_before=Pt(14); p.space_after=Pt(6)
    r=p.add_run(TR(t)); r.bold=True; r.font.size=Pt(14); r.font.color.rgb=GOLD
def sub(t):
    p=doc.add_paragraph(); p.space_before=Pt(8); p.space_after=Pt(3)
    r=p.add_run(TR(t)); r.bold=True; r.font.size=Pt(12.5); r.font.color.rgb=NAVY
def para(segs, space=4, align=None):
    p=doc.add_paragraph(); p.space_after=Pt(space)
    if align: p.alignment=align
    if isinstance(segs,str): segs=[(segs,False)]
    for t,b in segs:
        r=p.add_run(TR(t)); r.bold=b
    return p
def bullet(check, head, body):
    p=doc.add_paragraph(style="List Bullet"); p.space_after=Pt(3)
    if check:
        r=p.add_run("✔ "); r.font.color.rgb=GREEN; r.bold=True
    r=p.add_run(TR(head)); r.bold=True
    if body:
        r=p.add_run(TR(" — "+body))
def hr():
    p=doc.add_paragraph(); p.paragraph_format.space_after=Pt(4)
    pPr=p._p.get_or_add_pPr(); pb=OxmlElement("w:pBdr"); bo=OxmlElement("w:bottom")
    bo.set(qn("w:val"),"single"); bo.set(qn("w:sz"),"6"); bo.set(qn("w:space"),"1"); bo.set(qn("w:color"),"B97A00")
    pb.append(bo); pPr.append(pb)

# ===== Title =====
title("A'ZOLARNI JALB QILISH — TAKLIFNOMA VA TAQDIMOT")
hr()

# ===== QISM A =====
part("QISM A. TAKLIFNOMA MATNI (korxonalarga yuborish uchun)")
para([("Hurmatli rahbar / tadbirkor!",True)])
para("Qashqadaryo viloyatida qurilish materiallari ishlab chiqaruvchilarini yagona kuchga "
     "birlashtiruvchi Uyushma (Alyans) tashkil etilmoqda. Sizni ta'sischi a'zo bo'lishga taklif qilamiz.")
sub("Nega bu Sizga kerak?")
para("Bugun viloyatda 663 ishlab chiqaruvchi bor, ammo har biri alohida kurashmoqda: xom ashyoni "
     "qimmatga oladi, logistikani alohida to'laydi, eksportga kichik partiyada chiqolmaydi, imtiyozlardan "
     "to'liq foydalanolmaydi. Birlashganda — kuchliroq, arzonroq, eksportga qodirroq bo'lamiz.")
sub("A'zolik Sizga nima beradi:")
benefits=[
 ("Arzonroq xom ashyo","birgalikda ulgurji xarid orqali 5–15% tejov (sement, armatura, kimyo)."),
 ("Kamroq logistika xarajati","umumiy transport va ombor."),
 ("Eksport imkoni","Termiz–Mozori Sharif yo'nalishida birlashtirilgan partiya, yagona brend."),
 ("Arzon sertifikat","umumiy laboratoriya (O'zstandart bilan), ulushli to'lov."),
 ("Imtiyozlar","PQ-365 (kredit foizi kompensatsiyasi, bojxonadan ozod xom ashyo), PQ-139/PQ-44/PQ-126 ko'magidan jamoaviy foydalanish."),
 ("Umumiy professional xizmatlar markazi","yurist, mehnat va yong'in xavfsizligi, buxgalteriya/IFRS, raqamlashtirish — ulushli (abonement) to'lov asosida. Kichik korxona to'liq stavkali mutaxassis saqlamaydi."),
 ("«Qashqadaryo sifati» yagona brendi","mahsulotingiz umumiy sifat belgisini oladi: xaridor ishonchi, narx ustamasi va «nomuvofiq reestri»dan himoya."),
 ("Yirik buyurtmalarda ishtirok (mega-loyiha)","katta buyurtmani a'zolar konsorsium bo'lib birga bajaradi, Siz ulush olasiz."),
 ("Arzonroq kredit","o'zaro kafillik fondi va bank liniyasi orqali (garovingiz yetmasa ham)."),
 ("Bilimli kadr","xorijiy mutaxassislar bilan birgalikda o'qitish (xarajat ulushli, PQ-126 qoplaydi)."),
 ("Himoya va ovoz","manfaatlaringiz hokimiyat va banklarda birgalikda himoya qilinadi."),
]
for h,b in benefits: bullet(True,h,b)
sub("Keyingi qadam:")
para("Quyidagi anketani to'ldiring va ____ sanagacha qaytaring. Tanishtiruv uchrashuvi ____ kuni "
     "____ da bo'lib o'tadi (hokimiyat va O'zsanoatqurilishbank ishtirokida).")
para([("Aloqa: ________________________     Tel: __________",False)])

# ===== QISM B =====
doc.add_page_break()
part("QISM B. TAQDIMOT (slaydlar tuzilmasi)")
slides=[
 ("Slayd 1 — Sarlavha","QASHQADARYO QURILISH MATERIALLARI ALYANSI. «Birgalikda — kuchliroq, arzonroq, eksportga qodirroq»."),
 ("Slayd 2 — Muammo","663 ishlab chiqaruvchi, ammo parchalangan: beton 221 korxona, eng yirigi 19%. Sement — monopoliya (~95%). Talab katta, lekin g'isht/inert/asfalt yetishmaydi."),
 ("Slayd 3 — Yechim: ALYANS","Bitta uyushma → kollektiv xarid + logistika + eksport + sertifikat + imtiyoz + lobbi."),
 ("Slayd 4 — A'zoga foyda (asosiy)","Arzon xom ashyo · umumiy logistika · eksport kanali · arzon sertifikat · imtiyozlar (PQ-365/139/126)."),
 ("Slayd 4a — A'zoga foyda (yangi xizmatlar)","Umumiy professional xizmatlar markazi (yurist · xavfsizlik · buxgalteriya/IFRS · raqamlashtirish) · «Qashqadaryo sifati» brendi · mega-loyiha konsorsiumi · o'zaro kafillik (arzon kredit) · kadr tayyorlash."),
 ("Slayd 5 — Kim a'zo bo'ladi","Yirik zavodlar (CONCH — langar/anchor) · o'rta/mayda ishlab chiqaruvchilar · kon egalari · EIZ rezidentlari · banklar/universitetlar (hamkor)."),
 ("Slayd 6 — Huquqiy shakl","1-bosqich: Uyushma (tez ro'yxat) → 2-bosqich: Klaster (PQ-139). «O'zsanoatqurilishmateriallari»ga ulanish."),
 ("Slayd 7 — Boshqaruv","Umumiy yig'ilish → Kengash (7–9) → Direksiya + qo'mitalar (xarid · eksport/marketing · sifat/laboratoriya · imtiyoz/huquq · umumiy xizmatlar markazi) + mediatsiya komissiyasi. Ovoz cheklovi 15%."),
 ("Slayd 8 — Moliya","Pog'onali badal · xizmat komissiyasi · davlat ko'magi · grant · bank liniyasi · o'zaro kafillik fondi."),
 ("Slayd 9 — Yo'l xaritasi","Tashabbuskorlar → anketa → tanishtiruv → ustav → ta'sis yig'ilishi → ro'yxat → tezkor g'alabalar (~6 oy)."),
 ("Slayd 10 — Tezkor g'alabalar","Umumiy sement/armatura xaridi · umumiy laboratoriya · PQ-365 jamoaviy ariza."),
 ("Slayd 11 — Mega Alyans istiqboli","O'z moliyaviy instituti · sanoat zonasi · vertikal ekotizim (materialdan tayyor binogacha) · mintaqaviy hub (Markaziy Osiyo/Afg'oniston)."),
 ("Slayd 12 — Chaqiriq","«Bugun a'zo bo'ling — birinchi ulgurji xaridda qatnashing.» Anketa + aloqa."),
]
for h,b in slides:
    sub(h); para(b, space=4)

# ===== QISM C =====
doc.add_page_break()
part("QISM C. A'ZOLIK ANKETASI (so'rovnoma)")
q=[
 "1. Korxona nomi, INN, tuman: __________",
 "2. Asosiy mahsulot(lar): __________",
 "3. Yillik ishlab chiqarish hajmi (taxminan): __________",
 "4. Eng katta muammoingiz (belgilang): ☐ xom ashyo narxi  ☐ logistika  ☐ eksport  ☐ sertifikat/sifat  ☐ kredit/imtiyoz  ☐ kadr",
 "5. Qaysi xizmat eng zarur (1–3 tanlang): ☐ ulgurji xarid  ☐ umumiy laboratoriya  ☐ eksport kanali  ☐ imtiyoz bo'yicha ko'mak  ☐ malaka oshirish  ☐ yuridik xizmat  ☐ mehnat/yong'in xavfsizligi  ☐ buxgalteriya/IFRS  ☐ raqamlashtirish  ☐ sifat belgisi  ☐ mega-loyihada ishtirok  ☐ kredit/kafillik",
 "6. Eksportga qiziqasizmi? ☐ Ha  ☐ Yo'q  ☐ Kelajakda",
 "7. A'zo bo'lishga tayyormisiz? ☐ Ta'sischi  ☐ Keyinroq  ☐ Qo'shimcha ma'lumot kerak",
 "8. Mas'ul shaxs F.I.SH va telefon: __________",
]
for x in q: para(x, space=6)

doc.save(OUT)
print("OK")
