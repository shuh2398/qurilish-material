# -*- coding: utf-8 -*-
"""Qashqadaryo Qurilish Materiallari Alyansi — PPTX generator (Cyrillic)."""
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR

BASE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(BASE, "_assets")
os.makedirs(ASSETS, exist_ok=True)

# ---- palette ----
BG   = "#0F2940"
BG2  = "#16395C"
GOLD = "#F2A900"
TEAL = "#3AA6B9"
TEXT = "#F4F7FA"
MUT  = "#AEBFCF"
CARD = "#1C4straight"  # placeholder not used

cBG   = RGBColor(0x0F,0x29,0x40)
cBG2  = RGBColor(0x16,0x39,0x5C)
cGOLD = RGBColor(0xF2,0xA9,0x00)
cTEAL = RGBColor(0x3A,0xA6,0xB9)
cTEXT = RGBColor(0xF4,0xF7,0xFA)
cMUT  = RGBColor(0xAE,0xBF,0xCF)
cCARD = RGBColor(0x1B,0x44,0x68)
cWHITE= RGBColor(0xFF,0xFF,0xFF)

plt.rcParams["font.family"] = "DejaVu Sans"
plt.rcParams["font.size"] = 13
plt.rcParams["text.color"] = TEXT
plt.rcParams["axes.edgecolor"] = MUT

def save(fig, name):
    p = os.path.join(ASSETS, name)
    fig.savefig(p, dpi=200, transparent=True, bbox_inches="tight", pad_inches=0.1)
    plt.close(fig)
    return p

# ============ CHARTS ============

def chart_segments():
    seg = ["Цемент","Бетон","Пластмасса\nсантехника","Бўр","Алюмин\nбуюмлар"]
    val = [1041, 498, 226, 176, 131]  # mlrd so'm (~)
    fig, ax = plt.subplots(figsize=(7.2,3.8))
    bars = ax.barh(seg[::-1], val[::-1], color=[TEAL,TEAL,TEAL,TEAL,GOLD][::-1])
    bars[-1].set_color(GOLD)
    for b,v in zip(bars, val[::-1]):
        ax.text(v+12, b.get_y()+b.get_height()/2, f"{v} млрд", va="center", color=TEXT, fontsize=12)
    ax.set_xlim(0,1200)
    ax.set_xticks([])
    for s in ["top","right","bottom","left"]:
        ax.spines[s].set_visible(False)
    ax.tick_params(colors=TEXT, labelsize=12)
    ax.set_title("Энг йирик сегментлар (2026 қиймат, млрд сўм)", color=GOLD, fontsize=14, pad=12, loc="left")
    return save(fig, "segments.png")

def chart_concentration():
    fig, axes = plt.subplots(1,2, figsize=(7.6,3.6))
    # Sement
    ax=axes[0]
    ax.pie([95,5], colors=[GOLD,"#33526e"], startangle=90,
           wedgeprops=dict(width=0.42, edgecolor=BG))
    ax.text(0,0,"95%", ha="center", va="center", color=TEXT, fontsize=22, fontweight="bold")
    ax.set_title("Цемент — монополия\n(1 завод, HHI 9041)", color=TEXT, fontsize=12.5)
    # Beton
    ax=axes[1]
    ax.pie([19,81], colors=[TEAL,"#33526e"], startangle=90,
           wedgeprops=dict(width=0.42, edgecolor=BG))
    ax.text(0,0,"19%", ha="center", va="center", color=TEXT, fontsize=22, fontweight="bold")
    ax.set_title("Бетон — парчаланган\n(221 корхона, HHI 828)", color=TEXT, fontsize=12.5)
    fig.suptitle("Энг йирик ўйинчи улуши", color=GOLD, fontsize=14, y=1.02)
    return save(fig, "concentration.png")

def chart_finance_donut():
    labels=["Поғонали бадал","Хизмат комиссияси","Давлат кўмаги","Грантлар","Банк линияси"]
    vals=[25,25,25,15,10]
    cols=[GOLD,TEAL,"#5e8cb0","#c98a2b","#7fb5c2"]
    fig, ax = plt.subplots(figsize=(6.6,4.2))
    w,_ = ax.pie(vals, colors=cols, startangle=90, wedgeprops=dict(width=0.42, edgecolor=BG))
    ax.legend(labels, loc="center left", bbox_to_anchor=(0.92,0.5),
              frameon=False, labelcolor=TEXT, fontsize=12)
    ax.text(0,0,"Молия\nманбалари", ha="center", va="center", color=TEXT, fontsize=14, fontweight="bold")
    return save(fig, "finance.png")

