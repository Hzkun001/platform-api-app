# 🏗️ API Marketplace Platform — Product Requirements & Architecture Document (PRD)

## 📋 Ringkasan Proyek

Membangun **API Gateway & Marketplace** yang mengagregasi berbagai API publik Indonesia dan internasional, menstandarisasi formatnya, dan menyediakan akses melalui satu platform dengan sistem langganan/pay-per-use.

---

## 🎯 Nilai Tambah Platform

| Fitur | Deskripsi |
|-------|-----------|
| **Single API Key** | Satu key untuk semua API, tidak perlu registrasi di banyak tempat |
| **Format Standar** | Response JSON yang konsisten dan sudah dibersihkan |
| **Dokumentasi BI** | Dokumentasi lengkap dalam Bahasa Indonesia |
| **Caching Cerdas** | Data di-cache untuk performa lebih cepat & mengurangi beban sumber |
| **Rate Limiting** | Proteksi terhadap abuse dengan rate limiting per tier |
| **Monitoring** | Health check & status page untuk semua API sumber |
| **Dashboard** | Single dashboard untuk manage API key, billing, dan usage |

---

## ⚖️ Pertimbangan Legalitas & ToS API Sumber

| API | Komersial? | Retriksi & Catatan |
|-----|-----------|--------------------|
| **BMKG (Cuaca & Gempa)** | ✅ Boleh | Data publik pemerintah. **Wajib mencantumkan atribusi BMKG**. |
| **AlAdhan (Jadwal Sholat)** | ✅ Boleh | Gratis & open. Disarankan mencantumkan atribusi. |
| **Jikan / MyAnimeList (Anime)** | ⚠️ Abu-abu | Unofficial API (scraping MAL). Rate limit 3 req/detik. |
| **TMDB (Film)** | ❌ Perlu Lisensi | Gratis untuk non-komersial. Wajib lisensi komersial untuk dijual. |
| **OMDB (Film)** | ❌ CC BY-NC 4.0 | Non-komersial saja pada tier gratis. |
| **ExchangeRate-API (Kurs)** | ✅ Boleh | Open tier gratis tersedia. |

---

## 🏛️ Arsitektur Sistem

```mermaid
graph TB
    subgraph "Client Layer"
        A[Web Dashboard] 
        B[SDK / Client Library]
        C[Direct REST API]
    end

    subgraph "API Gateway Layer"
        D[Express.js Gateway]
        E[Auth Middleware - API Key Validation]
        F[Rate Limiter Middleware]
        G[Usage Metering Middleware]
        H[Cache Layer - Redis]
    end

    subgraph "Service Layer"
        I[Weather Service - BMKG]
        J[Prayer Times Service]
        K[Anime Service - Jikan]
        L[Movie Service - TMDB]
        M[Earthquake Service]
        N[Currency Service]
    end

    subgraph "Data Layer"
        O[(PostgreSQL - Users, Keys, Plans)]
        P[(Redis - Cache, Rate Limits)]
        Q[Queue - BullMQ]
    end

    subgraph "External APIs"
        R[BMKG API]
        S[Aladhan API]
        T[Jikan API]
        U[TMDB API]
        V[Other APIs]
    end

    A --> D
    B --> D
    C --> D
    D --> E --> F --> G --> H
    H --> I & J & K & L & M & N
    I --> R
    J --> S
    K --> T
    L --> U
    M --> R
    N --> V
    E & F & G --> O
    H & F --> P
    G --> Q
```

---

## 📁 Struktur Proyek

```
Platform-api-gateway/
├── PRD.md                          # Dokumentasi Arsitektur & Requirements
├── TASK.md                         # Breakdown Tugas & Implementation Checklist
├── package.json
├── .env.example
├── .env
├── prisma/
│   └── schema.prisma              # Database schema
├── src/
│   ├── index.js                    # Entry point
│   ├── app.js                      # Express app setup
│   ├── config/
│   │   ├── index.js                # Config loader
│   │   ├── redis.js                # Redis connection
│   │   └── database.js             # DB connection
│   ├── middlewares/
│   │   ├── auth.js                 # API key authentication
│   │   ├── rateLimiter.js          # Rate limiting per plan
│   │   ├── usageTracker.js         # Usage metering
│   │   ├── cache.js                # Response caching
│   │   ├── errorHandler.js         # Global error handler
│   │   └── requestLogger.js        # Request logging
│   ├── routes/
│   │   ├── index.js                # Route aggregator
│   │   ├── auth.routes.js          # Auth & registration
│   │   ├── account.routes.js       # Account & Key management
│   │   ├── weather.routes.js       # Weather endpoints
│   │   ├── prayer.routes.js        # Prayer times endpoints
│   │   ├── anime.routes.js         # Anime endpoints
│   │   ├── movie.routes.js         # Movie endpoints
│   │   ├── earthquake.routes.js    # Earthquake endpoints
│   │   └── currency.routes.js      # Currency endpoints
│   ├── services/
│   │   ├── weather.service.js      # BMKG data fetcher & transformer
│   │   ├── prayer.service.js       # Prayer times fetcher
│   │   ├── anime.service.js        # Anime data fetcher
│   │   ├── movie.service.js        # Movie data fetcher
│   │   ├── earthquake.service.js   # Earthquake data fetcher
│   │   └── currency.service.js     # Currency data fetcher
│   ├── utils/
│   │   ├── apiClient.js            # Axios instance with retry
│   │   ├── responseFormatter.js    # Standarisasi response
│   │   ├── keyGenerator.js         # API key generator
│   │   └── validator.js            # Input validation
│   └── docs/
│       └── swagger.js              # OpenAPI/Swagger config
├── public/
│   └── dashboard/                  # Frontend dashboard (SPA)
│       ├── index.html
│       ├── style.css
│       └── app.js
└── tests/
    ├── services/
    └── routes/
```

