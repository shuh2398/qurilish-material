# Alyans dasturiy ta'minoti — bajarish etaplari (tekshiruv bilan)

Har bir etap: **Vazifalar** → **Tekshirish (xatolar)** → **Tayyor mezoni (DoD)**.
Asos: [05_implementatsiya_reja.md](05_implementatsiya_reja.md) (Clean Architecture + web + bot saqlanadi).

## Har etapda takrorlanadigan standart tekshiruv (BAZA)
Quyidagilar **har etap oxirida** majburiy bajariladi:
1. `npx tsc --noEmit` — TypeScript xatolari yo'q.
2. `npm run lint` (ESLint) + `npm run format` (Prettier) — toza.
3. `npm test` — shu etap testlari o'tadi (qizil test bo'lsa etap tugamaydi).
4. **Backend smoke:** `npm run dev` → `curl /health` 200; log'da xato yo'q.
5. **Bot smoke:** bot ishga tushadi, `/start` javob beradi (yoki yangi buyruq).
6. **Web smoke:** `cd web && npm run build` xatosiz; `npm run dev` sahifa ochiladi.
7. **DB tekshiruvi:** kerakli yozuvlar/migratsiya holati (psql yoki Prisma Studio).
8. **Git checkpoint:** etap nomi bilan commit (qaytib tiklash nuqtasi).
9. **Regress:** oldingi etaplar funksiyasi buzilmaganini qo'lda 1-2 ssenariyda tekshirish.

> Quyida har etapda faqat **qo'shimcha (etapga xos)** tekshiruvlar yoziladi; BAZA ham bajariladi.

---

## ETAP 0 — Clean Architecture karkasi + mavjud kodni ko'chirish
**Vazifalar:**
- `domain/ application/ infrastructure/ interfaces/ shared/ main/` papkalari.
- `infrastructure/config/env.ts` (zod), `shared/` utils, `infrastructure/db/prisma` repo karkasi.
- Mavjud `src/index.ts` → `interfaces/http`+`main`; `src/bot/*` → `interfaces/bot`; DI `main/`.
- `web/` React+Vite skelet.

**Tekshirish (etapga xos):**
- [ ] Qatlam qoidasi: `domain/` va `application/` ichida `grammy|express|@prisma/client` import **yo'q**
  (grep bilan tekshirish: hech qaysi domain/app fayli bularni import qilmaydi).
