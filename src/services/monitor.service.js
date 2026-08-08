const redis = require('../config/redis');
const logger = require('../utils/logger');

const SOURCES = [
  { id: 'bmkg', name: 'BMKG Weather API', url: 'https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=31.71.03.1001' },
  { id: 'bmkg_tews', name: 'BMKG Earthquake TEWS', url: 'https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json' },
  { id: 'aladhan', name: 'AlAdhan Prayer API', url: 'https://api.aladhan.com/v1/timingsByCity?city=Jakarta&country=Indonesia' },
  { id: 'jikan', name: 'Jikan Anime API', url: 'https://api.jikan.moe/v4/top/anime?limit=1' },
  { id: 'exchange', name: 'ExchangeRate API', url: 'https://open.er-api.com/v6/latest/IDR' },
];

class MonitorService {
  async checkAllSources() {
    const results = [];

    for (const source of SOURCES) {
      const startTime = Date.now();
      try {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), 5000);
        const response = await fetch(source.url, { signal: controller.signal });
        clearTimeout(id);
        const latencyMs = Date.now() - startTime;

        results.push({
          id: source.id,
          name: source.name,
          status: response.ok ? 'UP' : 'DEGRADED',
          statusCode: response.status,
          latencyMs,
          lastChecked: new Date().toISOString(),
        });
      } catch (err) {
        results.push({
          id: source.id,
          name: source.name,
          status: 'DOWN',
          error: err.message,
          lastChecked: new Date().toISOString(),
        });
      }
    }

    // Cache status result in Redis for 60 seconds
    try {
      await redis.safeCall('set', 'health:sources_status', JSON.stringify(results), 'EX', 60);
    } catch (e) {
      logger.warn(`Failed to store health status in Redis: ${e.message}`);
    }

    return results;
  }

  async getCachedStatus() {
    try {
      const cached = await redis.safeCall('get', 'health:sources_status');
      if (cached) return JSON.parse(cached);
    } catch (e) {
      logger.warn(`Failed to get cached health status: ${e.message}`);
    }
    return this.checkAllSources();
  }
}

module.exports = new MonitorService();
