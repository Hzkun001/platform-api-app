const Redis = require('ioredis');
const config = require('./index');

const redis = new Redis({
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
  lazyConnect: true,
  enableOfflineQueue: true,
  connectTimeout: 5000,
  maxRetriesPerRequest: 1,
  retryStrategy(times) {
    if (times > 3) {
      return null;
    }
    return 200;
  },
});

redis.on('connect', () => {
  console.log('⚡ Redis connected successfully.');
});

redis.on('error', (err) => {
  console.warn('⚠️ Redis error:', err.message);
});

module.exports = redis;
