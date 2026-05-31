# Alyans dasturiy ta'minoti — implementatsiya rejasi (yo'l xaritasi)

Joriy holat: **≈15%** (poydevor tayyor — sxema, migratsiya, seed, Docker, backend skeleti).
Maqsad: QQMIQ platformasini to'liq ishlaydigan tizimga yetkazish.
**Asosiy interfeys — a'zolar uchun WEB PORTAL (sayt).** Telegram bot **saqlanadi** — to'liq qo'shimcha
kanal (profil, badal, muammo, ovoz, bildirishnoma). Dastur **Clean Architecture** asosida quriladi.
Asos hujjatlar: [04_raqamli_platforma.md](04_raqamli_platforma.md), `prisma/schema.prisma` (23 model).

## Arxitektura (yuqori daraja)
```
[A'zolar Web Portali]  ─┐
[Admin Web Panel]      ─┼─►  REST API (Express)  ─┐
[Telegram bot]         ─┘                          ├─► USE-CASES (biznes-logika)
                                                   │        │
                                          REPOSITORIES (interfeys) ─► Prisma ─► PostgreSQL
                                                   └► MinIO (hujjat/rasm), Payme/Click, Telegram API
```
- **Member Portal** (sayt): a'zolar ro'yxatdan o'tadi, profil, badal/to'lov, muammo, ovoz, katalog, hujjatlar.
- **Admin Panel** (sayt): uyushma apparati boshqaruvi.
- **Telegram bot** (SAQLANADI): web bilan **bir xil use-case'larni** chaqiradi — a'zo profil, badal/to'lov
  havolasi, muammo yuborish, yig'ilishda ovoz, sertifikat/badal bildirishnomasi. Bot — interfeys qatlamining
  yana bir adapteri (web bilan teng huquqli kanal, faqat bildirishnoma emas).

## Clean Architecture — qatlamlar va papka tuzilishi
Bog'liqlik **faqat ichkariga** yo'naladi: Interface → Application → Domain. Domain hech narsaga bog'liq emas;
infratuzilma (Prisma, Telegram, Payme) tashqi qatlamda, interfeyslar orqali ulanadi (Dependency Inversion).

```
src/
  domain/                 # Korxona biznes qoidalari (frameworksiz, sof TS)
    entities/             # Member, Due, Issue, Meeting... (biznes obyekt + qoidalar)
    value-objects/        # Inn, Phone, Money (validatsiyali tiplar)
    repositories/         # IMemberRepository... (INTERFEYS, implementatsiya emas)
    errors/               # Domain xatolari
  application/            # Use-case'lar (ilova mantig'i)
    members/  dues/  issues/  meetings/  procurement/ ...
      *.usecase.ts        # masalan RegisterMember, PayDue, CastVote
      dto.ts              # kirish/chiqish DTO (zod)
    ports/                # tashqi servis interfeyslari (IPaymentGateway, INotifier, IFileStorage)
  infrastructure/         # Tashqi dunyo (interfeyslarni amalga oshiradi)
    db/prisma/            # PrismaClient + repository implementatsiyalari (PrismaMemberRepository)
    payments/             # PaymeGateway, ClickGateway (IPaymentGateway)
    notify/               # TelegramNotifier, (email) (INotifier)
    storage/              # MinioStorage (IFileStorage)
    config/               # env (zod), constants
  interfaces/             # Kirish nuqtalari (adapterlar) — use-case'larni chaqiradi
    http/                 # Express: controllers, routes, middleware (auth, error)
    bot/                  # Telegram (grammY): commands, keyboards, middleware
  shared/                 # utils (logger, date, format) — qatlamlararo neytral
  main/                   # Composition root: DI (interfeyslarni implementatsiyaga ulash), index.ts
web/                      # React frontend (alohida)
```
**Qoidalar:**
- `domain` va `application` — Express/grammY/Prisma'ni **import qilmaydi**.
- Repository va gateway'lar — `domain`/`application` da **interfeys**, `infrastructure` da implementatsiya.
- `main/` (composition root) DI'ni yig'adi: bitta use-case ham HTTP controller, ham bot handler tomonidan ishlatiladi (kod takrorlanmaydi).
- Mavjud `src/bot`, `src/index.ts`, `src/db/seeds` shu tuzilishga **bosqichma-bosqich ko'chiriladi** (Faza 0).

## Texnologiya tanlovi
- Frontend: **React + Vite + TypeScript**, UI kutubxonasi (MUI yoki shadcn/ui), data fetch (TanStack Query).
- Bitta React ilova, **rolga qarab** ko'rinish: `MEMBER` (portal) va `ADMIN` (panel). Yoki 2 alohida build.
- Auth: a'zo uchun **telefon + SMS OTP** (yoki parol); admin uchun login/parol. JWT (access+refresh).
- Backend: mavjud Express (`src/index.ts`) — API route'lar qo'shiladi.

