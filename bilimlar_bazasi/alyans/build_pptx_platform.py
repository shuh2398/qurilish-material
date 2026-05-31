# -*- coding: utf-8 -*-
"""Alyans raqamli platformasi (dasturiy ta'minot) — PPTX (Cyrillic)."""
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR

BASE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(BASE, "_assets"); os.makedirs(ASSETS, exist_ok=True)

BG="#0F2940"; GOLD="#F2A900"; TEAL="#3AA6B9"; TEXT="#F4F7FA"; MUT="#AEBFCF"
cBG=RGBColor(0x0F,0x29,0x40); cBG2=RGBColor(0x16,0x39,0x5C); cGOLD=RGBColor(0xF2,0xA9,0x00)
cTEAL=RGBColor(0x3A,0xA6,0xB9); cTEXT=RGBColor(0xF4,0xF7,0xFA); cMUT=RGBColor(0xAE,0xBF,0xCF)
cCARD=RGBColor(0x1B,0x44,0x68); cWHITE=RGBColor(0xFF,0xFF,0xFF)
cGREEN=RGBColor(0x2E,0x9E,0x4F); cAMBER=RGBColor(0xD9,0x8A,0x1F); cRED=RGBColor(0xC0,0x4A,0x4A)

plt.rcParams["font.family"]="DejaVu Sans"; plt.rcParams["text.color"]=TEXT

def save(fig,name):
    p=os.path.join(ASSETS,name); fig.savefig(p,dpi=200,transparent=True,bbox_inches="tight",pad_inches=0.1)
    plt.close(fig); return p

def diagram_arch():
    fig,ax=plt.subplots(figsize=(9.4,4.8)); ax.set_xlim(0,10); ax.set_ylim(0,10); ax.axis("off")
    def b(x,y,w,h,t,fc,tc=TEXT,fs=12.5):
        ax.add_patch(FancyBboxPatch((x,y),w,h,boxstyle="round,pad=0.04,rounding_size=0.15",fc=fc,ec="none"))
        ax.text(x+w/2,y+h/2,t,ha="center",va="center",color=tc,fontsize=fs,fontweight="bold")
    # layer 1 interfeys
    ax.text(0.2,9.4,"Интерфейс",color=GOLD,fontsize=12,fontweight="bold")
    b(0.4,8.0,4.3,1.1,"Telegram bot\n(аъзолар)",TEAL,tc=BG)
    b(5.3,8.0,4.3,1.1,"Web admin\n(бошқарув)",TEAL,tc=BG)
    # layer 2 yadro
    ax.text(0.2,7.0,"Ядро",color=GOLD,fontsize=12,fontweight="bold")
    b(0.4,5.6,9.2,1.0,"Node.js  +  PostgreSQL  (QQMIQ негизи)","#27628a",tc=TEXT,fs=14)
    # arrows
    ax.add_patch(FancyArrowPatch((2.5,8.0),(2.5,6.65),arrowstyle="-|>",mutation_scale=18,color=GOLD,lw=2))
    ax.add_patch(FancyArrowPatch((7.45,8.0),(7.45,6.65),arrowstyle="-|>",mutation_scale=18,color=GOLD,lw=2))
    # layer 3 modullar
    ax.text(0.2,4.7,"Модуллар",color=GOLD,fontsize=12,fontweight="bold")
    mods=["Аъзолар\nбазаси","Маҳсулот\nкаталоги","Муаммолар\nканали","Мега\nлойиҳалар",
          "Йиғилиш/\nовоз","Харажат\nшаффофлиги","Кадр\nтайёрлаш","Маркетинг"]
    x=0.4; w=1.12; gap=0.135; y=3.0
    for i,m in enumerate(mods):
        b(x,y,w,1.35,m,cCARD.__str__() if False else "#1B4468",fs=9.2)
        ax.add_patch(FancyArrowPatch((x+w/2,4.5),(x+w/2,y+1.35),arrowstyle="-",color=TEAL,lw=1.2))
        x+=w+gap
    ax.add_patch(FancyArrowPatch((5.0,5.6),(5.0,4.55),arrowstyle="-",color=TEAL,lw=1.4))
    return save(fig,"plat_arch.png")

