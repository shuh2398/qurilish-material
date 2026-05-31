# Qurilish Materiallari — Bilimlar Bazasi (Qashqadaryo viloyati)

Bu papka Qashqadaryo viloyati qurilish materiallari sohasi bo'yicha tuzilgan bilimlar bazasi.
Cursor (va boshqa AI yordamchilar) shu papkani kontekst sifatida ishlatishi uchun shakllantirilgan.

## Maqsad
Viloyatdagi qurilish materiallari **taklifi** (ishlab chiqaruvchilar, quvvat, xomashyo
zaxiralari), **raqobat darajasi**, **talab** baholari va **normativ baza** bo'yicha barcha
yig'ilgan ma'lumotni bitta tuzilgan, qidiriladigan manbada saqlash.

## Tuzilma

| Fayl | Mazmuni |
|---|---|
| [01_umumiy_malumot.md](01_umumiy_malumot.md) | Sohaning umumiy ko'rinishi, asosiy raqamlar, manbalar |
| [02_ishlab_chiqaruvchilar.md](02_ishlab_chiqaruvchilar.md) | Ishlab chiqaruvchilar (zavod/korxona): quvvat, mahsulot, joylashuv |
| [03_raqobat_HHI.md](03_raqobat_HHI.md) | Raqobat darajasi tahlili (HHI), bozor konsentratsiyasi |
| [04_xomashyo_zahiralari.md](04_xomashyo_zahiralari.md) | Foydali qazilma (xomashyo) zaxiralari — davlat balansi |
| [05_talab_tahlili.md](05_talab_tahlili.md) | Talab hajmi baholari: uy-joy, davlat loyihalari, massivlar |
| [06_normativ_baza.md](06_normativ_baza.md) | PQ-365 va boshqa qarorlar, imtiyozlar |
| [07_ochiq_muloqot_ishtirokchilari.md](07_ochiq_muloqot_ishtirokchilari.md) | "Ochiq muloqot" ishtirokchi korxonalar |
| [glossariy.md](glossariy.md) | Atamalar, ustun nomlari, qisqartmalar izohi |

### Mashina o'qiy oladigan ma'lumotlar (`malumotlar/`)
| CSV | Tavsif |
|---|---|
| `ishlab_chiqaruvchilar.csv` | 711 yozuv: INN, korxona, tuman, mahsulot, manzil, telefon, hajm/qiymat 2024-2026 |
| `raqobat_HHI.csv` | 33 mahsulot: korxona soni, qiymat, yetakchi, HHI, raqobat darajasi |
| `tumanlar.csv` | 16 tuman: korxona soni, qiymat, ulush % |
| `xomashyo_zahiralari.csv` | 260 kon/uchastka: qazilma turi, zaxira, holat, litsenziya egasi |

## Asl manbalar (raw)
- `stat baza/База.xlsx` — ishlab chiqarish statistikasi (2024 fakt, 2025-2026 prognoz)
- `zahira/Қашқадарё заҳира.xlsx` — foydali qazilmalar davlat balansi (01.10.2025)
- `ishtrokchilar/9. Қашқадарё вил. ҚМ.pdf` — ochiq muloqot ishtirokchilari (77 ta)
- `imkoniyatlar/QM_IMKONIYAT_DASHBOARD.pdf` — PQ-365 imtiyozlar dashboardi
- `qarorlar/*.pdf` — Prezident qarorlari (PQ-365, PQ-96, PQ-126 va b.)

## Muhim ogohlantirishlar (data sifati)
1. **2025-2026 ko'rsatkichlari prognoz**: `База.xlsx` da har yili bir xil **+33% koeffitsient**
   bilan ekstrapolyatsiya qilingan. Nisbatlar/ulushlar ishonchli, mutlaq prognoz raqamlari shartli.
2. **Talab ma'lumoti to'g'ridan-to'g'ri yo'q**: [05_talab_tahlili.md](05_talab_tahlili.md) —
   normativ sarf koeffitsientlariga asoslangan hisob modeli, fakt emas.
3. Qiymatlar **ming so'mda**, hajm o'lchov birligi mahsulotga qarab (asosan tonna/m³).