def diagram_solution():
    fig, ax = plt.subplots(figsize=(8.6,4.6))
    ax.set_xlim(0,10); ax.set_ylim(0,10); ax.axis("off")
    # center
    cx,cy=5,5
    circ=plt.Circle((cx,cy),1.45, color=GOLD, zorder=3)
    ax.add_patch(circ)
    ax.text(cx,cy,"АЛЬЯНС", ha="center", va="center", color=BG, fontsize=17, fontweight="bold", zorder=4)
    spokes=["Коллектив\nхарид","Логистика","Экспорт","Сертификат","Имтиёз","Лобби"]
    import math
    n=len(spokes)
    for i,s in enumerate(spokes):
        ang=math.pi/2 - i*2*math.pi/n
        x=cx+3.4*math.cos(ang); y=cy+3.1*math.sin(ang)
        ax.add_patch(FancyArrowPatch((cx+1.4*math.cos(ang),cy+1.4*math.sin(ang)),(x-0.05*math.cos(ang),y-0.05*math.sin(ang)),
                     arrowstyle="-", color=TEAL, lw=2, zorder=1))
        box=FancyBboxPatch((x-1.05,y-0.5),2.1,1.0, boxstyle="round,pad=0.05,rounding_size=0.2",
                           fc=cCARD.__str__() if False else "#1B4468", ec=TEAL, lw=1.5, zorder=2)
        ax.add_patch(box)
        ax.text(x,y,s, ha="center", va="center", color=TEXT, fontsize=12, zorder=3)
    return save(fig, "solution.png")

def diagram_valuechain():
    fig, ax = plt.subplots(figsize=(9.2,2.4))
    ax.set_xlim(0,10); ax.set_ylim(0,2.4); ax.axis("off")
    steps=["Хом ашё\n(кон)","Цемент","Бетон","Темир-бетон","Тайёр\nконструкция"]
    cols=[TEAL,"#5e8cb0",TEAL,"#5e8cb0",GOLD]
    x=0.2; w=1.62; gap=0.34; y=0.6
    for i,(s,c) in enumerate(zip(steps,cols)):
        box=FancyBboxPatch((x,y),w,1.1, boxstyle="round,pad=0.03,rounding_size=0.12",
                           fc=c, ec="none")
        ax.add_patch(box)
        ax.text(x+w/2,y+0.55,s, ha="center", va="center",
                color=(BG if c==GOLD else TEXT), fontsize=12.5, fontweight="bold")
        if i<len(steps)-1:
            ax.add_patch(FancyArrowPatch((x+w+0.02,y+0.55),(x+w+gap-0.02,y+0.55),
                         arrowstyle="-|>", mutation_scale=20, color=GOLD, lw=2.5))
        x+=w+gap
    ax.set_title("Қиймат занжири альянс ичида (ички кооперация)", color=GOLD, fontsize=14, loc="left", pad=8)
    return save(fig, "valuechain.png")

def chart_roadmap():
    tasks=["Ташаббускорлар + анкета","Танишув учрашуви","Устав → таъсис йиғилиши",
           "Юридик рўйхат","Тезкор ғалабалар","Савдо уйи + экспорт"]
    starts=[0,4,6,10,16,24]
    ends=[4,6,10,13,24,36]
    fig, ax = plt.subplots(figsize=(8.8,3.8))
    for i,(t,s,e) in enumerate(zip(tasks,starts,ends)):
        ax.barh(i, e-s, left=s, color=(GOLD if i>=4 else TEAL), height=0.55, zorder=3)
        ax.text(s+0.3,i, t, va="center", ha="left", color=BG if False else "#0c1c2b",
                fontsize=11, fontweight="bold", zorder=4)
    ax.set_yticks([])
    ax.invert_yaxis()
    ax.set_xlabel("Ҳафта", color=TEXT)
    ax.set_xlim(0,38)
    ax.grid(axis="x", color="#2c4d6b", zorder=0)
    for sp in ["top","right","left"]:
        ax.spines[sp].set_visible(False)
    ax.tick_params(colors=TEXT)
    ax.set_title("Йўл харитаси (ҳафталар)", color=GOLD, fontsize=14, loc="left", pad=10)
    return save(fig, "roadmap.png")

