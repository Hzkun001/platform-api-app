# 📋 TASK.md — Breakdown Tugas API Marketplace Platform

> Status: All Phase 1, 2, 3, and 4 Core Implementations Complete.  
> ✅ = Selesai | 🔄 = Sedang dikerjakan | ⬜ = Belum mulai

---

## Fase 1 — Foundation (Core Infrastructure)

### 1.1 ✅ Project Setup & Configuration
- Inisialisasi `package.json`
- Install dependencies core (`express`, `cors`, `helmet`, `dotenv`, `prisma`, `ioredis`, `axios`, `joi`, `jsonwebtoken`, `bcryptjs`, `swagger-jsdoc`, `swagger-ui-express`, `express-rate-limit`, `rate-limit-redis`, `morgan`, `winston`, `uuid`, `bullmq`)
- Configured ESLint & Prettier
- Created `.env.example`, `.env`, `.gitignore`, `.eslintrc.json`, `.prettierrc`

### 1.2 ✅ Database Schema (Prisma)
- Model `User` (id, email, passwordHash, name, role, plan)
- Model `ApiKey` (id, keyHash, keyPrefix, user_id, status)
- Model `Plan` (id, name, rate_limit, monthly_limit)
- Model `UsageLog` (id, apiKeyId, endpoint, responseTime, status)
- Model `UsageSummary` (id, userId, period, totalRequests)

### 1.3 ✅ Express App Bootstrap
- Core Express setup in `src/app.js` with middlewares (`cors`, `helmet`, `json parser`)
- Global error handler & graceful shutdown in `src/index.js`
- Health check endpoint `GET /health`

### 1.4 ✅ Redis & Database Connection
- Redis client (`ioredis`) setup in `src/config/redis.js` with auto-reconnect
- Prisma client singleton setup in `src/config/database.js`

### 1.5 ✅ Response Formatter & Utilities
- Standardized `successResponse()` & `errorResponse()` in `src/utils/responseFormatter.js`
- API key generator (`apigw_live_...`) in `src/utils/keyGenerator.js`
- Request ID generator, Winston logger, and Joi validator wrapper

### 1.6 ✅ Auth Middleware (API Key)
- Header `X-API-Key` validation via SHA-256 hash lookup in `src/middlewares/auth.js`
- User & Plan context injection to `req`
- Non-blocking `lastUsedAt` update

### 1.7 ✅ Rate Limiter Middleware
- Redis-backed rate limiting per plan tier (Free: 10/min, Starter: 60/min, Pro: 300/min) in `src/middlewares/rateLimiter.js`
- Custom headers (`X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`)

### 1.8 ✅ Usage Tracker Middleware
- Real-time logging & Redis counter increment in `src/middlewares/usageTracker.js`
- Monthly quota enforcement (403 when limit exceeded)

### 1.9 ✅ Cache Middleware (Redis)
- Cache-aside implementation per route TTL in `src/middlewares/cache.js`
- Header `X-Cache: HIT / MISS`

### 1.10 ✅ Error Handler & Request Logger
- Custom error classes in `src/utils/errors.js` & central handler in `src/middlewares/errorHandler.js`
- Request logger in `src/middlewares/requestLogger.js`

### 1.11 ✅ Auth & Account Routes
- `POST /api/v1/auth/register` & `POST /api/v1/auth/login`
- `GET /api/v1/account/profile` & `GET /api/v1/account/usage`
- `POST /api/v1/account/keys` & `DELETE /api/v1/account/keys/:id`

### 1.12 ✅ Route Aggregator & Swagger Setup
- Main router mounting all feature routes in `src/routes/index.js`
- Swagger UI endpoint `/api-docs` via `src/docs/swagger.js`

---

## Fase 2 — API Services Integration

### 2.1 ✅ Weather Service (BMKG)
- `GET /api/v1/weather/forecast` (TTL: 30m)
- `GET /api/v1/weather/provinces` (TTL: 24h)

### 2.2 ✅ Earthquake Service (BMKG)
- `GET /api/v1/earthquake/latest` (TTL: 2m)
- `GET /api/v1/earthquake/felt` (TTL: 2m)

### 2.3 ✅ Prayer Times Service (AlAdhan)
- `GET /api/v1/prayer/times` (TTL: 12h)
- `GET /api/v1/prayer/qibla` (TTL: 30d)

### 2.4 ✅ Anime Service (Jikan/MAL)
- `GET /api/v1/anime/search` (TTL: 1h)
- `GET /api/v1/anime/top` (TTL: 1h)
- `GET /api/v1/anime/:id` (TTL: 6h)

### 2.5 ✅ Movie Service (TMDB)
- `GET /api/v1/movies/search` (TTL: 1h)
- `GET /api/v1/movies/popular` (TTL: 1h)

### 2.6 ✅ Currency Service (Exchange Rates)
- `GET /api/v1/currency/rates` (TTL: 1h)
- `GET /api/v1/currency/convert` (TTL: 1h)

---

## Fase 3 — Dashboard & Documentation

- **3.1 ✅ Swagger/OpenAPI Spec** (`/api-docs`)
- **3.2 ✅ Dashboard Landing & Auth UI** (`public/dashboard/index.html`)
- **3.3 ✅ Dashboard Analytics & Usage Progress** (`public/dashboard/app.js`)
- **3.4 ✅ API Key Self-Service UI** (Create, Copy, Revoke)
- **3.5 ✅ Interactive Live Service Tester**

---

## Fase 4 — Polish & Production Readiness

- **4.1 ✅ System Health & Status Page** (`/api/v1/status/sources`)
- **4.2 ✅ Database Seeder Script** (`prisma/seed.js`)
- **4.3 ✅ Automated Unit & Integration Tests** (`npm test`)
- **4.4 ✅ Docker & Docker Compose Setup** (`Dockerfile`, `docker-compose.yml`)

---

## Fase 5 — Monetisasi, Client SDK & Webhooks

### 5.1 ✅ Payment Gateway Integration (Midtrans/Xendit)
- `Transaction` model di Prisma schema (`prisma/schema.prisma`)
- `POST /api/v1/billing/checkout` — Buat invoice/Snap token pembayaran
- `POST /api/v1/billing/webhook` — Process notifikasi status pembayaran dari Midtrans
- Auto-upgrade plan user & reset monthly usage counter saat status `SETTLED`

### 5.2 ✅ Node.js SDK (`@apigateway/sdk`)
- Package lightweight [`sdk/`](file:///home/hzsan/Documents/cbt-man-versi1/Platform-api-gateway/sdk) di workspace
- Client SDK wrapper untuk semua service API
- Dokumentasi lengkap di [`sdk/README.md`](file:///home/hzsan/Documents/cbt-man-versi1/Platform-api-gateway/sdk/README.md)

### 5.3 ✅ Webhook Support (Real-Time Disaster Alert)
- `Webhook` model di Prisma schema (`prisma/schema.prisma`)
- `POST /api/v1/account/webhooks` — Pendaftaran URL webhook & event subscriptions
- `GET /api/v1/account/webhooks` & `DELETE /api/v1/account/webhooks/:id`
- Real-time HMAC-SHA256 signature event broadcaster (`X-Gateway-Signature`)

### 5.4 ✅ Advanced Analytics & Charting UI
- Integrasi Chart.js di Dashboard SPA (`public/dashboard/index.html` & `app.js`)
- Grafik visualisasi tren total request 7 hari & rata-rata latency (ms) per hari

