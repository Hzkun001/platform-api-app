const Redis = require('ioredis');
const config = require('./index');

const redisOptions = {
  lazyConnect: true,
  enableOfflineQueue: false,
  connectTimeout: 2000,
  maxRetriesPerRequest: 1,
  retryStrategy(times) {
    if (times > 2) {
      return null;
    }
    return 100;
  },
};

const redis = config.redis.url
  ? new Redis(config.redis.url, redisOptions)
  : new Redis({
      host: config.redis.host,
      port: config.redis.port,
      password: config.redis.password,
      ...redisOptions,
    });

redis.on('connect', () => {
  console.log('⚡ Redis connected successfully.');
});

redis.on('error', (err) => {
  // Gracefully suppress Redis connection warnings in serverless environments
  if (process.env.NODE_ENV !== 'test') {
    console.warn('⚠️ Redis notice:', err.message);
  }
});

let isConnecting = false;

/**
 * Safely execute Redis command.
 * If Redis is unavailable or connection closed, return fallback without throwing 500 error.
 */
redis.safeCall = async (fnName, ...args) => {
  try {
    if (['wait', 'close', 'end'].includes(redis.status) && !isConnecting) {
      isConnecting = true;
      redis
        .connect()
        .catch(() => {})
        .finally(() => {
          isConnecting = false;
        });
    }
    if (redis.status !== 'ready') {
      return null;
    }
    return await redis[fnName](...args);
  } catch (err) {
    if (process.env.NODE_ENV !== 'test') {
      console.warn(`⚠️ Redis safeCall (${fnName}) bypassed: ${err.message}`);
    }
    return null;
  }
};

module.exports = redis;