## Prinsiplar
- **Clean Architecture**: bog'liqlik ichkariga; domain frameworksiz; tashqi servislar interfeys orqali (DIP).
- **Web-first, lekin bot saqlanadi**: avval use-case + REST API + portal sahifasi; **har use-case bot'da ham** ulanadi.
- Har modul: `domain entity` → `application use-case` (+DTO/zod) → `infrastructure repo` → `HTTP controller`
  → `bot handler` → `web sahifa (portal + admin)` → test.
- **Kod takrorlanmaydi:** web va bot bir xil use-case'ni chaqiradi (faqat adapter farq qiladi).
- SOLID, kichik sof funksiyalar, mazmunli nomlar; biznes qoidalar domain'da, I/O tashqarida.

---

## FAZA 0 — Poydevor: Clean Architecture karkasi (3–4 kun)
- **Qatlam papkalarini yaratish:** `domain/`, `application/`, `infrastructure/`, `interfaces/`, `shared/`, `main/`.
- `infrastructure/config/env.ts` (zod), `constants.ts`; `shared/`: `phone`, `money`, `format`, `date`, `logger` (winston).
- `domain/repositories/` interfeyslari + `infrastructure/db/prisma/` da implementatsiya; mavjud `src/db/client.ts` → infra'ga.
- `main/` composition root (DI): use-case'larni repo/gateway implementatsiyalariga ulaydi.
- **Mavjud kodni ko'chirish:** `src/index.ts` → `interfaces/http` + `main`; `src/bot/*` → `interfaces/bot`
  (bot **saqlanadi**, faqat use-case'larni chaqiradigan qilib ulanadi); `src/db/seeds` qoladi.
- **Frontend skeleti:** `web/` — React+Vite+TS, routing, API client (axios+TanStack Query), layout.
- **Tayyor mezoni:** loyiha yangi tuzilishda kompilyatsiya bo'ladi, bot + server ishga tushadi, `web/` `/health` ga ulanadi.

## FAZA 1 — Auth + a'zo ro'yxatdan o'tish (CORE) (4–6 kun)
- `src/modules/auth/` — a'zo: telefon + **SMS OTP** (yoki vaqtincha parol), admin: login/parol; JWT.
- `src/modules/members/service.ts` + `controller.ts` + `src/routes/members.ts` — CRUD, qidiruv (INN/tuman/mahsulot).
- Express `authMiddleware` (JWT, rol tekshiruvi: MEMBER/ADMIN).
- **Portal sahifalari:** Ro'yxatdan o'tish / Kirish, A'zo profili (ko'rish + tahrirlash).
- **Admin sahifa:** A'zolar jadvali (qidiruv/filtr, status o'zgartirish).
- **Tayyor mezoni:** korxona saytdan ro'yxatdan o'tadi, profilga kiradi; admin tasdiqlaydi.

## FAZA 2 — Badal va to'lov (4–6 kun)
- `src/modules/dues/service.ts` — yillik `MemberDue` generatsiyasi (type→summa), OVERDUE hisoblash.
- `src/modules/payments/` — `service.ts`, `payme.ts`, `click.ts` (Merchant API), webhook route'lar.
- **Portal:** "Badalim" sahifasi — joriy/o'tgan badallar, **Payme/Click tugmasi bilan onlayn to'lov**, to'lov tarixi.
- **Admin:** to'lovlar reestri, qarzdorlar.
- **Tayyor mezoni:** a'zo saytdan to'lovni amalga oshiradi, status PAID bo'ladi.

## FAZA 3 — Muammolar kanali (Issue) (2–4 kun)
- `src/modules/issues/service.ts` — yaratish, "men ham" ovozi, status, eskalatsiya.
- **Portal:** muammo yuborish formasi, umumiy muammolar ro'yxati, "men ham" tugmasi.
- **Admin:** muammolarni ko'rish, mas'ul biriktirish, status/eskalatsiya.
- **Tayyor mezoni:** a'zo saytdan muammo yuboradi, admin boshqaradi.

## FAZA 4 — Yig'ilish + online ovoz (4–5 kun)
- `src/modules/meetings/service.ts` — yig'ilish, rezolyutsiya, kvorum; **ovoz cheklovi 15%** (ustav 4.5).
- **Portal:** faol yig'ilishlar, kun tartibi, **onlayn ovoz berish** (FOR/AGAINST/ABSTAIN), real natija.
- **Admin:** yig'ilish yaratish, rezolyutsiya, protokol generatsiyasi.
- Bot: yig'ilish boshlanganda bildirishnoma + havola.
- **Tayyor mezoni:** a'zolar saytdan ovoz beradi, natija avtomatik chiqadi.

## FAZA 5 — Ulgurji xarid + Mega loyiha (4–6 kun)
- `src/modules/procurement/service.ts` — so'rov, a'zo buyurtmalari, yetkazuvchi takliflari, tanlash.
- `src/modules/projects/service.ts` — MegaProject + ProjectParticipant (ulush %).
- **Portal:** ochiq xaridlar, qo'shilish; mega-loyihalar va ariza.
- **Admin:** xarid/loyiha yaratish, taklif tanlash.
- **Tayyor mezoni:** xarid yig'iladi, eng arzon taklif tanlanadi.

