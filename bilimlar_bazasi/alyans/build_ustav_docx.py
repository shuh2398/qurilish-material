# -*- coding: utf-8 -*-
"""USTAV (charter) -> Word .docx generator."""
import os
from docx import Document
from docx.shared import Pt, RGBColor, Inches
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
OUT = os.path.join(BASE, "Ustav_loyiha_kirill.docx" if KR else "Ustav_loyiha.docx")

NAVY = RGBColor(0x0F, 0x29, 0x40)
GOLD = RGBColor(0xB9, 0x7A, 0x00)
GREY = RGBColor(0x55, 0x5F, 0x6A)

doc = Document()

# base style
st = doc.styles["Normal"]
st.font.name = "Times New Roman"
st.font.size = Pt(12)
st.element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")

def set_cell_bg(cell, hex_color):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto"); shd.set(qn("w:fill"), hex_color)
    tcPr.append(shd)

def h_title(text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(TR(text)); r.bold = True; r.font.size = Pt(15); r.font.color.rgb = NAVY
    p.space_after = Pt(4)
    return p

def h_sub(text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(TR(text)); r.italic = True; r.font.size = Pt(11); r.font.color.rgb = GREY
    return p

def chapter(text):
    p = doc.add_paragraph()
    p.space_before = Pt(14); p.space_after = Pt(6)
    r = p.add_run(TR(text)); r.bold = True; r.font.size = Pt(13); r.font.color.rgb = GOLD
    return p

def note(text):
    p = doc.add_paragraph()
    r = p.add_run(TR(text)); r.italic = True; r.font.size = Pt(10.5); r.font.color.rgb = GREY
    return p

def para(segments, bullet=False, space=4):
    p = doc.add_paragraph(style="List Bullet" if bullet else None)
    p.space_after = Pt(space)
    if isinstance(segments, str):
        segments = [(segments, False)]
    for text, bold in segments:
        r = p.add_run(TR(text)); r.bold = bold
    return p

def hr():
    p = doc.add_paragraph(); p.paragraph_format.space_before = Pt(4); p.paragraph_format.space_after = Pt(4)
    pPr = p._p.get_or_add_pPr(); pb = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"),"single"); bottom.set(qn("w:sz"),"6"); bottom.set(qn("w:space"),"1"); bottom.set(qn("w:color"),"B97A00")
    pb.append(bottom); pPr.append(pb)

# ===== Header =====
h_title('«QASHQADARYO QURILISH MATERIALLARI ISHLAB CHIQARUVCHILARI UYUSHMASI» NIZOMI (USTAV)')
h_sub("LOYIHA — ta'sis yig'ilishida muhokama uchun")
note("Eslatma: bu namunaviy loyiha. Yakuniy matn yurist tomonidan O'zR «Nodavlat notijorat "
     "tashkilotlari to'g'risida»gi qonuni va Adliya vazirligi ro'yxatga olish talablariga moslashtirilishi shart.")
hr()

# ===== 1 =====
chapter("1-BOB. UMUMIY QOIDALAR")
para([("1.1. ", True),("«Qashqadaryo qurilish materiallari ishlab chiqaruvchilari uyushmasi» (keyingi o'rinlarda — "
      "Uyushma) — qurilish materiallari sohasidagi tadbirkorlik subyektlarining ixtiyoriy, notijorat "
      "birlashmasi (nodavlat notijorat tashkiloti).", False)])
para([("1.2. ", True),("Uyushma o'z faoliyatida O'zbekiston Respublikasi Konstitutsiyasi, «Nodavlat notijorat "
      "tashkilotlari to'g'risida»gi qonun, tegishli qarorlar (jumladan PQ-365, PQ-139, PQ-126, PQ-44) "
      "va mazkur Nizomga amal qiladi.", False)])
para([("1.3. ", True),("Uyushma — yuridik shaxs; mustaqil balansi, bank hisobvarag'i, muhri va ramziga ega.", False)])
para([("1.4. ", True),("Joylashgan yeri (yuridik manzil): Qashqadaryo viloyati, Qarshi shahri, _________.", False)])
para([("1.5. ", True),("Faoliyat hududi: Qashqadaryo viloyati. Respublika va xalqaro darajada hamkorlik qilishi mumkin.", False)])
para([("1.6. ", True),("Uyushma «O'zsanoatqurilishmateriallari» respublika uyushmasining hududiy hamkori/a'zosi "
      "sifatida faoliyat yuritadi.", False)])

# ===== 2 =====
chapter("2-BOB. MAQSAD, VAZIFA VA FAOLIYAT YO'NALISHLARI")
para([("2.1. Maqsad: ", True),("viloyat qurilish materiallari ishlab chiqaruvchilarini birlashtirish, ularning "
      "manfaatlarini himoya qilish, raqobatbardoshligini va eksport salohiyatini oshirish.", False)])
para([("2.2. Vazifalar:", True)])
for t in [
  "a'zolar manfaatlarini davlat organlari va boshqa tashkilotlarda ifodalash (lobbi/vakillik);",
  "birgalikda xom ashyo va materiallarni ulgurji xarid qilishni tashkil etish;",
  "umumiy logistika, ombor va eksport infratuzilmasini rivojlantirish;",
  "umumiy laboratoriya va sifat nazorati tizimini yo'lga qo'yish (O'zstandart bilan);",
  "imtiyoz va davlat ko'magidan (PQ-365, PQ-139, PQ-44, PQ-126) jamoaviy foydalanishga ko'maklashish;",
  "a'zolar malakasini oshirish (jumladan xorijiy mutaxassislar bilan birgalikda o'qitish), axborot va texnologiya almashinuvini ta'minlash;",
  "umumiy professional xizmatlar markazi tashkil etish (yuridik, mehnat va yong'in xavfsizligi, buxgalteriya/IFRS, raqamlashtirish, eksport, marketing, metrologiya, sug'urta va boshqa xizmatlar ulushli/abonement asosida);",
  "a'zolar uchun yagona sifat belgisi («Qashqadaryo sifati») va umumiy brendni yuritish;",
  "yirik buyurtmalarni a'zolar konsorsiumi (mega-loyiha) orqali birgalikda bajarishga ko'maklashish;",
  "a'zolar o'rtasidagi ichki kooperatsiya (qiymat zanjiri, quvvat/material almashinuvi, subpudrat) va sanoat simbiozini (chiqindidan xom ashyo) rivojlantirish;",
  "bozor ma'lumotlari (narx, talab) bo'yicha agregatlangan tahlil yetkazib berish;",
  "a'zolar o'rtasidagi nizolarni mediatsiya/arbitraj yo'li bilan hal qilishga ko'maklashish.",
]:
    para(t, bullet=True, space=2)
para([("2.3. Faoliyat yo'nalishlari: ", True),("koordinatsiya, analitika, taklifnoma tayyorlash, eksport "
      "tashkil etish, kadrlar tayyorlash, umumiy professional xizmatlar ko'rsatish, sifat belgisini yuritish. "
      "Tijorat faoliyati faqat ustav maqsadlariga xizmat qilgan holda, qonun doirasida amalga oshiriladi "
      "(zarurat bo'lsa alohida xo'jalik subyekti — «Savdo uyi» — orqali). Uyushma rivojlanishining strategik "
      "istiqboli — klaster modeliga (PQ-139) o'tish va o'z moliyaviy instituti, sanoat zonasi hamda vertikal "
      "ekotizimni shakllantirish (6.2-band).", False)])

# ===== 3 =====
chapter("3-BOB. A'ZOLIK")
para([("3.1. A'zolik toifalari:", True)])
rows = [
  ("Toifa","Kim","Ovoz"),
  ("Asosiy a'zo","Qurilish materiallari ishlab chiqaruvchi korxona","Bor"),
  ("Hamkor a'zo","Xom ashyo/kon egasi, yetkazib beruvchi","Bor"),
  ("Assotsiatlashgan","Logistika, qurilish/podratchi, loyihalash-arxitektura, developer, EIZ rezidenti","Bor (cheklangan)"),
  ("Kuzatuvchi","Bank, universitet, davlat organi, ekspert","Yo'q"),
]
tbl = doc.add_table(rows=0, cols=3); tbl.style = "Table Grid"; tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
for i,(a,b,c) in enumerate(rows):
    cells = tbl.add_row().cells
    cells[0].text=TR(a); cells[1].text=TR(b); cells[2].text=TR(c)
    if i==0:
        for cc in cells:
            set_cell_bg(cc,"0F2940")
            for pp in cc.paragraphs:
                for rr in pp.runs: rr.bold=True; rr.font.color.rgb=RGBColor(0xFF,0xFF,0xFF)
doc.add_paragraph()
para([("3.2. A'zolikka qo'yiladigan talablar (qabul mezonlari). ", True),("A'zolikka hamma emas, balki "
      "quyidagi talablarga javob beradigan tadbirkorlik subyektlari qabul qilinadi:", False)])
for t in [
  "soliq va majburiy to'lovlarni o'z vaqtida to'lab borishi (soliq qarzi bo'lmasligi);",
  "moliyaviy va shartnoma intizomiga rioya qilishi (kontragentlar oldida muddati o'tgan qarzi bo'lmasligi);",
  "axloq va ishbilarmonlik intizomiga ega bo'lishi: halol raqobat, sifatga rioya, a'zolar va xaridorlar oldida vijdonan munosabat;",
  "PQ-365 «nomuvofiq materiallar reestri»da bo'lmasligi;",
  "amaldagi qonunchilik talablariga (litsenziya/ruxsat, ekologiya, mehnat xavfsizligi) rioya qilishi.",
]:
    para(t, bullet=True, space=2)
para([("3.2-1. A'zolikka qabul tartibi: ", True),("yozma ariza → talablarga muvofiqlik tekshiruvi "
      "(Boshqaruv kengashi, zarurat bo'lsa soliq/huquq qo'mitasi xulosasi bilan) → Boshqaruv kengashi qarori "
      "→ kirish va a'zolik badalini to'lash. Talablarga javob bermagan ariza asoslantirilgan holda rad etilishi mumkin.", False)])
para([("3.3. A'zo huquqlari: ", True),("boshqaruvda qatnashish, ovoz berish, organlarga saylanish, Uyushma "
      "xizmatlaridan (xarid, laboratoriya, eksport, imtiyoz, professional xizmatlar markazi, raqamli platforma, "
      "mega-loyiha konsorsiumi) foydalanish, sifat talabiga javob berganda «Qashqadaryo sifati» belgisini ishlatish, "
      "agregatlangan bozor ma'lumotini va ma'lumotnomalarni olish, nizolarni mediatsiya orqali hal qilish.", False)])
para([("3.4. A'zo majburiyatlari: ", True),("Nizomga rioya qilish, badalni o'z vaqtida to'lash, Uyushma "
      "obro'siga zarar yetkazmaslik, qaror va ma'lumot maxfiyligini saqlash.", False)])
para([("3.5. A'zolik to'xtatilishi: ", True),("ixtiyoriy chiqish; badal to'lamaslik, soliq/moliyaviy "
      "intizomni muntazam buzish, axloq-intizom qoidalarini yoki Nizomni buzish uchun chiqarish (Boshqaruv "
      "kengashi qarori bilan, malakali ko'pchilik). 3.2-banddagi talablarga javob bermay qolgan a'zo "
      "ogohlantiriladi va kamchilik bartaraf etilmasa a'zolikdan chiqariladi.", False)])

# ===== 4 =====
chapter("4-BOB. BOSHQARUV ORGANLARI")
para([("4.1. Umumiy yig'ilish — oliy organ. ", True),("Yiliga kamida 1 marta. Vakolatlari: Nizomni qabul "
      "qilish/o'zgartirish, organlarni saylash, badal stavkalarini tasdiqlash, faoliyat hisobotini ko'rib chiqish, "
      "qayta tashkil etish/tugatish.", False)])
para([("4.2. Boshqaruv kengashi — 7–9 a'zo ", True),("(yirik, o'rta va mayda korxona vakillari muvozanatda). "
      "Umumiy yig'ilishlar oralig'ida joriy faoliyatga rahbarlik qiladi.", False)])
para([("4.3. Rais va Ijro etuvchi direksiya — ", True),("kundalik faoliyat, qo'mitalar: xarid/ta'minot, "
      "eksport/marketing, sifat/laboratoriya, imtiyoz/huquq hamda umumiy xizmatlar markazi (yuridik, "
      "mehnat/yong'in xavfsizligi, buxgalteriya/IFRS, raqamlashtirish va boshqa xizmatlar).", False)])
para([("4.4. Taftish komissiyasi — ", True),("moliyaviy nazorat.", False)])
para([("4.4-1. Mediatsiya (kelishuv) komissiyasi — ", True),("a'zolar o'rtasidagi shartnoma va yetkazib berish "
      "nizolarini neytral asosda, sudga bormay hal qilishga ko'maklashadi. Tarkibi va tartibi Boshqaruv "
      "kengashi tomonidan tasdiqlanadi.", False)])
para([("4.5. Qaror qabul qilish:", True)])
para("Oddiy masalalar — qatnashayotgan a'zolarning oddiy ko'pchiligi.", bullet=True, space=2)
para("Strategik masalalar (Nizom, badal, yirik shartnoma, tugatish) — malakali ko'pchilik (2/3).", bullet=True, space=2)
para([("Monopoliyaga qarshi himoya: ", True),("bitta a'zoning ovozi jami ovozlarning 15%idan oshmaydi.", False)], bullet=True, space=2)

# ===== 5 =====
chapter("5-BOB. MOL-MULK VA MOLIYA")
para([("5.1. Manbalar: ", True),("kirish va a'zolik badallari; xizmatlardan (jumladan professional xizmatlar "
      "markazi abonement to'lovlari) tushum; davlat ko'magi/subsidiya; grantlar; xayriya; qonun bilan "
      "taqiqlanmagan boshqa manbalar.", False)])
para([("5.2. Badallar ", True),("Umumiy yig'ilishda toifaga qarab pog'onali belgilanadi.", False)])
para([("5.3. ", True),("Mol-mulk faqat ustav maqsadlariga sarflanadi; a'zolar o'rtasida taqsimlanmaydi.", False)])
para([("5.4. Maxsus fondlar. ", True),("Umumiy yig'ilish qarori bilan maqsadli fondlar tashkil etilishi mumkin, "
      "jumladan a'zolarning bank kreditlari uchun o'zaro kafillik fondi (Italiya Confidi / Ispaniya SGR modeli). "
      "Bunday fondlar qonunchilik talablariga muvofiq, alohida hisob va shaffof tartibda yuritiladi.", False)])

# ===== 6 =====
chapter("6-BOB. QAYTA TASHKIL ETISH VA TUGATISH")
para([("6.1. ", True),("Umumiy yig'ilishning malakali ko'pchilik (2/3) qarori bilan qayta tashkil etiladi yoki "
      "tugatiladi. Tugatishda mol-mulk qonunga muvofiq shunga o'xshash maqsadli tashkilotga o'tkaziladi.", False)])
para([("6.2. Strategik rivojlanish (Mega Alyans istiqboli). ", True),("Klaster modeliga (PQ-139) o'tish — "
      "qayta tashkil etish yoki negizida yangi tuzilma yaratish yo'li bilan amalga oshiriladi. Umumiy yig'ilish "
      "qarori bilan Uyushma negizida quyidagilar tashkil etilishi mumkin: o'z moliyaviy instituti "
      "(investitsiya/lizing/kafillik), sanoat zonasi yoki texnoparki, vertikal ekotizim (ishlab chiqaruvchi + "
      "qurilish/pudrat + loyihalash + developer) hamda «O'zsanoatqurilishmateriallari» orqali respublika va "
      "mintaqaviy (Markaziy Osiyo/Afg'oniston) miqyosga chiqish.", False)])

# ===== 7 =====
chapter("7-BOB. YAKUNIY QOIDALAR")
para([("7.1. ", True),("Nizom davlat ro'yxatidan o'tgan kundan kuchga kiradi.", False)])
para([("7.2. ", True),("Nizomda ko'rsatilmagan masalalar amaldagi qonunchilik bilan tartibga solinadi.", False)])
doc.add_paragraph()
para([("Ta'sischilar imzosi: ", True),("________________________     ", False),("Sana: ", True),("__________", False)])

# ===== ILOVA =====
doc.add_page_break()
chapter("ILOVA. JAHON TAJRIBASI VA UNDAN OLINGAN TAMOYILLAR")
note("Ushbu ilova ustav loyihasiga asos bo'lgan xalqaro modellarni va ulardan Qashqadaryo Uyushmasiga "
     "moslab olingan yechimlarni ko'rsatadi (ma'lumotnoma sifatida).")
ilova = [
  ("1. Türkiye İMSAD (Turkiya qurilish materiallari ishlab chiqaruvchilari uyushmasi, 1984)",
   ["Model: «umbrella» (soyabon) tashkilot — a'zolikka ham alohida korxonalar, ham tarmoq uyushmalari, kasaba uyushmasi va universitetlar qabul qilinadi (86 korxona, 60 uyushma, 1 ittifoq, 5 universitet).",
    "Sabab: sohaning «haqiqiy kuchini» namoyish etish va kuchlarni birlashtirish.",
    "Bizga tatbiq: 3.1-bandidagi aralash a'zolik toifalari (ishlab chiqaruvchi + hamkor + assotsiatlashgan + kuzatuvchi/universitet/bank) shu modelga asoslanadi."]),
  ("2. CEMBUREAU (Yevropa sement uyushmasi)",
   ["Model: a'zolar — milliy uyushmalar va sement kompaniyalari; asosiy vazifa — sanoat manfaatlarini davlat/ittifoq organlarida ifodalash (advocacy/vakillik).",
    "Bizga tatbiq: 2.2-banddagi lobbi/vakillik vazifasi va «O'zsanoatqurilishmateriallari»ga hududiy bo'g'in sifatida ulanish (1.6-band)."]),
  ("3. Yevropa hududiy klasterlari (Navarra, Ispaniya)",
   ["Model: davlat-xususiy hamkorlik; klaster tarkibiga universitetlar, standart organlari, kasb-hunar ta'limi, ilmiy-tadqiqot kiritiladi.",
    "Bizga tatbiq: 4.3-banddagi sifat/laboratoriya qo'mitasi, malaka oshirish (2.2) va PQ-139 klaster modeli (6.2)."]),
  ("4. Kooperativ/konsorsium asosida birgalikda xarid (Yevropa KO'B amaliyoti)",
   ["Model: kichik va o'rta korxonalar birgalikda ulgurji xarid va eksport konsorsiumi orqali yiriklar bilan raqobatlashadi.",
    "Bizga tatbiq: 2.3-banddagi «Savdo uyi» — birgalikda xarid va eksport uchun, antimonopoliya cheklovlariga rioya qilgan holda."]),
  ("5. Dual ta'lim va klaster o'quv markazi (Germaniya IHK; Italiya — Sassuolo, Prato)",
   ["Model: palata/uyushma o'quv standartini belgilaydi, korxonalar amaliyot beradi, sertifikat uyushma orqali; umumiy o'quv markazida mahalliy va xorijiy ustalar birga o'qitadi.",
    "Bizga tatbiq: 2.2-banddagi xorijiy mutaxassislar bilan birgalikda o'qitish va xizmatlar markazidagi kadr yo'nalishi (PQ-126 qoplaydi)."]),
  ("6. O'zaro kafillik jamiyatlari (Italiya — Confidi; Ispaniya — SGR)",
   ["Model: a'zolar umumiy fondga badal qo'shadi, fond har bir a'zoning bank kreditiga jamoaviy kafil bo'ladi → mayda korxona ham arzon kredit oladi.",
    "Bizga tatbiq: 5.4-banddagi o'zaro kafillik fondi va Mega Alyans bosqichidagi moliyaviy institut."]),
  ("7. Sanoat distrikti va yagona brend (Italiya — Sassuolo keramika, «Ceramics of Italy»)",
   ["Model: KO'B korxonalar umumiy sifat belgisi va brend ostida jahon bozorida raqobat qiladi; umumiy eksport konsorsiumi, ko'rgazma va sertifikat markazi.",
    "Bizga tatbiq: 2.2-banddagi «Qashqadaryo sifati» yagona sifat belgisi va mega-loyiha konsorsiumi."]),
]
for head, bullets in ilova:
    p = doc.add_paragraph(); r = p.add_run(TR(head)); r.bold=True; r.font.size=Pt(12); r.font.color.rgb=NAVY
    p.space_before = Pt(8)
    for b in bullets:
        para(b, bullet=True, space=2)

p = doc.add_paragraph(); r=p.add_run(TR("Olingan asosiy tamoyillar (ustavda aks etgan)")); r.bold=True; r.font.color.rgb=GOLD
p.space_before=Pt(10)
for i,t in enumerate([
  "Aralash a'zolik — faqat zavodlar emas, butun ekotizim, jumladan qurilish/loyihalash/developer (İMSAD).",
  "Vakillik + tijoratni ajratish — uyushma lobbi qiladi, tijoratni alohida subyekt (Savdo uyi) bajaradi.",
  "Monopoliyaga qarshi muvozanat — ovoz ulushi cheklovi (4.5-band) yirik o'yinchi dominantligining oldini oladi.",
  "Davlat-xususiy-ilm uchligi — universitet/standart/bank kuzatuvchi sifatida (klaster modeli).",
  "Klub ne'mati tamoyili — faqat a'zoga tegadigan aniq xizmatlar (xizmatlar markazi, sifat belgisi, kafillik fondi, mega-loyiha) ixtiyoriy a'zolikni rag'batlantiradi.",
  "Bosqichli o'sish — uyushma → klaster + Savdo uyi → Mega Alyans → mintaqaviy hub (6.2-band).",
], start=1):
    para([(f"{i}. ", True),(t, False)], space=2)

doc.save(OUT)
print("OK")
