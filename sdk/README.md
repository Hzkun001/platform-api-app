# 📦 Official Node.js SDK — Platform API Gateway

Official SDK ringan untuk mengakses API Cuaca BMKG, Gempa, Jadwal Sholat, Anime, Film, dan Kurs Mata Uang dalam 1 client library.

---

## 🚀 Quick Start

### 1. Inisialisasi Client
```javascript
const ApiGatewayClient = require('./sdk');

const gateway = new ApiGatewayClient('apigw_live_demo1234567890abcdef1234567890', {
  baseUrl: 'http://localhost:3000/api/v1',
});
```

### 2. Contoh Penggunaan Service

#### ⛅ Prakiraan Cuaca BMKG
```javascript
const weather = await gateway.weather.getForecast({ adm4: '31.71.03.1001' });
console.log(weather.data.forecasts);
```

#### 🌋 Gempa Terbaru BMKG
```javascript
const gempa = await gateway.earthquake.getLatest();
console.log(`Gempa M${gempa.data.magnitude} di ${gempa.data.region}`);
```

#### 🕌 Jadwal Sholat
```javascript
const prayer = await gateway.prayer.getTimes({ city: 'Bandung', country: 'Indonesia' });
console.log(prayer.data.timings);
```

#### 🎌 Search Anime
```javascript
const anime = await gateway.anime.search({ q: 'Naruto', limit: 5 });
console.log(anime.data.results);
```

#### 🎬 Search Movies
```javascript
const movies = await gateway.movies.search({ q: 'Avengers' });
console.log(movies.data);
```

#### 💵 Konversi Kurs
```javascript
const convert = await gateway.currency.convert({ from: 'USD', to: 'IDR', amount: 100 });
console.log(`100 USD = Rp ${convert.data.result.toLocaleString('id-ID')}`);
```
