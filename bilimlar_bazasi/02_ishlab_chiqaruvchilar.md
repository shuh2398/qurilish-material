# 02. Ishlab chiqaruvchilar — quvvat, mahsulot, joylashuv

> To'liq ro'yxat (INN/manzil/telefon bilan): `malumotlar/ishlab_chiqaruvchilar.csv` (711 yozuv).
> Bu yerda — umumlashma va eng yiriklari. "Quvvat" = yillik ishlab chiqarish hajmi/qiymati.

## Mahsulot turlari bo'yicha quvvat (2026)

| Mahsulot | Korxona | Yillik quvvat (hajm) | Qiymat, mlrd so'm | Asosiy joylashuv |
|---|---|---|---|---|
| Sement | 2 | ~1.36 mln t | 1,041 | Kitob |
| Beton va beton mahsulotlari | 221 | ~423 ming t | 498 | Qarshi sh./t. |
| Plastmassadan santexnika | 17 | ~9 ming t | 226 | Qarshi sh., G'uzor |
| Bo'r (мел) | 90 | ~501 ming t | 176 | Shahrisabz, Kitob |
| Alyumindan buyumlar | 85 | ~2.8 ming t | 131 | Shahrisabz, Qarshi |
| Brusчatka/bordyur/marmar | 3 | ~7.6 ming t | 82 | Yakkabog' |
| Tabiiy tosh mahsulotlari | 24 | ~750 ming t | 81 | Shahrisabz |
| Quyish uchun tayyor beton | 11 | ~135 ming t | 79 | Shahrisabz, Qarshi |
| Pishiq g'isht | 36 | ~54 ming t | 50 | G'uzor |
| Tabiiy qum / Shag'al-qum | 54 | ~512 ming t | 57 | Shahrisabz |

*(Qolgan 23 mayda segment uchun: `malumotlar/raqobat_HHI.csv`.)*

## TOP-10 korxona (2026 qiymat bo'yicha)

| № | Korxona | Tuman | Mahsulot | Quvvat (qiymat), mlrd |
|---|---|---|---|---|
| 1 | "QARSHI CONCH CEMENT" МЧЖ ХК | Kitob | Sement | 989 |
| 2 | "YANGI TURDAGI TEMIR BETON TEXNOLOGIYASI" МЧЖ | Qarshi sh. | Beton | 93 |
| 3 | "EKSPRES TEMIR BETON SERVIS" МЧЖ | Qarshi t. | Beton | 73 |
| 4 | "PERSONAL QURILISH SAVDO" МЧЖ | Qarshi t. | Beton | 57 |
| 5 | "SMES STROY SAVDO" МЧЖ | Qarshi sh. | Sement | 53 |
| 6 | "YEVRO PLAST PLYUS INVEST" МЧЖ | Qarshi sh. | Plastmassa santexnika | 52 |
| 7 | SHURTAN GAZ KIMYO MAJMUASI МЧЖ | G'uzor | Plastmassa santexnika | 52 |
| 8 | "ULUG'BEK HAMKOR" ХК | Yakkabog' | Brusчatka/marmar | 40 |
| 9 | "KITOB TEMIR-BETON BUYUMLARI" МЧЖ | Kitob | Beton | 36 |
| 10 | "MAXMUD SHAROFAT 777" ХК | Qarshi sh. | Plastmassa santexnika | 35 |

## CSV ustunlari (`ishlab_chiqaruvchilar.csv`)
`INN, Korxona, Tuman, Mahsulot, Olchov, Manzil, Telefon, Hajm_2024, Qiymat_2024_ming_som,
Hajm_2025, Qiymat_2025_ming_som, Hajm_2026, Qiymat_2026_ming_som`

So'rovlar uchun: filtr `Tuman` yoki `Mahsulot` bo'yicha; saralash `Qiymat_2026_ming_som` bo'yicha.
