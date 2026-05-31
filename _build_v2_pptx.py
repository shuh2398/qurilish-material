# -*- coding: utf-8 -*-
"""Қашқадарё Қурилиш Материаллари Альянси — тақдимотни (v2) PPTX га айлантириш."""
import re
from bs4 import BeautifulSoup
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml.ns import qn

# --- ранглар ---
BG     = RGBColor(0x0F, 0x29, 0x40)
BG2    = RGBColor(0x16, 0x39, 0x5C)
CARD   = RGBColor(0x1B, 0x3E, 0x5E)
ACCENT = RGBColor(0xF2, 0xA9, 0x00)
ACC2   = RGBColor(0x3A, 0xA6, 0xB9)
TEXT   = RGBColor(0xF4, 0xF7, 0xFA)
MUTED  = RGBColor(0xAE, 0xBF, 0xCF)
MONO   = RGBColor(0xE0, 0x58, 0x4A)
COMP   = RGBColor(0x2F, 0x97, 0xAA)
WHITE  = RGBColor(0xFF, 0xFF, 0xFF)
LINE   = RGBColor(0x2C, 0x4A, 0x66)

EMU_IN = 914400
SW, SH = 13.333, 7.5
ML, MR, MT = 0.62, 0.62, 0.34
USABLE_W = SW - ML - MR

# --- HTML тайёрлаш: 4 янги слайдни киритиш ---
with open('_v2_merged.html', encoding='utf-8') as f:
    html = f.read()
with open('_new_slides.html', encoding='utf-8') as f:
    new_slides = f.read()
html = html.replace('  <!-- 16 -->', new_slides + '  <!-- 16 -->', 1)

soup = BeautifulSoup(html, 'html.parser')
sections = soup.select('section.slide')

prs = Presentation()
prs.slide_width = Emu(int(SW * EMU_IN))
prs.slide_height = Emu(int(SH * EMU_IN))
blank = prs.slide_layouts[6]


def solid(shape, color):
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.fill.background()


def set_bg(slide):
    r = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0,
                               prs.slide_width, prs.slide_height)
    solid(r, BG)
    r.shadow.inherit = False
    # пастки акцент банди
    band = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0,
                                  Emu(int(SH * EMU_IN)) - Inches(0.06),
                                  prs.slide_width, Inches(0.06))
    solid(band, ACCENT)
    band.shadow.inherit = False
    slide.shapes._spTree.remove(r._element); slide.shapes._spTree.insert(2, r._element)
    return slide


def tb(slide, x, y, w, h, anchor=MSO_ANCHOR.TOP):
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = Inches(0.05); tf.margin_right = Inches(0.05)
    tf.margin_top = Inches(0.02); tf.margin_bottom = Inches(0.02)
    return box, tf


def runs_from_node(node, p, base_color, base_size, base_bold=False):
    """HTML тугун (b/strong акцент) → текст ранлари."""
    from bs4 import NavigableString, Tag
    def walk(n, bold, color):
        if isinstance(n, NavigableString):
            txt = str(n)
            if txt.strip() == '' and txt != ' ':
                return
            r = p.add_run(); r.text = txt
            r.font.size = Pt(base_size); r.font.bold = bold
            r.font.color.rgb = color; r.font.name = 'Segoe UI'
            return
        if isinstance(n, Tag):
            if n.name == 'br':
                p.add_run().text = '\n'; return
            nb = bold or n.name in ('b', 'strong')
            nc = ACCENT if n.name in ('b', 'strong') else color
            for c in n.children:
                walk(c, nb, nc)
    for c in node.children:
        walk(c, base_bold, base_color)


def add_para(tf, first=False):
    if first and not tf.paragraphs[0].runs and tf.paragraphs[0].text == '':
        return tf.paragraphs[0]
    return tf.add_paragraph()


def txt_clean(s):
    return re.sub(r'\s+', ' ', s).strip()


