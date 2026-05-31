# ─── Build bosqichi ──────────────────────────────────────────────────────────
FROM node:20-slim AS build
WORKDIR /app

COPY package*.json ./
RUN npm config set strict-ssl false && npm install

COPY tsconfig.json vite.config.ts index.html ./
COPY src ./src

RUN npm run build

# ─── Runtime: nginx ──────────────────────────────────────────────────────────
FROM nginx:alpine AS runtime

# SPA fallback va backend proxy konfiguratsiyasi
COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
