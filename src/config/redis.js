const Redis = require('ioredis');
const config = require('./index');

const redis = new Redis({
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
  lazyConnect: true,
  enableOfflineQueue: false,
  connectTimeout: 3000,
  maxRetriesPerRequest: 1,
  retryStrategy(times) {
    if (times > 2) {
      return null;
    }
    return 100;
  },
});

redis.on('connect', () => {
  console.log('⚡ Redis connected successfully.');
});

redis.on('error', (err) => {
  console.warn('⚠️ Redis notice:', err.message);
});

/**
 * Safely execute Redis command.
 * If Redis is unavailable or connection closed, return fallback without throwing 500 error.
 */
redis.safeCall = async (fnName, ...args) => {
  try {
    if (['wait', 'close', 'end'].includes(redis.status)) {
      await redis.connect().catch(() => {});
    }
    if (redis.status !== 'ready') {
      return null;
    }
    return await redis[fnName](...args);
  } catch (err) {
    console.warn(`⚠️ Redis safeCall (${fnName}) bypassed: ${err.message}`);
    return null;
  }
};

module.exports = redis;
