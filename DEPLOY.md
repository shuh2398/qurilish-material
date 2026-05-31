# QQMIQ — Production deploy yo'riqnomasi

Bu hujjat **production** muhitiga tizimni joylashtirish bo'yicha. Lokal dev uchun
[README.md](README.md) ga qarang.

## Tizim ko'rinishi

```
Internet → Nginx (web:80) → Express API (app:3000) → PostgreSQL (postgres:5432)
                                  ↓
                         Telegram bot (polling/webhook)
                                  ↓
                         Telegram API (via proksi, agar kerak bo'lsa)
```

3 ta Docker konteyner: `qqmiq_web` (nginx), `qqmiq_app` (Node.js), `qqmiq_postgres`.

## Talablar

- **Server:** Linux (Ubuntu 22.04+), 2 vCPU, 2 GB RAM, 20 GB disk
- **Docker** + **Docker Compose**
- **Domen** (masalan `qqmiq.uz`) + SSL sertifikat (Let's Encrypt)
- **PostgreSQL** ma'lumotlar zaxirasi (Docker volume yetarli)
- **Telegram bot tokeni** (@BotFather'dan)
- Telegram API bloklangan bo'lsa — **SOCKS5/HTTP proksi URL**

## 1-bosqich — kodni serverga olib chiqish

```bash
git clone <repo> /opt/qqmiq
cd /opt/qqmiq
cp .env.example .env
nano .env  # quyidagi qiymatlarni o'zgartiring
```

## 2-bosqich — `.env` ni production uchun moslash

**Majburiy o'zgartiriladigan:**
```ini
NODE_ENV=production

# Postgres parolini KUCHLI qiling
DATABASE_URL=postgresql://qqmiq_user:KUCHLI_PAROL@postgres:5432/qqmiq_db

# JWT — kamida 32 belgi tasodifiy (`openssl rand -base64 32`)
JWT_SECRET=<openssl_rand_base64_32_natijasi>

# Admin login
ADMIN_USERNAME=admin
ADMIN_PASSWORD=<KUCHLI_PAROL>

# Telegram
TELEGRAM_BOT_TOKEN=<@BotFather'dan>
TELEGRAM_PROXY=socks5://user:pass@proxy.host:1080  # agar kerak bo'lsa

# Webhook rejimida (NODE_ENV=production + WEBHOOK_URL berilsa, webhook ishlaydi)
WEBHOOK_URL=https://qqmiq.uz/bot
WEBHOOK_SECRET=<openssl_rand_hex_32_natijasi>
```

Va `docker-compose.yml` dagi `POSTGRES_PASSWORD: STRONG_PASSWORD` ham `.env` bilan mos KUCHLI parolga almashtirilsin.

## 3-bosqich — image'larni build qilish va ishga tushirish

```bash
docker compose build
docker compose up -d
```

Bu uchchala xizmatni ko'taradi:
- `qqmiq_postgres` (5432 ichkarida)
- `qqmiq_app` (3000 ichkarida, host'da ham 3000)
- `qqmiq_web` (80 ichkarida, host'da **8080**)

Konteyner ichida migratsiya avtomatik qo'llanadi (`npx prisma migrate deploy` Dockerfile CMD).

## 4-bosqich — birinchi a'zolarni seed qilish (faqat birinchi marta)

```bash
docker compose exec app npm run db:seed
```

77 ta korxona bazasiga import qilinadi (idempotent).

## 5-bosqich — Nginx + SSL (domen orqali ochish)

Host Nginx (yoki Caddy) konteyner oldida turadi va SSL terminatsiya qiladi:

```nginx
# /etc/nginx/sites-available/qqmiq.uz
server {
    listen 443 ssl http2;
    server_name qqmiq.uz www.qqmiq.uz;

    ssl_certificate     /etc/letsencrypt/live/qqmiq.uz/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/qqmiq.uz/privkey.pem;

    # Web va API ham qqmiq_web orqali keladi (u allaqachon /api ni app'ga proxy qiladi)
    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 80;
    server_name qqmiq.uz www.qqmiq.uz;
    return 301 https://$host$request_uri;
}
```

SSL uchun Certbot:
```bash
apt install certbot python3-certbot-nginx
certbot --nginx -d qqmiq.uz -d www.qqmiq.uz
```

## 6-bosqich — Telegram webhook (ixtiyoriy)

Polling rejimi ishlaydi (default), lekin webhook samaraliroq. `.env` ga
`WEBHOOK_URL=https://qqmiq.uz/bot` qo'ying va konteynerni restart qiling. Bu nginx
oldida `/bot` yo'lini app'ga proxy qilishi kerak (qo'shimcha location).

## Backup va monitoring

**DB backup (har kuni):**
```bash
# /etc/cron.daily/qqmiq-backup
docker compose exec -T postgres pg_dump -U qqmiq_user qqmiq_db | gzip > /var/backups/qqmiq-$(date +%F).sql.gz
find /var/backups -name "qqmiq-*.sql.gz" -mtime +14 -delete
```

**Log monitoring:**
```bash
docker compose logs -f app          # backend + bot
docker compose logs -f web          # nginx access
docker compose logs -f postgres     # DB
```

**Container holatini kuzatish:**
```bash
docker compose ps
docker stats
```

## Qayta ishga tushirish va yangilash

```bash
git pull
docker compose build app web
docker compose up -d                # rolling restart
```

Migratsiya avtomatik qo'llanadi (Docker CMD'da `migrate deploy`).

## Xavfsizlik tekshiruvi (deploy oldidan)

- [ ] `.env`'da real KUCHLI parollar (JWT_SECRET ≥32 belgi, ADMIN_PASSWORD ≥12 belgi)
- [ ] `docker-compose.yml` dagi `POSTGRES_PASSWORD` o'zgartirilgan
- [ ] Nginx oldida SSL (HTTPS) yoqilgan
- [ ] Postgres porti (5432) tashqaridan ochiq emas (faqat Docker tarmog'i)
- [ ] Rate-limit faol (`/api/auth/*` endpoint'lar — 5/10 daqiqada)
- [ ] DB backup cron sozlangan
- [ ] Telegram bot tokeni `.env` da, repo'ga tushmagan (`.gitignore` da)

## Testlar (CI'da)

```bash
npm test                # 23 ta unit test
npm run build           # backend tsc
cd web && npm run build # frontend vite + tsc
```

## Yordam

- Logda xato: `docker compose logs app --tail 100`
- DB ulanmayapti: `docker compose ps postgres` (healthy bo'lishi kerak)
- Bot javob bermayapti: `TELEGRAM_PROXY` to'g'rimi, token to'g'rimi tekshiring
- Web 404 (refresh'da): nginx.conf'da `try_files ... /index.html` bor (SPA fallback) — mavjud