def diagram_phases():
    fig,ax=plt.subplots(figsize=(9.6,2.7)); ax.set_xlim(0,10); ax.set_ylim(0,2.7); ax.axis("off")
    ph=[("Фаза 1","Member + Telegram bot + бадал/тўлов (мавжуд MVP)",cGREEN.__str__() if False else "#2E9E4F"),
        ("Фаза 2","Product каталог + Issue + молия dashboard","#3AA6B9"),
        ("Фаза 3","Йиғилиш/онлайн овоз + Training + Marketing","#5e8cb0"),
        ("Фаза 4","MegaProject консорциум + экспорт интеграция","#F2A900")]
    x=0.15; w=2.3; gap=0.18; y=0.6
    for i,(h,b_,c) in enumerate(ph):
        ax.add_patch(FancyBboxPatch((x,y),w,1.5,boxstyle="round,pad=0.03,rounding_size=0.1",fc=c,ec="none"))
        tc=BG if c=="#F2A900" else TEXT
        ax.text(x+w/2,y+1.15,h,ha="center",va="center",color=tc,fontsize=13,fontweight="bold")
        ax.text(x+w/2,y+0.55,b_,ha="center",va="center",color=tc,fontsize=8.6,wrap=True)
        if i<3:
            ax.add_patch(FancyArrowPatch((x+w+0.01,y+0.75),(x+w+gap-0.01,y+0.75),arrowstyle="-|>",mutation_scale=16,color=GOLD,lw=2.2))
        x+=w+gap
    return save(fig,"plat_phases.png")

ARCH=diagram_arch(); PHASES=diagram_phases()

prs=Presentation(); prs.slide_width=Inches(13.333); prs.slide_height=Inches(7.5)
SW,SH=prs.slide_width,prs.slide_height; blank=prs.slide_layouts[6]

def slide():
    s=prs.slides.add_slide(blank)
    r=s.shapes.add_shape(1,0,0,SW,SH); r.fill.solid(); r.fill.fore_color.rgb=cBG; r.line.fill.background(); r.shadow.inherit=False
    s.shapes._spTree.remove(r._element); s.shapes._spTree.insert(2,r._element); return s
def box(s,x,y,w,h,fill=None,line=None,lw=1.0,rd=True):
    shp=s.shapes.add_shape(5 if rd else 1,Inches(x),Inches(y),Inches(w),Inches(h))
    if fill is None: shp.fill.background()
    else: shp.fill.solid(); shp.fill.fore_color.rgb=fill
    if line is None: shp.line.fill.background()
    else: shp.line.color.rgb=line; shp.line.width=Pt(lw)
    shp.shadow.inherit=False; return shp
def txt(s,x,y,w,h,runs,align=PP_ALIGN.LEFT,anchor=MSO_ANCHOR.TOP,sa=6):
    tb=s.shapes.add_textbox(Inches(x),Inches(y),Inches(w),Inches(h)); tf=tb.text_frame; tf.word_wrap=True; tf.vertical_anchor=anchor
    first=True
    if isinstance(runs,str): runs=[[(runs,18,cTEXT,False)]]
    for para in runs:
        p=tf.paragraphs[0] if first else tf.add_paragraph(); first=False
        p.alignment=align; p.space_after=Pt(sa); p.space_before=Pt(0)
        if isinstance(para,tuple): para=[para]
        for (t,sz,col,bold) in para:
            r=p.add_run(); r.text=t; r.font.size=Pt(sz); r.font.color.rgb=col; r.font.bold=bold; r.font.name="Segoe UI"
    return tb
def tag(s,t): box(s,0.7,0.55,0.12,0.42,fill=cGOLD,rd=False); txt(s,0.95,0.5,11,0.5,[[(t.upper(),13,cGOLD,True)]])
def header(s,t): txt(s,0.7,0.95,12.2,1.0,[[(t,30,cWHITE,True)]])
def aline(s): box(s,0.7,1.75,1.2,0.07,fill=cGOLD,rd=False)
def pic(s,p,x,y,w=None,h=None):
    kw={}
    if w: kw["width"]=Inches(w)
    if h: kw["height"]=Inches(h)
    return s.shapes.add_picture(p,Inches(x),Inches(y),**kw)
def card(s,x,y,w,h,head,body,hc=cGOLD):
    box(s,x,y,w,h,fill=cCARD,line=cTEAL,lw=1.0)
    txt(s,x+0.18,y+0.13,w-0.36,h-0.26,[[(head,14.5,hc,True)],[(body,12,cTEXT,False)]],sa=4)