## FAZA 6 — Sertifikat monitoring + bildirishnoma (2–3 kun)
- `src/modules/certification/service.ts` — CRUD, muddat tekshiruvi.
- Cron (`bull`/`node-cron`): 30 kun qolganda + badal eslatma (DUE_REMINDER_*) + SUSPEND (180 kun).
- **Portal:** sertifikatlarim; **Bot/email**: avtomatik bildirishnoma.
- **Tayyor mezoni:** muddati yaqin obyekt bo'yicha avtomatik xabar.

## FAZA 7 — Mahsulot katalogi + Marketing + Eksport (4–5 kun)
- `src/modules/products/` — Product CRUD; **ommaviy katalog** (saytda hammaga ochiq).
- `src/modules/export/` — ExportOrder (Termiz–Mozori Sharif), partiya yig'ish.
- Marketing: MarketingCampaign (PQ-365 qoplash).
- **Portal/Public:** mahsulot katalogi (qidiruv/filtr), eksport partiyalariga qo'shilish.
- **Tayyor mezoni:** ochiq katalog ishlaydi, eksport partiyasi shakllanadi.

## FAZA 8 — Harajatlar shaffofligi + Kadr (3–4 kun)
- `src/modules/expenses/` — Expense (INCOME/OUTCOME), hujjat; **ommaviy moliya dashboard**.
- `src/modules/training/` — Training + ro'yxatga olish.
- **Portal:** moliya shaffofligi sahifasi (kirim/chiqim, hujjat); o'quv kurslariga yozilish.
- **Tayyor mezoni:** a'zolar moliya dashboardini ko'radi, kursga yoziladi.

## FAZA 9 — Web UI to'liq sayqal (Portal + Admin) (5–8 kun)
- Bosh sahifa (public): uyushma haqida, statistika, katalog, a'zo bo'lish CTA.
- A'zolar paneli: barcha modullar yagona, qulay UI; bildirishnomalar markazi.
- Admin: dashboard (a'zolar/badal/to'lov/muammo/yig'ilish), hisobotlar/eksport (Excel/PDF).
- Responsive (mobil), o'zbekcha (lotin), brending.
- **Tayyor mezoni:** a'zo va admin to'liq saytdan ishlaydi.

## FAZA 10 — Hardening va deploy (3–5 kun)
- Testlar (jest): service unit + API integration.
- Fayl saqlash: MinIO (hujjat/sertifikat/mahsulot rasmi).
- Xavfsizlik: rate-limit, helmet, input validatsiya (zod), JWT refresh, OTP cheklovi.
- Deploy: backend + web build, domen + SSL (Nginx), Docker (mavjud compose kengaytiriladi: `web` xizmati).
- **Tayyor mezoni:** CI testlar o'tadi, sayt production domenida ishlaydi.

---

## Tartib va taxminiy muddat
| Faza | Modul | Kun | Ustuvorlik |
|---|---|---|---|
| 0 | Poydevor (backend+web skelet) | 2–3 | Majburiy |
| 1 | Auth + a'zo ro'yxat (portal) | 4–6 | ⭐ Yuqori |
| 2 | Badal + to'lov (portal) | 4–6 | ⭐ Yuqori |
| 3 | Muammolar | 2–4 | O'rta |
| 4 | Yig'ilish + online ovoz | 4–5 | ⭐ Yuqori |
| 5 | Xarid + mega loyiha | 4–6 | O'rta |
| 6 | Sertifikat + cron | 2–3 | O'rta |
| 7 | Katalog + marketing + eksport | 4–5 | O'rta |
| 8 | Harajat + kadr | 3–4 | Past |
| 9 | Web UI sayqal (portal+admin) | 5–8 | ⭐ Yuqori |
| 10 | Hardening + deploy | 3–5 | Majburiy |

**Jami:** ~37–55 ish kuni (1 full-stack dasturchi). Frontend qo'shilgani uchun bot-variantdan biroz uzunroq.

## Tavsiya etilgan MVP (eng tez qiymat, ~3–4 hafta)
Faza 0 → 1 → 2 → 4 + Faza 9'ning portal qismi.
Natija: korxonalar **saytdan ro'yxatdan o'tadi, badalni onlayn to'laydi va yig'ilishlarda ovoz beradi** —
uyushmaning asosiy ehtiyoji web portal orqali qoplanadi. Bot keyin bildirishnoma uchun qo'shiladi.

## Texnik eslatmalar
- Yangi DB jadval kerak emas — sxema (23 model) tayyor; faqat domain/use-case/infra/interface/web yoziladi.
- `web/` frontend; backend `src/` (clean qatlamlarda); Docker compose'ga `web` xizmati qo'shiladi.
- **Bot saqlanadi va rivojlanadi:** har modulda web sahifa bilan birga bot handler ham yoziladi
  (ikkalasi `application/` use-case'ini chaqiradi — bitta manba, ikki kanal).
- Har faza oxirida: `tsc --noEmit` + web build + qo'lda sinov (web + bot ikkalasi).
