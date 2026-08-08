const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');
const config = require('../config');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: `${config.appName} API Documentation`,
      version: '1.0.0',
      description: `
Dokumentasi API Gateway & Marketplace Agregasi API Indonesia & Internasional.

### Fitur Utama:
- **Authentication**: Menggunakan Header \`X-API-Key\`
- **Response Format**: Standar JSON dengan metadata cache & latency
- **Caching**: Automated Redis cache-aside dengan TTL terkonfigurasi
- **Rate Limiting**: Dibatasi sesuai plan tier (Free: 10 req/min, Starter: 60 req/min, Pro: 300 req/min)

### Daftar Service:
1. **Weather**: Prakiraan cuaca desa/kelurahan dari BMKG
2. **Earthquake**: Gempa bumi terbaru & dirasakan dari BMKG
3. **Prayer**: Jadwal sholat & arah kiblat dari AlAdhan
4. **Anime**: Data anime dari Jikan / MyAnimeList
5. **Movie**: Data film dari TMDB
6. **Currency**: Kurs mata uang & konversi
      `,
    },
    servers: [
      {
        url: config.appUrl,
        description: 'Server Utama',
      },
    ],
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key',
          description: 'Masukkan API Key kamu (contoh: apigw_live_demo1234567890abcdef1234567890)',
        },
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Token JWT untuk Account & Dashboard endpoints',
        },
      },
    },
  },
  apis: [path.join(__dirname, '../routes/*.js')],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
