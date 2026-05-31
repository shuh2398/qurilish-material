# ALYANS RAQAMLI PLATFORMASI (DASTURIY TA'MINOT) — MODULLAR SPETSIFIKATSIYASI

Alyansning yagona raqamli platformasi — a'zolar, mahsulotlar, muammolar, loyihalar, yig'ilishlar
va moliya shaffofligini bitta tizimda boshqaradi. Mavjud **QQMIQ tizimi** (Telegram bot + Web
admin, Node.js + PostgreSQL) negiz qilib olinadi.

> Mavjud baza: `prisma/`, `src/` — `Member, MemberDue, Payment, ProcurementRequest,
> Certification, Meeting, Vote, ExportOrder` modellari allaqachon bor.
> Quyida: so'ralgan funksiyalar → mavjud yoki YANGI modul sifatida belgilandi.

---

## Modullar xaritasi (so'rovga muvofiq)

| # | Funksiya (so'rov) | Holat | Modul |
|---|---|---|---|
| 1 | Barcha ishlab chiqaruvchilar bazasi | ✅ bor | `Member` (kengaytiriladi) |
| 2 | Ishlab chiqariladigan mahsulotlar bazasi | 🟡 qisman | YANGI: `Product` katalog |
| 3 | Ishlab chiqaruvchilar muammolarini olib chiquvchi manba | 🔴 yo'q | YANGI: `Issue` (muammolar kanali) |
| 4 | Birgalikda mega loyihalar | 🔴 yo'q | YANGI: `MegaProject` |
| 5 | Yig'ilish + saylov (online ovoz) | ✅ bor | `Meeting`, `Vote`, `Resolution` |
| 6 | Barcha harajatlar shaffofligi | 🟡 qisman | YANGI: `Expense` + ommaviy dashboard |
| 7 | Kadr tayyorlash | 🔴 yo'q | YANGI: `Training` |
| 8 | Umumiy marketing | 🔴 yo'q | YANGI: `Marketing` (katalog/brend) |
| 9 | Tizimli boshqaruv | ✅ asos bor | Rollar + audit log (kengaytiriladi) |

---

## 1. Ishlab chiqaruvchilar bazasi (mavjud — boyitiladi)
`Member` modeli. Bilimlar bazasidagi **663 korxona** (`bilimlar_bazasi/malumotlar/ishlab_chiqaruvchilar.csv`)
seed sifatida import qilinadi (hozir faqat 77 ta).
- Qo'shiladi: `capacityVolume` (yillik quvvat), `capacityValue`, `rawMaterials` (xom ashyo ehtiyoji).
- Qidiruv/filtr: tuman, mahsulot, quvvat bo'yicha.

## 2. Mahsulotlar bazasi (YANGI — `Product`)
```prisma
model Product {
  id          String   @id @default(uuid())
  memberId    String
  member      Member   @relation(fields:[memberId], references:[id])
  name        String                 // "Sement M400", "Pishiq g'isht M100"
  category    String                 // KB mahsulot turi
  skuCode     String?                // TIF TN kod
  unit        String                 // tonna / m3 / dona
  capacity    Decimal?               // yillik quvvat
  priceFrom   BigInt?                // narx (so'm), ixtiyoriy
  certified   Boolean  @default(false)
  photoUrl    String?
  inStock     Boolean  @default(true)
  createdAt   DateTime @default(now())
  @@index([category])
}
```
Foyda: umumiy katalog → eksport/marketing va birgalikda xarid uchun manba.

## 3. Muammolar kanali (YANGI — `Issue`)
Ishlab chiqaruvchilar muammolarini yig'ib, Kengashga/hokimiyatga olib chiqadi.
```prisma
model Issue {
  id          String      @id @default(uuid())
  memberId    String
  member      Member      @relation(fields:[memberId], references:[id])
  category    IssueCategory          // GAZ, KREDIT, BOJXONA, LOGISTIKA, SERTIFIKAT, SOLIQ, BOSHQA
  title       String
  description String
  priority    IssuePriority @default(MEDIUM)
  status      IssueStatus   @default(OPEN)   // OPEN, IN_REVIEW, ESCALATED, RESOLVED
  votesCount  Int         @default(0)        // boshqa a'zolar "men ham" ovozi
  assignedTo  String?                        // mas'ul komissiya/shaxs
  resolution  String?
  createdAt   DateTime    @default(now())
  @@index([category, status])
}
```
Telegram botda: a'zo muammo yuboradi → o'xshash muammolar "ovoz" yig'adi → eng dolzarblari
Kengash kun tartibiga / rasmiy xatga (PQ-365 lobbi) chiqadi.

## 4. Mega loyihalar (YANGI — `MegaProject`)
Bir korxona ko'tara olmaydigan yirik buyurtma/loyihalarni a'zolar **birgalikda** bajaradi
(masalan Tallimarjon IES, "Yangi O'zbekiston" massivi uchun konsorsium).
```prisma
model MegaProject {
  id          String       @id @default(uuid())
  title       String                  // "Yangi O'zbekiston massivi — beton ta'minoti"
  customer    String                  // buyurtmachi
  totalValue  BigInt?
  deadline    DateTime?
  status      ProjectStatus @default(PLANNING)
  description String?
  createdAt   DateTime     @default(now())
  participants ProjectParticipant[]
}
model ProjectParticipant {
  id          String      @id @default(uuid())
  projectId   String
  project     MegaProject @relation(fields:[projectId], references:[id])
  memberId    String
  role        String                  // "beton", "g'isht", "logistika"
  sharePct    Decimal?                // ulush %
  amount      BigInt?
}
enum ProjectStatus { PLANNING TENDERING ACTIVE COMPLETED CANCELLED }
```