imgs = {
    "segments": chart_segments(),
    "concentration": chart_concentration(),
    "finance": chart_finance_donut(),
    "solution": diagram_solution(),
    "valuechain": diagram_valuechain(),
    "roadmap": chart_roadmap(),
}

# ============ PPTX ============
prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
SW, SH = prs.slide_width, prs.slide_height
blank = prs.slide_layouts[6]

def slide():
    s = prs.slides.add_slide(blank)
    r = s.shapes.add_shape(1, 0, 0, SW, SH)  # rectangle bg
    r.fill.solid(); r.fill.fore_color.rgb = cBG
    r.line.fill.background()
    r.shadow.inherit = False
    s.shapes._spTree.remove(r._element); s.shapes._spTree.insert(2, r._element)
    return s

def box(s, x, y, w, h, fill=None, line=None, line_w=1.0, round_=True):
    shp = s.shapes.add_shape(5 if round_ else 1, Inches(x),Inches(y),Inches(w),Inches(h))
    if fill is None:
        shp.fill.background()
    else:
        shp.fill.solid(); shp.fill.fore_color.rgb = fill
    if line is None:
        shp.line.fill.background()
    else:
        shp.line.color.rgb = line; shp.line.width = Pt(line_w)
    shp.shadow.inherit = False
    return shp

def txt(s, x, y, w, h, runs, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, sp_after=6):
    tb = s.shapes.add_textbox(Inches(x),Inches(y),Inches(w),Inches(h))
    tf = tb.text_frame; tf.word_wrap = True
    tf.vertical_anchor = anchor
    first=True
    if isinstance(runs, str):
        runs=[[(runs, 18, cTEXT, False)]]
    for para in runs:
        p = tf.paragraphs[0] if first else tf.add_paragraph()
        first=False
        p.alignment = align; p.space_after = Pt(sp_after); p.space_before = Pt(0)
        if isinstance(para, tuple): para=[para]
        for (t,sz,col,bold) in para:
            r=p.add_run(); r.text=t
            r.font.size=Pt(sz); r.font.color.rgb=col; r.font.bold=bold
            r.font.name="Segoe UI"
    return tb

def tag(s, text):
    box(s, 0.7, 0.55, 0.12, 0.42, fill=cGOLD, round_=False)
    txt(s, 0.95, 0.5, 9, 0.5, [[(text.upper(), 13, cGOLD, True)]])

def header(s, title):
    tag_done=False
    txt(s, 0.7, 0.95, 12, 1.0, [[(title, 30, cWHITE, True)]])

def accent_line(s):
    box(s, 0.7, 1.75, 1.2, 0.07, fill=cGOLD, round_=False)

def pic(s, path, x, y, w=None, h=None):
    kw={}
    if w: kw["width"]=Inches(w)
    if h: kw["height"]=Inches(h)
    return s.shapes.add_picture(path, Inches(x),Inches(y), **kw)

def card(s, x,y,w,h, head, body):
    box(s, x,y,w,h, fill=cCARD, line=cTEAL, line_w=1.0)
    txt(s, x+0.18, y+0.14, w-0.36, h-0.28,
        [[(head, 14.5, cGOLD, True)], [(body, 12, cTEXT, False)]], sp_after=4)

# ---- Slide 1: Title ----
s=slide()
box(s, 0,0,SW.inches if False else 13.333, 7.5, fill=cBG2, round_=False)
box(s, 0,0,13.333,7.5, fill=None)  # noop
# gold band
box(s, 0, 3.0, 13.333, 0.06, fill=cGOLD, round_=False)
txt(s, 1.0, 0.9, 11.3, 0.6, [[("ТАЪСИС ТАҚДИМОТИ · 0-БОСҚИЧ", 16, cGOLD, True)]], align=PP_ALIGN.CENTER)
txt(s, 1.0, 3.25, 11.3, 2.0,
    [[("ҚАШҚАДАРЁ ҚУРИЛИШ МАТЕРИАЛЛАРИ", 40, cWHITE, True)],
     [("АЛЬЯНСИ", 40, cGOLD, True)]], align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.TOP)
txt(s, 1.0, 5.4, 11.3, 0.8,
    [[("«Бирга — кучлироқ, арзонроқ, экспортга қодирроқ»", 20, cMUT, False)]], align=PP_ALIGN.CENTER)