# 1 Title
s=slide()
box(s,0,3.0,13.333,0.06,fill=cGOLD,rd=False)
txt(s,1,0.9,11.3,0.6,[[("АЛЬЯНС · ДАСТУРИЙ ТАЪМИНОТ",16,cGOLD,True)]],align=PP_ALIGN.CENTER)
txt(s,1,3.25,11.3,1.6,[[("АЛЬЯНС РАҚАМЛИ",40,cWHITE,True)],[("ПЛАТФОРМАСИ",40,cGOLD,True)]],align=PP_ALIGN.CENTER)
txt(s,1,5.4,11.3,1.2,
    [[("Аъзолар · маҳсулот · муаммо · лойиҳа · йиғилиш · молия — битта тизимда",18,cMUT,False)],
     [("QQMIQ негизида:  Telegram bot + Web admin · Node.js + PostgreSQL",14,cTEAL,True)]],align=PP_ALIGN.CENTER,sa=8)

# 2 Nima uchun
s=slide(); tag(s,"Нима учун керак"); header(s,"Битта платформа — барча функция"); aline(s)
pts=["Аъзолар ва маҳсулотлар базаси — 663 корхона, умумий каталог.",
     "Муаммолар канали — аъзо муаммосини йиғиб, Кенгаш/ҳокимиятга олиб чиқади.",
     "Мега лойиҳалар — йирик буюртмани аъзолар консорциум бўлиб бажаради.",
     "Онлайн йиғилиш ва овоз — Telegram орқали (овоз чекови 15%).",
     "Харажатлар шаффофлиги — барча кирим/чиқим ҳужжат билан очиқ dashboard.",
     "Кадр тайёрлаш ва умумий маркетинг модуллари."]
txt(s,0.75,2.0,11.8,4.6,[[("•  ",16,cGOLD,True),(p,16,cTEXT,False)] for p in pts],sa=12)

# 3 Architecture
s=slide(); tag(s,"Архитектура"); header(s,"Тизим тузилиши"); aline(s)
pic(s,ARCH,1.8,1.95,w=9.7)

# 4 Module map table
s=slide(); tag(s,"Модуллар харитаси"); header(s,"9 та модул — ҳолати"); aline(s)
rows=[("Аъзолар базаси","мавжуд","Member"),
      ("Маҳсулотлар каталоги","қисман","Product (янги)"),
      ("Муаммолар канали","йўқ","Issue (янги)"),
      ("Мега лойиҳалар","йўқ","MegaProject (янги)"),
      ("Йиғилиш + онлайн овоз","мавжуд","Meeting/Vote"),
      ("Харажатлар шаффофлиги","қисман","Expense (янги)"),
      ("Кадр тайёрлаш","йўқ","Training (янги)"),
      ("Умумий маркетинг","йўқ","Marketing (янги)"),
      ("Тизимли бошқарув","асос бор","Роллар + audit")]
stat_col={"мавжуд":cGREEN,"асос бор":cGREEN,"қисман":cAMBER,"йўқ":cRED}
y=2.0; box(s,0.75,y,11.85,0.5,fill=cGOLD)
txt(s,0.9,y,6.0,0.5,[[("Функция",12.5,cBG,True)]],anchor=MSO_ANCHOR.MIDDLE)
txt(s,7.0,y,2.2,0.5,[[("Ҳолат",12.5,cBG,True)]],anchor=MSO_ANCHOR.MIDDLE)
txt(s,9.3,y,3.2,0.5,[[("Модул",12.5,cBG,True)]],anchor=MSO_ANCHOR.MIDDLE)
y+=0.5
for i,(f,stt,m) in enumerate(rows):
    bg=cCARD if i%2 else cBG2
    box(s,0.75,y,11.85,0.5,fill=bg)
    txt(s,0.9,y,6.0,0.5,[[(f,12,cTEXT,False)]],anchor=MSO_ANCHOR.MIDDLE)
    txt(s,7.0,y,2.2,0.5,[[(stt,12,stat_col[stt],True)]],anchor=MSO_ANCHOR.MIDDLE)
    txt(s,9.3,y,3.2,0.5,[[(m,11.5,cMUT,False)]],anchor=MSO_ANCHOR.MIDDLE)
    y+=0.5

# helper for 2-card module slides
def two_cards(tagtxt,title,c1,c2):
    s=slide(); tag(s,tagtxt); header(s,title); aline(s)
    card(s,0.7,2.1,5.9,3.6,c1[0],c1[1]); card(s,6.75,2.1,5.85,3.6,c2[0],c2[1]); return s

two_cards("Модуллар 1–2","База ва каталог",
  ("1. Ишлаб чиқарувчилар базаси (Member)",
   "663 корхона импорт қилинади (ҳозир 77). Қўшилади: йиллик қувват, қиймат, хом ашё эҳтиёжи. "
   "Қидирув/фильтр: туман, маҳсулот, қувват бўйича."),
  ("2. Маҳсулотлар каталоги (Product — янги)",
   "Ҳар бир аъзо маҳсулоти: ном, тур, TIF TN код, ўлчов, қувват, нарх, сертификат, фото. "
   "Умумий каталог → экспорт/маркетинг ва биргаликда харид манбаси."))

