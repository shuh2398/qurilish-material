# Glossariy — atamalar va ustun nomlari

## Asosiy atamalar
| Atama | Izoh |
|---|---|
| **Quvvat** | Bu KB da: yillik ishlab chiqarish hajmi (ҳажми) va qiymati. Loyihaviy quvvat alohida emas. |
| **HHI** | Herfindahl-Hirschman Index — bozor konsentratsiyasi o'lchovi (ulushlar kvadrati yig'indisi) |
| **Hajm (ҳажми)** | Natura ko'rsatkichi — tonna yoki m³ (mahsulotga qarab) |
| **Qiymat (қиймати)** | Pul ko'rsatkichi, **ming so'mda** |
| **TIF TN kod** | Tashqi iqtisodiy faoliyat tovar nomenklaturasi kodi |
| **Balans zaxira** | Davlat balansiga kiritilgan razvedka qilingan foydali qazilma zaxirasi |

## Korxona shakllari (huquqiy)
- **МЧЖ / MChJ** — Mas'uliyati cheklangan jamiyat
- **ХК / XK** — Xususiy korxona
- **ОК / OK** — Oilaviy korxona
- **АО / AO** — Aksiyadorlik jamiyati
- **ХК ... МЧЖ** — birikma shakllar

## Zaxira toifalari (`xomashyo_zahiralari.csv`)
- **A, B, C1** — razvedka ishonchliligi yuqori toifalar
- **C2** — qo'shimcha (kam o'rganilgan) toifa
- **Holat**: Qazib olinayotgan / O'zlashtirilmayotgan / Zaxira razvedkasi / davlat balansida qoldiq

## CSV fayllar ustunlari
**ishlab_chiqaruvchilar.csv**: INN, Korxona, Tuman, Mahsulot, Olchov, Manzil, Telefon,
Hajm_2024, Qiymat_2024_ming_som, Hajm_2025, Qiymat_2025_ming_som, Hajm_2026, Qiymat_2026_ming_som

**raqobat_HHI.csv**: Mahsulot, Korxona_soni, Qiymat_2026_ming_som, Hajm_2026, Yetakchi_korxona,
Yetakchi_ulush_%, HHI, Raqobat_darajasi

**tumanlar.csv**: Tuman, Korxona_soni, Qiymat_2026_ming_som, Ulush_%

**xomashyo_zahiralari.csv**: Kon, Qazilma_turi, Olchov, A+B+C1, C2, Balans_zaxira, Holat,
Litsenziya_egasi, Tuman

## Data sifati eslatmalari
- 2025-2026 qiymatlari **+33% bir xil koeffitsient** bilan prognoz (база.xlsx) — nisbatlar to'g'ri.
- Talab ([05](05_talab_tahlili.md)) — normativ model, fakt emas.
- Zaxira holati 01.10.2025 ga oid.
