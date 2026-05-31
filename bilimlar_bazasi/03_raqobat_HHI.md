# 03. Raqobat darajasi — HHI tahlili

## Metodologiya
**HHI (Herfindahl-Hirschman Index)** = bozordagi har bir korxona ulushi (%) kvadratlari yig'indisi.
Hisob 2026 qiymat (ming so'm) bo'yicha, har mahsulot bozori ichida, INN darajasida.

| HHI oralig'i | Talqin |
|---|---|
| < 1500 | Raqobatli bozor |
| 1500–2500 | O'rtacha konsentratsiya |
| > 2500 | Yuqori konsentratsiya / monopoliya |

> To'liq jadval: `malumotlar/raqobat_HHI.csv`

## 🔴 Yuqori konsentratsiya / monopoliya (HHI > 2500)
| Mahsulot | HHI | Korxona | Yetakchi ulush |
|---|---|---|---|
| Sement | 9041 | 2 | 95% (QARSHI CONCH CEMENT) |
| Sendvich panellar | 10000 | 1 | 100% |
| Asbest mahsulotlari | 10000 | 1 | 100% |
| Lok-bo'yoq mahsulotlari | 6336 | 8 | 79% |
| Gips va gips mahsulotlari | 6667 | 6 | 81% |
| Ohaktosh | 6226 | 4 | 76% |
| Asfalt ishlab chiqarish | 6098 | 3 | 76% |
| Pardozbop toshlar | 5936 | 5 | 76% |
| MDF plitalar | 5408 | 2 | 64% |
| P018... profil list | 9031 | 3 | 95% |
| Ohak | 9323 | 2 | 96% |
| Brusчatka/bordyur/marmar | 3796 | 3 | 49% |

## 🟡 O'rtacha konsentratsiya (HHI 1500–2500)
Quyish uchun tayyor beton (2060), Mikrokalsit (2400), Tabiiy qum (1808), Pishiq g'isht (1658),
Shag'al-qum (1650), Keramik buyumlar (1606), Metall mahsulotlari (1604),
Plastmassa santexnika (1628), G'isht/blok/plitka (1689), Tabiiy tosh (1904).

## 🟢 Raqobatli bozor (HHI < 1500)
| Mahsulot | HHI | Korxona | Yetakchi ulush |
|---|---|---|---|
| Beton va beton mahsulotlari | 828 | 221 | 19% |
| Bo'r | 283 | 90 | 6% |
| Alyumindan buyumlar | 991 | 85 | 21% |
| Granit va boshqa toshlar | 1382 | 22 | 26% |
| Qurilish quruq qorishmalar | 1266 | 19 | 20% |

## Xulosa
- **Sement** — amalda monopoliya; viloyat hajmining katta qismi bitta korxonada.
- **Beton** — eng raqobatli, o'ta parchalangan (221 korxona) → konsolidatsiya imkoni.
- **Yuqori HHI + kam korxona** segmentlar (gips, asfalt, lak-bo'yoq, keramika, MDF) —
  yangi kirish va import o'rnini bosish uchun jozibali (qarang [05_talab_tahlili.md](05_talab_tahlili.md)).