# --- слайдни қуриш ---
for sec in sections:
    slide = prs.slides.add_slide(blank)
    set_bg(slide)
    is_center = 'center' in sec.get('class', [])
    y = MT

    # болалар бўйича тартибли юриш
    children = [c for c in sec.children if getattr(c, 'name', None)]

    if is_center:
        # марказлашган муқова слайди
        _, tf = tb(slide, ML, 2.2, USABLE_W, 3.0, MSO_ANCHOR.MIDDLE)
        for ch in children:
            if ch.name == 'div' and 'tag' in ch.get('class', []):
                p = add_para(tf, True); p.alignment = PP_ALIGN.CENTER
                r = p.add_run(); r.text = txt_clean(ch.get_text()).upper()
                r.font.size = Pt(13); r.font.bold = True; r.font.color.rgb = ACCENT
                r.font.name = 'Segoe UI'
            elif ch.name in ('h1', 'h2'):
                p = add_para(tf); p.alignment = PP_ALIGN.CENTER
                p.space_before = Pt(10); p.space_after = Pt(8)
                runs_from_node(ch, p, WHITE, 34, True)
            elif ch.name == 'p':
                p = add_para(tf); p.alignment = PP_ALIGN.CENTER; p.space_before = Pt(8)
                cls = ch.get('class', [])
                col = MUTED
                runs_from_node(ch, p, col, 18 if 'sub' in cls else 20, False)
                for r in p.runs:
                    r.font.italic = 'sub' in cls
        continue

    for ch in children:
        cls = ch.get('class', [])
        name = ch.name

        if name == 'div' and 'tag' in cls:
            _, tf = tb(slide, ML, y, USABLE_W, 0.3)
            p = tf.paragraphs[0]
            r = p.add_run(); r.text = txt_clean(ch.get_text()).upper()
            r.font.size = Pt(12); r.font.bold = True; r.font.color.rgb = ACCENT
            r.font.name = 'Segoe UI'
            y += 0.34

        elif name in ('h1', 'h2'):
            _, tf = tb(slide, ML, y, USABLE_W, 0.95)
            p = tf.paragraphs[0]
            # акцент чизиқча
            bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(ML), Inches(y + 0.06),
                                         Inches(0.08), Inches(0.42))
            solid(bar, ACCENT); bar.shadow.inherit = False
            box = tf  # title text indented
            p2 = p
            p2.runs  # ensure
            r = p2.add_run(); r.text = '   '
            runs_from_node(ch, p2, WHITE, 25, True)
            # сурилиш: матнни ўнгга
            tf.margin_left = Inches(0.18)
            sz = 25
            n_words = len(txt_clean(ch.get_text()))
            y += 0.85 if n_words < 48 else 1.15

        elif name == 'p':
            txt = txt_clean(ch.get_text())
            if not txt:
                continue
            # акцент (▸ ёки ⚖️) ёки оддий изоҳ
            is_callout = txt.startswith('▸') or txt.startswith('⚖')
            col = ACCENT if is_callout else MUTED
            _, tf = tb(slide, ML, y, USABLE_W, 0.5)
            p = tf.paragraphs[0]
            runs_from_node(ch, p, col, 11.5 if is_callout else 10.5)
            est_lines = max(1, int(len(txt) / 110) + 1)
            y += 0.26 * est_lines + 0.06

        elif name == 'div' and 'stat' in cls:
            stats = [d for d in ch.find_all('div', recursive=False)]
            n = len(stats)
            gap = 0.2
            cw = (USABLE_W - gap * (n - 1)) / n
            for i, st in enumerate(stats):
                x = ML + i * (cw + gap)
                num = st.find('div', class_='n')
                lab = st.find('div', class_='l')
                _, tf = tb(slide, x, y, cw, 1.1)
                p = tf.paragraphs[0]
                r = p.add_run(); r.text = txt_clean(num.get_text()) if num else ''
                r.font.size = Pt(26); r.font.bold = True; r.font.color.rgb = ACCENT
                r.font.name = 'Segoe UI'
                p2 = tf.add_paragraph()
                r2 = p2.add_run(); r2.text = txt_clean(lab.get_text()) if lab else ''
                r2.font.size = Pt(10); r2.font.color.rgb = MUTED; r2.font.name = 'Segoe UI'
            y += 1.2

        elif name == 'div' and 'split' in cls:
            # доира графигини ўтказиб, легендани кўрсатамиз
            legend = ch.find('div', class_='legend')
            if legend:
                rows = legend.find_all('div', class_='row')
                _, tf = tb(slide, ML, y, USABLE_W, 0.3 * len(rows) + 0.2)
                for i, rw in enumerate(rows):
                    p = add_para(tf, i == 0)
                    dot = rw.find('span', class_='dot')
                    col = ACCENT
                    style = dot.get('style', '') if dot else ''
                    m = re.search(r'background:(#[0-9a-fA-F]{6})', style)
                    if m:
                        col = RGBColor.from_string(m.group(1)[1:])
                    rb = p.add_run(); rb.text = '■ '
                    rb.font.size = Pt(12); rb.font.color.rgb = col; rb.font.name = 'Segoe UI'
                    runs_from_node(rw, p, TEXT, 12)
                y += 0.3 * len(rows) + 0.25

        elif name == 'div' and 'chart' in cls:
            bars = ch.find_all('div', class_='hbar')
            lab_w = 3.2
            bar_w = USABLE_W - lab_w - 0.15
            bh = 0.32
            bgap = 0.12
            for bar in bars:
                lab = bar.find('span', class_='l')
                fill = bar.find('div', class_='fill')
                _, tf = tb(slide, ML, y, lab_w, bh, MSO_ANCHOR.MIDDLE)
                p = tf.paragraphs[0]; p.alignment = PP_ALIGN.RIGHT
                r = p.add_run(); r.text = txt_clean(lab.get_text()) if lab else ''
                r.font.size = Pt(9.5); r.font.color.rgb = MUTED; r.font.name = 'Segoe UI'
                # трек
                tx = ML + lab_w + 0.12
                track = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,
                                               Inches(tx), Inches(y + 0.02),
                                               Inches(bar_w), Inches(bh - 0.04))
                solid(track, LINE); track.shadow.inherit = False
                # тўлдириш
                style = fill.get('style', '')
                m = re.search(r'width:([\d.]+)%', style)
                pct = float(m.group(1)) if m else 0
                fclass = fill.get('class', [])
                fcol = MONO if 'mono' in fclass else (COMP if 'comp' in fclass else ACCENT)
                fw = max(0.4, bar_w * pct / 100)
                fr = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,
                                            Inches(tx), Inches(y + 0.02),
                                            Inches(fw), Inches(bh - 0.04))
                solid(fr, fcol); fr.shadow.inherit = False
                ftf = fr.text_frame; ftf.word_wrap = False
                ftf.margin_left = Inches(0.06); ftf.margin_top = Inches(0)
                ftf.margin_bottom = Inches(0)
                fp = ftf.paragraphs[0]; fp.alignment = PP_ALIGN.LEFT
                rr = fp.add_run(); rr.text = txt_clean(fill.get_text())
                rr.font.size = Pt(8.5); rr.font.bold = True; rr.font.name = 'Segoe UI'
                rr.font.color.rgb = WHITE if fcol in (MONO,) else RGBColor(0x06, 0x12, 0x1E)
                y += bh + bgap
            y += 0.05

        elif name == 'div' and 'grid' in cls:
            cards = ch.find_all('div', class_='card', recursive=False)
            n = len(cards)
            cols = 3 if n >= 4 else (n if n > 0 else 1)
            gap = 0.22
            cw = (USABLE_W - gap * (cols - 1)) / cols
            rows = (n + cols - 1) // cols
            avail_h = SH - y - 0.25
            chh = min(2.0, max(1.1, (avail_h - gap * (rows - 1)) / rows))
            for idx, card in enumerate(cards):
                rr = idx // cols; cc = idx % cols
                x = ML + cc * (cw + gap)
                cy = y + rr * (chh + gap)
                box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,
                                             Inches(x), Inches(cy), Inches(cw), Inches(chh))
                solid(box, CARD)
                box.line.color.rgb = LINE; box.line.width = Pt(1)
                box.shadow.inherit = False
                tf = box.text_frame; tf.word_wrap = True
                tf.vertical_anchor = MSO_ANCHOR.TOP
                tf.margin_left = Inches(0.14); tf.margin_right = Inches(0.14)
                tf.margin_top = Inches(0.1); tf.margin_bottom = Inches(0.1)
                head = card.find('span', class_='h')
                p = tf.paragraphs[0]
                if head:
                    rh = p.add_run(); rh.text = txt_clean(head.get_text())
                    rh.font.size = Pt(12.5); rh.font.bold = True
                    rh.font.color.rgb = ACCENT; rh.font.name = 'Segoe UI'
                # тана матни (head ва ico ни олиб ташлаб)
                body = card.__copy__()
                for rm in body.find_all(['span']):
                    if 'h' in rm.get('class', []) or 'ico' in rm.get('class', []):
                        rm.extract()
                btxt = txt_clean(body.get_text())
                p2 = tf.add_paragraph(); p2.space_before = Pt(3)
                rb = p2.add_run(); rb.text = btxt
                rb.font.size = Pt(10.5); rb.font.color.rgb = TEXT; rb.font.name = 'Segoe UI'
            y += rows * (chh + gap)

        elif name == 'div' and 'flow' in cls:
            rows = ch.find_all('div', class_='row', recursive=False)
            rh = 0.62
            for rw in rows:
                box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,
                                             Inches(ML), Inches(y), Inches(USABLE_W), Inches(rh))
                solid(box, CARD); box.shadow.inherit = False
                # чап акцент чизиқ
                lb = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(ML), Inches(y),
                                            Inches(0.07), Inches(rh))
                accent_left = ACCENT if rw.get('style', '') and 'accent' in rw.get('style', '') else ACC2
                solid(lb, accent_left); lb.shadow.inherit = False
                tf = box.text_frame; tf.word_wrap = True
                tf.vertical_anchor = MSO_ANCHOR.MIDDLE
                tf.margin_left = Inches(0.22); tf.margin_right = Inches(0.15)
                p = tf.paragraphs[0]
                runs_from_node(rw, p, TEXT, 13)
                y += rh + 0.16
            y += 0.05

        elif name == 'ul':
            lis = ch.find_all('li', recursive=False)
            avail_h = SH - y - 0.3
            _, tf = tb(slide, ML, y, USABLE_W, avail_h)
            line_pt = 15 if len(lis) <= 4 else 13
            for i, li in enumerate(lis):
                p = add_para(tf, i == 0)
                p.space_after = Pt(10)
                rb = p.add_run(); rb.text = '▪  '
                rb.font.size = Pt(line_pt); rb.font.color.rgb = ACCENT
                rb.font.name = 'Segoe UI'
                runs_from_node(li, p, TEXT, line_pt)
            # тахминий баландлик
            total = sum(max(1, int(len(txt_clean(li.get_text())) / 95) + 1) for li in lis)
            y += 0.30 * total + 0.16 * len(lis)

        elif name == 'table':
            trs = ch.find_all('tr', recursive=False)
            if not trs:
                continue
            ncol = max(len(tr.find_all(['td', 'th'])) for tr in trs)
            nrow = len(trs)
            avail_h = SH - y - 0.25
            th_h = min(avail_h, 0.42 * nrow)
            gtbl = slide.shapes.add_table(nrow, ncol, Inches(ML), Inches(y),
                                          Inches(USABLE_W), Inches(th_h)).table
            # колонка кенглиги: 1-устун кенгроқ
            if ncol >= 2:
                first = USABLE_W * (0.34 if ncol >= 3 else 0.5)
                rest = (USABLE_W - first) / (ncol - 1)
                gtbl.columns[0].width = Inches(first)
                for c in range(1, ncol):
                    gtbl.columns[c].width = Inches(rest)
            for ri, tr in enumerate(trs):
                cells = tr.find_all(['td', 'th'])
                is_head = tr.find('th') is not None
                rowstyle = tr.get('style', '') or ''
                hl = 'rgba(242,169,0' in rowstyle  # ажратилган қатор
                for ci in range(ncol):
                    cell = gtbl.cell(ri, ci)
                    cell.margin_left = Inches(0.08); cell.margin_right = Inches(0.08)
                    cell.margin_top = Inches(0.02); cell.margin_bottom = Inches(0.02)
                    cell.vertical_anchor = MSO_ANCHOR.MIDDLE
                    if is_head:
                        cell.fill.solid(); cell.fill.fore_color.rgb = BG2
                    elif hl:
                        cell.fill.solid(); cell.fill.fore_color.rgb = RGBColor(0x33, 0x37, 0x16)
                    else:
                        cell.fill.solid()
                        cell.fill.fore_color.rgb = BG if ri % 2 else RGBColor(0x12, 0x31, 0x4A)
                    para = cell.text_frame.paragraphs[0]
                    cell.text_frame.word_wrap = True
                    if ci < len(cells):
                        node = cells[ci]
                        has_b = node.find(['b', 'strong']) is not None
                        col = ACCENT if is_head else (ACCENT if has_b else TEXT)
                        r = para.add_run(); r.text = txt_clean(node.get_text())
                        r.font.size = Pt(10 if not is_head else 10.5)
                        r.font.bold = is_head or has_b
                        r.font.color.rgb = col
                        r.font.name = 'Segoe UI'
            y += th_h + 0.1

    # охирги слайд изоҳи каби нарсалар табиий жойлашади

prs.save('Қашқадарё_Альянс_тақдимот_v2.pptx')
print('OK saqlandi:', len(prs.slides.__iter__.__self__._sldIdLst), 'slayd')
print('slides:', len(sections))