# ---- Slide 2: Problem ----
s=slide(); tag(s,"Муаммо"); header(s,"Бозор парчаланган ва номутаносиб"); accent_line(s)
pts=[("663 ишлаб чиқарувчи, аммо ҳар бири алоҳида курашади."),
     ("Бетон бўйича 221 корхона, энг йириги атиги 19%."),
     ("Цемент — амалда монополия (~95% бир завод)."),
     ("Талаб катта (уй-жой, Талимаржон, Муборак), лекин ғишт/инерт/асфальт етишмайди.")]
runs=[[("• ",16,cGOLD,True),(p,16,cTEXT,False)] for p in pts]
txt(s, 0.75, 2.0, 6.0, 4.0, runs, sp_after=12)
pic(s, imgs["segments"], 6.7, 2.0, w=6.2)
# stat strip
stats=[("663","корхона"),("221","бетон"),("~2.67 трлн","и.ч. 2026"),("16","туман")]
x=0.75
for n,l in stats:
    box(s, x, 6.05, 1.45, 1.05, fill=cCARD, line=cTEAL)
    txt(s, x, 6.12, 1.45, 0.6, [[(n,19,cGOLD,True)]], align=PP_ALIGN.CENTER)
    txt(s, x, 6.62, 1.45, 0.4, [[(l,11,cMUT,False)]], align=PP_ALIGN.CENTER)
    x+=1.55

# ---- Slide 3: Concentration ----
s=slide(); tag(s,"Муаммо · концентрация"); header(s,"Цемент монополия, бетон парчаланган"); accent_line(s)
pic(s, imgs["concentration"], 1.4, 2.1, w=7.2)
txt(s, 8.9, 2.4, 4.0, 4.0,
    [[("Икки қутб:",16,cGOLD,True)],
     [("Цемент — 1 ўйинчи 95% (нарх диктат қилади).",13.5,cTEXT,False)],
     [("Бетон — 221 майда корхона, ҳеч ким кучли эмас.",13.5,cTEXT,False)],
     [(" ",8,cTEXT,False)],
     [("Альянс — майда корхоналарни бирлаштириб, харид ва нархда мувозанат яратади.",13.5,cTEAL,True)]], sp_after=10)

# ---- Slide 4: Solution ----
s=slide(); tag(s,"Ечим"); header(s,"Битта уюшма — олти йўналиш"); accent_line(s)
pic(s, imgs["solution"], 2.4, 1.95, w=8.5)

# ---- Slide 5: Members ----
s=slide(); tag(s,"Аъзолар"); header(s,"Ким аъзо бўлади"); accent_line(s)
mem=[("Йирик заводлар","CONCH — лангар (anchor) аъзо"),
     ("Ўрта ва майда ишлаб чиқарувчилар","Асосий аъзолик ядроси — энг кўп фойда"),
     ("Хом ашё кон эгалари","Барқарор таъминот, тўғридан-тўғри шартнома"),
     ("ЭИЗ резидентлари","Имтиёзли ишлаб чиқариш"),
     ("Банклар ва университетлар","Ҳамкор (овозсиз) — техник/молиявий кўмак")]
y=2.05
for h,b in mem:
    box(s, 0.75, y, 11.8, 0.92, fill=cCARD, line=cTEAL)
    txt(s, 0.95, y+0.12, 5.0, 0.7, [[(h,16,cGOLD,True)]], anchor=MSO_ANCHOR.MIDDLE)
    txt(s, 6.1, y+0.12, 6.3, 0.7, [[(b,14,cTEXT,False)]], anchor=MSO_ANCHOR.MIDDLE)
    y+=1.02

# ---- Slide 6: Legal form ----
s=slide(); tag(s,"Ҳуқуқий шакл"); header(s,"Икки босқичли модель"); accent_line(s)
steps=[("1-БОСҚИЧ","Уюшма","Тез рўйхатдан ўтади · лобби ва координация · нотижорат"),
       ("2-БОСҚИЧ","Кластер (ПҚ-139)","Давлат кўмаги · «Савдо уйи» (МЧЖ) орқали тижорат")]