two_cards("Модуллар 3–4","Муаммо ва мега лойиҳа",
  ("3. Муаммолар канали (Issue — янги)",
   "Аъзо муаммо юборади (газ, кредит, божхона, логистика, сертификат...). Ўхшаш муаммолар «мен ҳам» "
   "овози йиғади → энг долзарблари Кенгаш кун тартибига / расмий хатга (ПҚ-365 лобби) чиқади."),
  ("4. Мега лойиҳалар (MegaProject — янги)",
   "Бир корхона кўтара олмайдиган йирик буюртма (Таллимаржон, «Янги Ўзбекистон» массиви) аъзолар "
   "консорциуми орқали бажарилади. Ҳар аъзо роли ва улуши (%) белгиланади."))

two_cards("Модуллар 5–6","Овоз ва шаффофлик",
  ("5. Йиғилиш ва онлайн овоз (Meeting/Vote)",
   "Кворум текшируви; овоз Telegram бот орқали (аъзо = INN билан аутентификация). Овоз чекови 15% "
   "(устав 4.5-банд). Натижа ва протокол автоматик, оммавий кўринади."),
  ("6. Харажатлар шаффофлиги (Expense — янги)",
   "Барча кирим/чиқим очиқ: категория бўйича, ҳар йирик харажатга ҳужжат (чек/шартнома) илова. "
   "Оммавий молиявий dashboard → ишончни оширади (ишончсизлик рискига ечим)."))

two_cards("Модуллар 7–8","Кадр ва маркетинг",
  ("7. Кадр тайёрлаш (Training — янги)",
   "ПҚ-365 малака ошириш дастури (600+ тингловчи) билан интеграция. Семинар/онлайн/сертификат курси, "
   "ҳамкор (Ўзстандарт, университет), рўйхатдан ўтиш ва сертификат бериш."),
  ("8. Умумий маркетинг (Marketing — янги)",
   "Ягона бренд остида тарғибот (ПҚ-365: тарғибот харажати 50–100% қопланади). Умумий онлайн каталог, "
   "кўргазмаларда ягона стенд, «Қашқадарё сифати» ва Certificate of Origin тарғиботи."))

# 9 module 9
s=slide(); tag(s,"Модул 9"); header(s,"Тизимли бошқарув"); aline(s)
g=[("Роллар","Раис · Кенгаш аъзоси · Ижроия директор · Комиссия раҳбари · Аъзо · Кузатувчи."),
   ("Аудит лог","Ҳар бир муҳим амал (харид танлови, харажат, овоз) логланади — ким/қачон."),
   ("Билдиришномалар","Telegram орқали: бадал муддати, сертификат тугаши, янги муаммо/лойиҳа."),
   ("Ҳисоботлар","Аъзолар/маҳсулот/экспорт/молия бўйича автоматик dashboard.")]
x=0.7
for i,(h,b) in enumerate(g):
    card(s,0.7+(i%2)*6.05,2.1+(i//2)*1.95,5.9,1.75,h,b)

# 10 phases
s=slide(); tag(s,"Татбиқ фазалари"); header(s,"Босқичма-босқич жорий этиш"); aline(s)
pic(s,PHASES,1.4,2.4,w=10.6)
txt(s,1.4,5.6,10.6,0.8,[[("Мавжуд QQMIQ MVP устига қурилади — нол дан бошланмайди.",14,cTEAL,True)]],align=PP_ALIGN.CENTER)

# 11 call
s=slide(); box(s,0,3.0,13.333,0.06,fill=cGOLD,rd=False)
txt(s,1,1.1,11.3,0.6,[[("ХУЛОСА",16,cGOLD,True)]],align=PP_ALIGN.CENTER)
txt(s,1,3.1,11.3,1.6,[[("Битта платформа —",34,cWHITE,True)],[("бутун альянсни шаффоф бошқаради",34,cGOLD,True)]],align=PP_ALIGN.CENTER,sa=4)
txt(s,1,5.4,11.3,0.8,[[("Telegram bot · Web admin · оммавий dashboard · 9 модул · 4 фаза",16,cMUT,False)]],align=PP_ALIGN.CENTER)

prs.save(os.path.join(BASE,"Платформа_тақдимот.pptx"))
print("OK", len(prs.slides._sldIdLst))