## 5. Yig'ilish va online saylov (mavjud)
`Meeting`, `Vote`, `Resolution` modellari bor. Qoidalar:
- Kvorum tekshiruvi; ovoz **Telegram bot** orqali (a'zo = INN bilan autentifikatsiya).
- **Monopoliyaga qarshi:** bitta a'zo ovozi jami ovozning 15%idan oshmaydi (ustav 4.5-band).
- Natija + protokol avtomatik shakllanadi va ommaviy ko'rinadi.

## 6. Harajatlar shaffofligi (YANGI — `Expense` + dashboard)
Barcha alyans xarajatlari ochiq: a'zolar real vaqt rejimida ko'radi.
```prisma
model Expense {
  id          String   @id @default(uuid())
  category    String                 // "laboratoriya", "marketing", "ma'muriy"
  title       String
  amount      BigInt                 // so'mda
  direction   ExpenseDir             // INCOME | OUTCOME
  source      String?                // badal / grant / komissiya
  documentUrl String?                // hujjat (chek/shartnoma)
  approvedBy  String?                // qaror/yig'ilish ID
  spentAt     DateTime
  createdAt   DateTime @default(now())
  @@index([category, spentAt])
}
enum ExpenseDir { INCOME OUTCOME }
```
**Ommaviy moliyaviy dashboard:** kirim/chiqim, kategoriya bo'yicha, har bir yirik xarajatga
hujjat ilova. Ishonchni oshiradi (konsepsiya — "ishonchsizlik" riskiga yechim).

## 7. Kadr tayyorlash (YANGI — `Training`)
PQ-365 dagi malaka oshirish dasturi (600+ tinglovchi) bilan integratsiya.
```prisma
model Training {
  id          String   @id @default(uuid())
  title       String                 // "Sifat menejmenti ISO 9001"
  type        String                 // seminar / online / sertifikat kursi
  partnerOrg  String?                // O'zstandart, universitet
  startDate   DateTime
  durationDays Int?
  capacity    Int?
  materialsUrl String?
  createdAt   DateTime @default(now())
  enrollments TrainingEnrollment[]
}
model TrainingEnrollment {
  id          String   @id @default(uuid())
  trainingId  String
  training    Training @relation(fields:[trainingId], references:[id])
  memberId    String
  attendeeName String
  completed   Boolean  @default(false)
  certIssued  Boolean  @default(false)
}
```

## 8. Umumiy marketing (YANGI — `Marketing`)
Yagona brend ostida targ'ibot (PQ-365: targ'ibot xarajati 50–100% qoplanadi).
```prisma
model MarketingCampaign {
  id          String   @id @default(uuid())
  title       String                 // "Qashqadaryo QM — eksport brendi"
  channel     String                 // OAV / ko'rgazma / onlayn
  budget      BigInt?
  pq365Cover  Boolean  @default(false) // PQ-365 kompensatsiyasiga kiritilganmi
  startDate   DateTime?
  status      String   @default("PLANNED")
}
```
Funksiya: umumiy onlayn katalog (3-modul `Product` asosida), ko'rgazmalarda yagona stend,
eksport brendi va "Certificate of Origin" targ'iboti.

## 9. Tizimli boshqaruv (mavjud asos — kengaytiriladi)
- **Rollar:** Rais, Kengash a'zosi, Ijroiya direktor, Komissiya rahbari, A'zo, Kuzatuvchi.
- **Audit log:** har bir muhim amal (xarid tanlovi, xarajat, ovoz) loglanadi — kim/qachon.
- **Bildirishnomalar:** Telegram orqali (badal muddati, sertifikat tugashi, yangi muammo/loyiha).
- **Hisobotlar:** a'zolar/mahsulot/eksport/moliya bo'yicha avtomatik dashboard.

---

## Tatbiq bosqichlari (mavjud QQMIQ MVP ustiga)
1. **Faza 1 (mavjud MVP):** Member registri + Telegram bot + badal/to'lov.
2. **Faza 2:** `Product` katalog + `Issue` muammolar kanali + ommaviy moliya dashboard (`Expense`).
3. **Faza 3:** `Meeting`/online ovoz (to'liq), `Training`, `Marketing`.
4. **Faza 4:** `MegaProject` konsorsium moduli + eksport integratsiyasi.

## Bog'liq hujjatlar
- Konsepsiya: [00_ALYANS_KONSEPSIYA.md](00_ALYANS_KONSEPSIYA.md) (4-bo'lim — qo'shilgan qiymat)
- Ustav: [01_USTAV_loyiha.md](01_USTAV_loyiha.md) (4.5 — ovoz cheklovi; 6 komissiya)
- Ma'lumot manbai: [../bilimlar_bazasi/](../bilimlar_bazasi/) (663 korxona, mahsulot, xomashyo)
