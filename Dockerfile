# ─── Build bosqichi ──────────────────────────────────────────────────────────
FROM node:20-slim AS build
WORKDIR /app

# Prisma uchun openssl
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
# Korporativ SSL ushlashi sababli strict-ssl o'chirilgan
RUN npm config set strict-ssl false && npm install

COPY tsconfig.json ./
COPY prisma ./prisma
COPY src ./src

RUN npx prisma generate && npm run build

# ─── Runtime bosqichi ──────────────────────────────────────────────────────────
FROM node:20-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production

RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# node_modules (prisma CLI ham kerak — migrate deploy uchun), dist, prisma sxema
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY package*.json ./

EXPOSE 3000

# Migratsiyani qo'llab, so'ng serverni ishga tushiradi
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main/index.js"]
