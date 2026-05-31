# -*- coding: utf-8 -*-
"""O'zbekcha lotin -> kirill transliterator (hujjatlar uchun)."""
import re

APOS = "'’‘ʻ`´"

KEEP = [
    "Ceramics of Italy", "Certificate of Origin", "Made in Uzbekistan",
    "Mondragón", "Mondragon", "Türkiye", "Turkiye", "İMSAD", "IMSAD",
    "CEMBUREAU", "CONCH", "Confidi", "Sassuolo", "Prato", "Navarra",
    "QQMIQ", "IFRS", "MSME", "HHI", "INN", "NDA", "SGR", "IHK",
    "R&D", "B2B", "JV", "anchor", "umbrella", "advocacy",
]

SINGLE = {
    'a':'а','b':'б','c':'к','d':'д','f':'ф','g':'г','h':'ҳ','i':'и','j':'ж',
    'k':'к','l':'л','m':'м','n':'н','o':'о','p':'п','q':'қ','r':'р','s':'с',
    't':'т','u':'у','v':'в','x':'х','y':'й','z':'з',
}
DI = {"sh":'ш',"ch":'ч',"yo":'ё',"yu":'ю',"ya":'я',"ye":'е',"ts":'ц'}

L = "⟦"  # left token bracket
R = "⟧"  # right token bracket
TOKRE = re.compile(L + "(\\d+)" + R)


def _emit(cyr, upper):
    return cyr.upper() if upper else cyr


def translit(text):
    if not isinstance(text, str):
        return text
    masks = []

    def case_apply(w, cyr_lower):
        if w.isupper():
            return cyr_lower.upper()
        if w[0].isupper():
            return cyr_lower[0].upper() + cyr_lower[1:]
        return cyr_lower

    # maxsus so'zlar (qoidaga to'g'ri kelmaydigan)
    SPECIALS = [("alyans", "альянс"), ("subyekt", "субъект"), ("obyekt", "объект")]
    for lat, cyr in SPECIALS:
        def _r(m, _cyr=cyr):
            masks.append(case_apply(m.group(0), _cyr))
            return L + str(len(masks) - 1) + R
        text = re.sub("(?i)" + lat, _r, text)

    def mask(m):
        masks.append(m.group(0))
        return L + str(len(masks) - 1) + R

    for tok in sorted(KEEP, key=len, reverse=True):
        text = re.sub(re.escape(tok), mask, text)

    out = []
    i = 0
    n = len(text)
    while i < n:
        ch = text[i]
        low = ch.lower()
        two = text[i:i+2].lower()
        if low in ("o", "g") and i+1 < n and text[i+1] in APOS:
            base = 'ў' if low == 'o' else 'ғ'
            out.append(_emit(base, ch.isupper())); i += 2; continue
        if two == "yo" and i+2 < n and text[i+2] in APOS:
            out.append(_emit('й', ch.isupper())); i += 1; continue
        if two in DI:
            out.append(_emit(DI[two], ch.isupper())); i += 2; continue
        if ch in APOS:
            nxt = text[i+1] if i+1 < n else ''
            up = bool(out and out[-1].isupper()) and nxt.isupper()
            out.append('Ъ' if up else 'ъ'); i += 1; continue
        if low == 'e':
            prev = text[i-1] if i > 0 else ''
            start = (i == 0) or (not prev.isalpha() and prev not in APOS)
            out.append(_emit('э' if start else 'е', ch.isupper())); i += 1; continue
        if low in SINGLE:
            out.append(_emit(SINGLE[low], ch.isupper())); i += 1; continue
        out.append(ch); i += 1

    res = "".join(out)
    res = TOKRE.sub(lambda m: masks[int(m.group(1))], res)
    return res


if __name__ == "__main__":
    tests = ["QASHQADARYO QURILISH MATERIALLARI ALYANSI",
             "A'zolik PQ-365 va O'zstandart bilan, IFRS, CONCH — langar/anchor a'zo",
             "yo'l xaritasi, Termiz–Mozori Sharif, EIZ rezidenti, Yangi O'zbekiston",
             "Umumiy professional xizmatlar markazi: buxgalteriya/IFRS, raqamlashtirish"]
    for t in tests:
        print(t, "->", translit(t))
