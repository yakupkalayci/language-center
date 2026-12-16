# -----------------------------
# Build stage
# -----------------------------
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

# Generate Prisma Client
RUN npx prisma generate

# -----------------------------
# Production stage
# -----------------------------
FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./

# Install only production dependencies
RUN npm ci --omit=dev

COPY --from=builder /app ./

EXPOSE 3000

# Bekleyen veritabanı migration'larını uygula, sonra API'yi başlat.
# migrate deploy yalnızca henüz uygulanmamış migration'ları çalıştırır; hata
# verirse API eski şemayla açılmaz, konteyner başarısız olur ve sorun loglarda görünür.
CMD ["sh", "-c", "npx prisma migrate deploy && exec node ./bin/www"]