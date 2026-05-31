# QQMIQ — Boshqaruv Tizimi

**Qashqadaryo Qurilish Materiallari Ishlab Chiqaruvchilari Uyushmasi**

> 77 ta korxona · Telegram Bot + Web Admin · Node.js + PostgreSQL

---

## Tizim haqida

QQMIQ boshqaruv tizimi Qashqadaryo viloyatidagi qurilish materiallari ishlab chiqaruvchilarini birlashtiruvchi uyushma uchun yaratilgan. Asosiy interfeys — **Telegram Bot** (o'rnatish shart emas, hamma qurilmada ishlaydi).

## Arxitektura

```
Foydalanuvchi ←→ Telegram Bot ←→ Backend API ←→ PostgreSQL
                                       ↕
                             Admin Panel (React)
```

## Tezkor ishga tushirish

### Talablar
- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- Telegram Bot Token ([@BotFather](https://t.me/BotFather))

### O'rnatish

```bash
# 1. Klonlash
git clone https://github.com/qqmiq/qqmiq-system
cd qqmiq-system

# 2. Kutubxonalar
npm install

# 3. Muhit sozlamalari
cp .env.example .env
# .env faylini to'ldiring (quyida ko'rsatilgan)

# 4. Ma'lumotlar bazasi
npx prisma migrate dev
npm run db:seed  # 77 ta korxona ma'lumotini kiritish

# 5. Ishga tushirish
npm run dev
```

### .env minimal sozlama

```env
DATABASE_URL=postgresql://user:pass@localhost:5432/qqmiq
REDIS_URL=redis://localhost:6379
TELEGRAM_BOT_TOKEN=<@BotFather dan olingan token>
ADMIN_TELEGRAM_IDS=<sizning Telegram ID ingiz>
PAYME_MERCHANT_ID=<Payme merchant>
CLICK_SERVICE_ID=<Click service ID>
JWT_SECRET=<tasodifiy uzun string>
```

## Modullar

| Modul | Fayl yo'li | Holat |
|-------|-----------|-------|
| A'zolar registri | `src/modules/members/` | ✅ MVP |
| Baddal to'lovlar | `src/modules/payments/` | ✅ MVP |
| Telegram Bot | `src/bot/` | ✅ MVP |
| Ulgurji xarid | `src/modules/procurement/` | 🔄 2-bosqich |
| Eksport logistika | `src/modules/export/` | 🔄 2-bosqich |
| Sertifikatlar | `src/modules/certification/` | 🔄 2-bosqich |
| Moliya hisoboti | `src/modules/finance/` | 🔄 2-bosqich |
| Yig'ilish/Ovoz | `src/modules/meetings/` | 🔄 2-bosqich |

## Cursor AI sozlamalari

`.cursor/rules/` papkasidagi fayllar Cursor AI ga loyiha kontekstini beradi:

| Fayl | Maqsad |
|------|--------|
| `00-project-overview.mdc` | Umumiy loyiha konteksti (har doim) |
| `01-domain-knowledge.mdc` | Biznes qoidalari va domenni tushuntirish |
| `02-tech-stack.mdc` | Texnologiya qarorlari va konvensiyalar |
| `03-database-schema.mdc` | DB sxemasi (DB fayllari ochilganda) |
| `04-telegram-bot.mdc` | Bot buyruqlari va pattern (bot/ ochilganda) |
| `05-api-routes.mdc` | API endpointlari (routes/ ochilganda) |
| `06-member-seed-data.mdc` | 77 ta korxona ma'lumotlari |

## API hujjatlari

Ishga tushirilgandan keyin: http://localhost:3000/api-docs

## Muhim INN raqamlar

| Korxona | INN | Tur | Izoh |
|---------|-----|-----|------|
| Qarshi Conch Cement | 305523982 | K | Kuzatuvchi, baddalsiz |
| Qarshi Beton Klaster | 310023091 | A | Klaster nomli korxona |

## Yordam

- Texnik savollar: Cursor Chat (@docs ga murojaat qiling)
- Biznes qoidalari: `.cursor/rules/01-domain-knowledge.mdc`
- DB sxemasi: `prisma/schema.prisma`