---

## 🔧 Tech Stack

| Komponen | Teknologi | Alasan |
|----------|-----------|--------|
| **Runtime** | Node.js 20+ | Ecosystem luas, async-native |
| **Framework** | Express.js | Mature, banyak middleware |
| **Database** | PostgreSQL + Prisma ORM | Reliable, type-safe queries |
| **Cache** | Redis | In-memory caching & rate limiting |
| **Queue** | BullMQ | Background job processing |
| **API Docs** | Swagger/OpenAPI 3.0 | Standar industri |
| **Auth** | API Key + JWT (dashboard) | Simple tapi secure |
| **Validation** | Joi | Schema validation |

---

## 💰 Sistem Langganan (Pricing Tiers)

| Plan | Harga/bulan | Rate Limit | Request/bulan | Fitur |
|------|-------------|------------|---------------|-------|
| **Free** | Rp 0 | 10 req/menit | 1.000 | 3 API dasar, community support |
| **Starter** | Rp 49.000 | 60 req/menit | 50.000 | Semua API, email support |
| **Pro** | Rp 149.000 | 300 req/menit | 500.000 | Semua API, priority support, webhook |
| **Enterprise** | Custom | Custom | Unlimited | SLA 99.9%, dedicated support |

---

## 📊 Response Format Standar

Format Sukses:
```json
{
  "success": true,
  "code": 200,
  "message": "Data cuaca berhasil diambil",
  "data": { ... },
  "meta": {
    "source": "bmkg",
    "cached": true,
    "cache_expires_at": "2026-08-05T16:00:00+08:00",
    "request_id": "req_abc123",
    "response_time_ms": 45
  }
}
```

Format Error:
```json
{
  "success": false,
  "code": 429,
  "message": "Rate limit tercapai. Upgrade plan untuk limit lebih tinggi.",
  "error": {
    "type": "RATE_LIMIT_EXCEEDED",
    "retry_after": 60
  }
}
```

---

## 🚀 Fase 5 — Monetisasi (Payment Gateway), SDK & Webhooks

### 5.1 Payment Gateway Integration (Midtrans / Xendit)
- **Snap API / Invoice Integration**: Pembuatan invoice otomatis saat pengguna memilih upgrade plan.
- **Webhook Listener**: Endpoint `POST /api/v1/billing/webhook` untuk memproses notifikasi pembayaran otomatis dari payment gateway (`settlement`, `pending`, `expire`).
- **Auto Plan Upgrade**: Otomatis memperbarui `planId` dan kuota user setelah transaksi berhasil.
- **Riwayat Transaksi**: Halaman riwayat tagihan dan download invoice di Dashboard.

### 5.2 Official Node.js SDK (`@apigateway/sdk`)
- Package npm yang ringan (TypeScript & CommonJS compatible).
- Mengabstraksi pemanggilan REST API menjadi metode objek yang bersih:
  ```javascript
  const gateway = new ApiGatewayClient('apigw_live_xxxxxxxx');
  const cuaca = await gateway.weather.getForecast({ adm4: '31.71.03.1001' });
  const gempa = await gateway.earthquake.getLatest();
  ```

### 5.3 Webhook Support (Real-Time Disaster Alert)
- Pengguna paket Pro/Enterprise dapat mendaftarkan URL Webhook (`POST /api/v1/account/webhooks`).
- Sistem background worker (BullMQ) secara berkala memeriksa BMKG dan mengirimkan HTTP POST notification real-time jika terjadi gempa signifikan (M ≥ 5.0).

### 5.4 Analytics Dashboard Enhancement
- Grafik respon time (p50, p90, p99) dan breakdown per-service menggunakan Chart.js di Dashboard.