y=2.2
for t,h,b in steps:
    box(s, 0.9, y, 11.5, 1.35, fill=cCARD, line=cTEAL, line_w=1.5)
    txt(s, 1.15, y+0.18, 2.4, 1.0, [[(t,15,cGOLD,True)]], anchor=MSO_ANCHOR.MIDDLE)
    txt(s, 3.6, y+0.16, 8.6, 1.1,
        [[(h,20,cWHITE,True)],[(b,13.5,cMUT,False)]], anchor=MSO_ANCHOR.MIDDLE, sp_after=3)
    y+=1.62
txt(s, 0.9, 5.7, 11.5, 1.0,
    [[("→ «Ўзсаноатқурилишматериаллари» уюшмасига ҳудудий бўғин сифатида уланиш (республика имтиёзлари).",14,cTEAL,True)]])

# ---- Slide 7: Governance (org chart via shapes) ----
s=slide(); tag(s,"Бошқарув"); header(s,"Бошқарув структураси"); accent_line(s)
def gbox(x,y,w,h,t,fill,tc=cTEXT,sz=14,bold=True):
    box(s,x,y,w,h, fill=fill, line=cTEAL)
    txt(s,x,y, w,h, [[(t,sz,tc,bold)]], align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
gbox(4.4,2.0,4.5,0.7,"Умумий йиғилиш (олий орган)",cGOLD,tc=cBG)
gbox(4.4,2.95,4.5,0.7,"Бошқарув кенгаши (7–9 аъзо)",cCARD)
gbox(4.4,3.9,4.5,0.7,"Ижро дирекцияси (раис + аппарат)",cCARD)
coms=["Харид /\nтаъминот","Экспорт /\nмаркетинг","Сифат /\nлаборатория","Имтиёз /\nҳуқуқ (лобби)","Умумий\nхизматлар"]
x=0.85
for c in coms:
    gbox(x,5.15,2.25,1.15,c,cBG2,sz=12.5)
    x+=2.42
txt(s, 0.85, 6.55, 11.6, 0.7,
    [[("Монополияга қарши ҳимоя: битта аъзо овози 15% дан ошмайди.",13.5,cTEAL,True)]])

# ---- Slides 8-10: Value-add 15 ----
va=[("1. Умумий улгуржи харид","Цемент, арматура, кимё → 5–15% чегирма."),
    ("2. Лаборатория ва сифат","Ўзстандарт билан умумий лаборатория, улушли тўлов."),
    ("3. Умумий экспорт канали","Термиз–Мозори Шариф, ягона бренд, Certificate of Origin."),
    ("4. Имтиёзлардан бирга","ПҚ-365, ПҚ-139/ПҚ-44 — марказлашган ариза."),
    ("5. Билим ва кадр","Хорижий мутахассис билан биргаликда ўқитиш (ПҚ-126)."),
    ("6. Маркетинг ва кўргазма","Ягона бренд, форум, ярмарка, умумий стенд."),
    ("7. Рақамли платформа","Барча функция битта тизимда (QQMIQ)."),
    ("8. Умумий хизматлар маркази","Юрист, хавфсизлик, бухгалтерия/IFRS, рақамлаштириш."),
    ("9. Мега-лойиҳа консорциуми","Йирик буюртмани аъзолар бирга бажаради."),
    ("10. «Қашқадарё сифати» бренди","Умумий сифат белгиси → ишонч + нарх устамаси."),
    ("11. Бозор маълумотлари","Нарх индекси, талаб прогнози, лойиҳа мониторинги."),
    ("12. Саноат симбиози","Бир корхона чиқиндиси бошқасига хом ашё."),
    ("13. Ички низоларни ҳал қилиш","Медиация/арбитраж — судга бормай, тез ва арзон."),
    ("14. Жамоавий ижтимоий пакет","Ходимлар учун арзон соғлиқ суғуртаси."),
    ("15. Ички кооперация","Аъзолар бир-бирига мижоз, етказиб берувчи, субпудратчи.")]
groups=[(va[0:6],"Аъзога аниқ фойда (1–6)","1/3"),
        (va[6:11],"Аъзога аниқ фойда (7–11)","2/3"),
        (va[11:15],"Аъзога аниқ фойда (12–15)","3/3")]
for items,title,part in groups:
    s=slide(); tag(s,f"Қўшилган қиймат · {part}"); header(s,title); accent_line(s)
    cols=3
    cw=3.95; ch=1.55; gx=0.18; gy=0.22; x0=0.7; y0=2.05
    for i,(h,b) in enumerate(items):
        r=i//cols; c=i%cols
        card(s, x0+c*(cw+gx), y0+r*(ch+gy), cw, ch, h, b)

# ---- Slide 10a: Raqamli platforma — arxitektura ----
def diagram_platform():
    fig,ax=plt.subplots(figsize=(9.4,4.4)); ax.set_xlim(0,10); ax.set_ylim(0,10); ax.axis("off")
    def b(x,y,w,h,t,fc,tc=TEXT,fs=12):
        ax.add_patch(FancyBboxPatch((x,y),w,h,boxstyle="round,pad=0.04,rounding_size=0.15",fc=fc,ec="none"))
        ax.text(x+w/2,y+h/2,t,ha="center",va="center",color=tc,fontsize=fs,fontweight="bold")
    ax.text(0.2,9.4,"Интерфейс",color=GOLD,fontsize=11.5,fontweight="bold")
    b(0.4,8.0,4.3,1.05,"Telegram bot\n(аъзолар)",TEAL,tc=BG)
    b(5.3,8.0,4.3,1.05,"Web admin\n(бошқарув)",TEAL,tc=BG)
    ax.text(0.2,7.05,"Ядро",color=GOLD,fontsize=11.5,fontweight="bold")
    b(0.4,5.7,9.2,0.95,"Node.js  +  PostgreSQL  (QQMIQ негизи)","#27628a",fs=13.5)
    ax.add_patch(FancyArrowPatch((2.5,8.0),(2.5,6.7),arrowstyle="-|>",mutation_scale=16,color=GOLD,lw=2))
    ax.add_patch(FancyArrowPatch((7.45,8.0),(7.45,6.7),arrowstyle="-|>",mutation_scale=16,color=GOLD,lw=2))
    ax.text(0.2,4.85,"Модуллар",color=GOLD,fontsize=11.5,fontweight="bold")
    mods=["Аъзолар","Маҳсулот\nкаталоги","Муаммолар\nканали","Мега\nлойиҳалар",
          "Йиғилиш/\nовоз","Харажат\nшаффофлиги","Кадр","Маркетинг"]
    x=0.4; w=1.12; gap=0.135; y=3.1
    for m in mods:
        b(x,y,w,1.3,m,"#1B4468",fs=9)
        ax.add_patch(FancyArrowPatch((x+w/2,4.6),(x+w/2,y+1.3),arrowstyle="-",color=TEAL,lw=1.1))
        x+=w+gap
    ax.add_patch(FancyArrowPatch((5.0,5.7),(5.0,4.62),arrowstyle="-",color=TEAL,lw=1.3))
    return save(fig,"alyans_platform_arch.png")
PLAT_ARCH=diagram_platform()

s=slide(); tag(s,"Рақамли платформа"); header(s,"Дастурий таъминот — битта тизим"); accent_line(s)
s.shapes.add_picture(PLAT_ARCH, Inches(2.1), Inches(1.95), width=Inches(9.1))
txt(s, 0.7, 6.55, 12.0, 0.7,
    [[("Аъзо · маҳсулот · муаммо · лойиҳа · йиғилиш · молия — QQMIQ негизида (Telegram bot + Web admin).",13,cTEAL,True)]],
    align=PP_ALIGN.CENTER)

# ---- Slide 10b: Platforma modullari ----
s=slide(); tag(s,"Рақамли платформа"); header(s,"9 та модул"); accent_line(s)
pmods=[("Аъзолар базаси","663 корхона, қувват, хом ашё эҳтиёжи."),
       ("Маҳсулотлар каталоги","Ном, TIF TN код, нарх, сертификат — умумий каталог."),
       ("Муаммолар канали","Аъзо муаммоси → «мен ҳам» овози → Кенгаш/лобби."),
       ("Мега лойиҳалар","Йирик буюртма консорциуми, улуш (%) билан."),
       ("Йиғилиш + онлайн овоз","Telegram орқали, овоз чекови 15%."),
       ("Харажатлар шаффофлиги","Очиқ dashboard, ҳар харажатга ҳужжат."),
       ("Кадр тайёрлаш","ПҚ-365 малака ошириш, сертификат."),
       ("Умумий маркетинг","Ягона бренд, каталог, кўргазма стенди."),
       ("Тизимли бошқарув","Роллар, аудит лог, билдиришнома, ҳисобот.")]
cw=3.95; ch=1.5; gx=0.18; gy=0.2; x0=0.7; y0=2.05
for i,(h,b) in enumerate(pmods):
    r=i//3; c=i%3
    card(s, x0+c*(cw+gx), y0+r*(ch+gy), cw, ch, h, b)

# ---- Slide 11: World experience ----
s=slide(); tag(s,"Жаҳон тажрибаси"); header(s,"Модель асослари"); accent_line(s)
rows=[("Türkiye İMSAD","Туркия","«Соябон»: корхона+уюшма+университет аралаш"),
      ("CEMBUREAU","Европа","Миллий уюшмалар + лобби/вакиллик"),
      ("Наварра кластери","Испания","Давлат–хусусий–илм учлиги, R&D"),
      ("Дуал таълим (IHK)","Германия","Палата стандарти + корхона амалиёти"),
      ("Кластер ўқув маркази","Италия (Sassuolo)","Маҳаллий + хорижий усталар бирга ўқитади"),
      ("Confidi / SGR","Италия/Испания","Ўзаро кафиллик — арзон кредит")]
y=2.05; box(s,0.75,y,11.85,0.55, fill=cGOLD)
txt(s,0.9,y,3.3,0.55,[[("Модель",13,cBG,True)]],anchor=MSO_ANCHOR.MIDDLE)
txt(s,4.2,y,2.4,0.55,[[("Мамлакат",13,cBG,True)]],anchor=MSO_ANCHOR.MIDDLE)
txt(s,6.7,y,5.8,0.55,[[("Сабоқ",13,cBG,True)]],anchor=MSO_ANCHOR.MIDDLE)
y+=0.55
for i,(m,c,l) in enumerate(rows):
    f=cCARD if i%2 else cBG2
    box(s,0.75,y,11.85,0.68, fill=f)
    txt(s,0.9,y,3.3,0.68,[[(m,13,cGOLD,True)]],anchor=MSO_ANCHOR.MIDDLE)
    txt(s,4.2,y,2.4,0.68,[[(c,12.5,cTEXT,False)]],anchor=MSO_ANCHOR.MIDDLE)
    txt(s,6.7,y,5.8,0.68,[[(l,12.5,cTEXT,False)]],anchor=MSO_ANCHOR.MIDDLE)
    y+=0.68

# ---- Slide 12: Finance ----
s=slide(); tag(s,"Молиялаштириш"); header(s,"Молиялаштириш манбалари"); accent_line(s)
pic(s, imgs["finance"], 0.8, 2.2, w=6.4)
fin=[("Поғонали бадал","тоифага қараб"),("Хизмат комиссияси","харид/экспортдан фоиз"),
     ("Давлат кўмаги","ПҚ-139 / ПҚ-365"),("Грантлар","халқаро ташкилотлар"),
     ("Банк линияси","Ўзсаноатқурилишбанк")]
y=2.3
for h,b in fin:
    box(s,7.6,y,5.0,0.78, fill=cCARD, line=cTEAL)
    txt(s,7.8,y+0.1,4.7,0.6,[[(h,14.5,cGOLD,True),("  —  "+b,12,cMUT,False)]],anchor=MSO_ANCHOR.MIDDLE)
    y+=0.9

# ---- Slide 13: Roadmap ----
s=slide(); tag(s,"Йўл харитаси"); header(s,"Ташкил этиш босқичлари"); accent_line(s)
pic(s, imgs["roadmap"], 1.2, 2.1, w=10.9)

# ---- Slide 14: Risks ----
s=slide(); tag(s,"Рисклар ва ечимлар"); header(s,"Асосий рисклар → ечим"); accent_line(s)
risks=[("Йирик ўйинчи (CONCH) доминантлиги","Овоз чекови 15%, шаффоф нарх"),
       ("Рақобатчилар ўртасида ишончсизлик","Нейтрал оператор, NDA, агрегат маълумот"),
       ("«Қоғоздаги уюшма» (фаолсизлик)","6 ойда аниқ тезкор ғалаба KPI"),
       ("Антимонополия хавфи","Фақат харид/логистика, сотув нархига аралашмаслик"),
       ("Давлат кўмагига боғлиқлик","Хизмат комиссияси орқали ўз даромади")]
y=2.05; box(s,0.75,y,11.85,0.55, fill=cGOLD)
txt(s,0.9,y,5.6,0.55,[[("Риск",13,cBG,True)]],anchor=MSO_ANCHOR.MIDDLE)
txt(s,6.6,y,6.0,0.55,[[("Ечим",13,cBG,True)]],anchor=MSO_ANCHOR.MIDDLE)
y+=0.55
for i,(r,e) in enumerate(risks):
    f=cCARD if i%2 else cBG2
    box(s,0.75,y,11.85,0.8, fill=f)
    txt(s,0.9,y,5.6,0.8,[[(r,13,cTEXT,False)]],anchor=MSO_ANCHOR.MIDDLE)
    txt(s,6.6,y,6.0,0.8,[[(e,13,cTEAL,True)]],anchor=MSO_ANCHOR.MIDDLE)
    y+=0.86

# ---- Slide 15: Mega Alliance core ----
s=slide(); tag(s,"Стратегик истиқбол"); header(s,"Мега Альянс — ядро 3 лик"); accent_line(s)
core=[("А. Ўз молиявий институти","Инвестиция фонди + лизинг + ўзаро кафиллик. Аъзо капитал олади (Mondragón)."),
      ("Б. Ўз саноат зонаси","Умумий газ/электр/логистика; импорт ўрнини босувчи заводлар (ПҚ-139 + ЭИЗ)."),
      ("В. Вертикал кенгайиш","«Материалдан тайёр биногача» — пудрат, лойиҳалаш, девелопер (İMSAD).")]
x=0.7
for h,b in core:
    box(s,x,2.05,4.0,2.0, fill=cCARD, line=cGOLD, line_w=1.5)
    txt(s,x+0.2,2.2,3.6,1.8,[[(h,15.5,cGOLD,True)],[(b,12.5,cTEXT,False)]], sp_after=6)
    x+=4.13
pic(s, imgs["valuechain"], 1.6, 4.45, w=10.2)

# ---- Slide 16: Scale stages ----
s=slide(); tag(s,"Стратегик истиқбол"); header(s,"Миқёс босқичлари"); accent_line(s)
stg=[("1","Вилоят уюшмаси","Қашқадарё","Рўйхат, 15 хизмат, тезкор ғалабалар",cBG2),
     ("2","Кластер + Савдо уйи","Қашқадарё","ПҚ-139, МЧЖ тижорат, саноат зонаси пилот",cCARD),
     ("3","Мега Альянс","Вилоят → республика","Молиявий институт + технопарк + экотизим","#27628a"),
     ("4","Минтақавий ҳаб","Марказий Осиё / Афғонистон","Экспорт маркази (Термиз), миллий тармоқ",cGOLD)]
y=2.05
for num,h,scope,b,col in stg:
    c = col if isinstance(col,RGBColor) else RGBColor(int(col[1:3],16),int(col[3:5],16),int(col[5:7],16))
    box(s,0.75,y,11.85,1.05, fill=c, line=cTEAL)
    tc = cBG if (isinstance(col,RGBColor) and col==cGOLD) else cTEXT
    txt(s,0.95,y,0.9,1.05,[[(num,30,tc,True)]],align=PP_ALIGN.CENTER,anchor=MSO_ANCHOR.MIDDLE)
    txt(s,1.9,y+0.1,3.6,0.9,[[(h,17,tc,True)],[(scope,12,(cBG if tc==cBG else cMUT),False)]],anchor=MSO_ANCHOR.MIDDLE,sp_after=2)
    txt(s,5.7,y,6.7,1.05,[[(b,13.5,tc,False)]],anchor=MSO_ANCHOR.MIDDLE)
    y+=1.18

# ---- Slide 17: Call ----
s=slide()
box(s, 0, 3.0, 13.333, 0.06, fill=cGOLD, round_=False)
txt(s,1,1.0,11.3,0.6,[[("ЧАҚИРИҚ",16,cGOLD,True)]],align=PP_ALIGN.CENTER)
txt(s,1,3.1,11.3,1.8,
    [[("Бугун аъзо бўлинг —",36,cWHITE,True)],
     [("биринчи улгуржи харидда қатнашинг",36,cGOLD,True)]],align=PP_ALIGN.CENTER,sp_after=4)
txt(s,1,5.4,11.3,0.8,
    [[("Анкетани тўлдиринг   ·   Алоқа: ____________   ·   Тел: __________",18,cMUT,False)]],align=PP_ALIGN.CENTER)

out = os.path.join(BASE, "Альянс_тақдимот.pptx")
prs.save(out)
print("SAVED:", out)
print("Slides:", len(prs.slides._sldIdLst))