- [ ] Bot ham, server ham eskidek ishlaydi (ko'chirishdan keyin regress).
- [ ] `web/` `/health` ga ulanib, javobni ko'rsatadi.

**DoD:** yangi tuzilishda hammasi kompilyatsiya + ishga tushadi, bot+server+web tirik.

---

## ETAP 1 — Auth + a'zo ro'yxatdan o'tish
**Vazifalar:** auth use-case (OTP/parol, JWT), Member CRUD use-case + repo, HTTP route, bot ulanish, portal Kirish/Profil, admin A'zolar jadvali.

**Tekshirish (etapga xos):**
- [ ] OTP noto'g'ri/eskirgan kod — rad etiladi; JWT muddati tugaganda 401.
- [ ] Rol tekshiruvi: MEMBER admin endpoint'ga kira olmaydi (403).
- [ ] Bir xil INN/telefon ikki marta ro'yxatdan o'tmaydi (unique xato to'g'ri qaytadi).
- [ ] Bot: telefon orqali a'zoga `telegramId` ulanadi; web va bot bir xil profilni ko'rsatadi.
- [ ] Integration test: register → login → getProfile.

**DoD:** korxona saytdan ro'yxatdan o'tadi, kiradi; admin tasdiqlaydi; bot ham ulanadi.

---

## ETAP 2 — Badal va to'lov
**Vazifalar:** Due generatsiya use-case, Payment use-case + Payme/Click gateway (infra), webhook route, portal "Badalim" + onlayn to'lov, admin to'lovlar reestri, bot `/tolov`.

**Tekshirish (etapga xos):**
- [ ] Payme/Click **test rejimi**: to'lov o'tadi → `MemberDue.status=PAID`.
- [ ] Webhook imzo/secret tekshiruvi (soxta so'rov rad etiladi).
- [ ] Ikki marta to'lov / idempotentlik (bir tranzaksiya ikki marta hisoblanmaydi).
- [ ] Summa BigInt to'g'ri (so'm, yaxlitlash xatosi yo'q).
- [ ] OVERDUE holati muddatdan keyin to'g'ri hisoblanadi.

**DoD:** a'zo saytdan (va bot havolasidan) to'laydi, status PAID.

---

## ETAP 3 — Muammolar kanali (Issue)
**Vazifalar:** Issue use-case (yaratish, "men ham", status, eskalatsiya), portal forma+ro'yxat, admin boshqaruv, bot yuborish.

**Tekshirish (etapga xos):**
- [ ] "Men ham" bir a'zodan bir marta hisoblanadi (takror ovoz yo'q).
- [ ] Status oqimi to'g'ri: OPEN→IN_REVIEW→ESCALATED→RESOLVED (noto'g'ri o'tish rad).
- [ ] Web'da yuborilgan muammo bot'da/admin'da ko'rinadi (kanallararo izchillik).

**DoD:** a'zo muammo yuboradi (web+bot), admin boshqaradi.

---

## ETAP 4 — Yig'ilish + online ovoz
**Vazifalar:** Meeting/Resolution use-case, ovoz use-case (**15% cheklov**), kvorum, protokol, portal ovoz, admin yaratish, bot ovoz + bildirishnoma.

**Tekshirish (etapga xos):**
- [ ] Bitta a'zo bitta rezolyutsiyaga **bir marta** ovoz beradi (unique).
- [ ] **Ovoz cheklovi 15%**: yirik a'zo ulushi cheklovdan oshmaydi (test bilan).
- [ ] Kvorum yetmasa natija "qabul qilinmadi" deb belgilanadi.
- [ ] Natija FOR/AGAINST/ABSTAIN to'g'ri yig'iladi; protokol generatsiyasi.
- [ ] Web va bot ovozi bir xil natijaga qo'shiladi.

**DoD:** yig'ilish ochiladi, a'zolar (web+bot) ovoz beradi, natija avtomatik.

---

## ETAP 5 — Ulgurji xarid + Mega loyiha
**Vazifalar:** Procurement use-case (so'rov, buyurtma, taklif, tanlash), MegaProject+ishtirokchi, portal/admin sahifalar, bot xabar.

**Tekshirish (etapga xos):**
- [ ] Eng arzon/yaroqli taklif tanlash mantig'i to'g'ri.
- [ ] A'zo bir so'rovga bir marta qo'shiladi; jami miqdor to'g'ri yig'iladi.
- [ ] Loyiha ulushlari (sharePct) yig'indisi 100% dan oshmaydi (validatsiya).

**DoD:** xarid yig'iladi, taklif tanlanadi, loyiha konsorsiumi shakllanadi.

---

## ETAP 6 — Sertifikat monitoring + bildirishnoma (cron)
**Vazifalar:** Certification use-case, cron (bull/node-cron): sertifikat 30 kun, badal eslatma, SUSPEND 180 kun, TelegramNotifier.

**Tekshirish (etapga xos):**
- [ ] Cron sana chegaralari to'g'ri ishlaydi (test sana bilan simulyatsiya).
- [ ] Bildirishnoma **bir marta** yuboriladi (`alertSent`/`NotificationLog` takrorlanmaydi).
- [ ] SUSPEND faqat 180 kun o'tgach qo'llanadi; WAIVED hisobga olinadi.

**DoD:** muddati yaqin obyekt bo'yicha avtomatik bildirishnoma keladi.

---

## ETAP 7 — Mahsulot katalogi + Marketing + Eksport
**Vazifalar:** Product use-case + ommaviy katalog, Export use-case (partiya), Marketing, public katalog sahifasi, bot ulanish.

**Tekshirish (etapga xos):**
- [ ] Public katalog auth'siz ochiladi; faqat tasdiqlangan mahsulot ko'rinadi.
- [ ] Qidiruv/filtr (kategoriya/tuman) to'g'ri; rasm (MinIO) yuklash/ko'rsatish.
- [ ] Eksport partiyasiga qo'shilish jami hajmni to'g'ri yig'adi.

**DoD:** ochiq katalog ishlaydi, eksport partiyasi shakllanadi.

---

## ETAP 8 — Harajatlar shaffofligi + Kadr
**Vazifalar:** Expense use-case (INCOME/OUTCOME) + ommaviy dashboard, Training + ro'yxat, portal sahifalar.

**Tekshirish (etapga xos):**
- [ ] Balans = kirim − chiqim to'g'ri; har yozuvga hujjat havolasi.
- [ ] Dashboard kategoriya bo'yicha yig'indi to'g'ri (test ma'lumot bilan).
- [ ] Kursga sig'imdan ortiq yozilish bloklanadi.

**DoD:** moliya dashboardi ochiq ko'rinadi, kursga yozilish ishlaydi.

---

## ETAP 9 — Web UI to'liq sayqal (Portal + Admin)
**Vazifalar:** public bosh sahifa, a'zolar paneli (barcha modul), admin dashboard + hisobot (Excel/PDF), responsive, brending.

**Tekshirish (etapga xos):**
- [ ] Mobil/planshet/desktop responsive (asosiy sahifalar).
- [ ] Barcha rol oqimi to'liq: mehmon → a'zo → admin.
- [ ] Hisobot eksporti (Excel/PDF) to'g'ri ma'lumot beradi.
- [ ] Brauzer konsolida xato yo'q; sekin so'rovlar yo'q (N+1 tekshiruv).

**DoD:** a'zo va admin to'liq saytdan ishlaydi.

---

## ETAP 10 — Hardening va deploy
**Vazifalar:** test qoplovini oshirish, MinIO, xavfsizlik (rate-limit, helmet, zod, JWT refresh, OTP cheklov), Nginx+SSL, Docker `web` xizmati.

**Tekshirish (etapga xos):**
- [ ] Test qoplovi maqsadli darajada (masalan use-case'lar > 70%).
- [ ] Xavfsizlik: rate-limit ishlaydi; SQL/XSS/inj. asosiy tekshiruv; sirlar `.env` da, repo'da yo'q.
- [ ] Yuklama: asosiy endpoint'lar maqbul javob vaqti.
- [ ] Production deploy: domen+SSL, webhook yoki polling, qayta ishga tushishga chidamli.

**DoD:** CI testlar yashil, sayt production domenida barqaror ishlaydi.

---

## Umumiy yakuniy tekshiruv (release oldidan)
- [ ] To'liq regress: 0–10 etaplarning asosiy ssenariylari.
- [ ] Ma'lumotlar zaxirasi (DB backup) va tiklash sinovi.
- [ ] Hujjatlar: README yangilangan, `.env.example` to'liq.
- [ ] Monitoring/log: xatolar markazlashgan (winston), bildirishnoma ishlaydi.

## Eslatma — tekshiruvni avtomatlashtirish
Imkon bo'lsa CI (GitHub Actions) sozlanadi: har push'da `tsc + lint + test + web build`.
Shunda "har etapdan keyin tekshirish" qo'lda emas, avtomatik kafolatlanadi.
