const crypto = require('crypto');
const redis = require('../config/redis');
const logger = require('../utils/logger');

/**
 * Express middleware for Redis response caching
 * @param {number} defaultTTL - Default TTL in seconds
 */
function cacheMiddleware(defaultTTL = 300) {
  return async (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Support Cache-Control: no-cache
    if (req.headers['cache-control'] === 'no-cache') {
      return next();
    }

    // Create unique cache key from method, path, and query params
    const cacheKeyRaw = `${req.method}:${req.baseUrl}${req.path}:${JSON.stringify(req.query)}`;
    const cacheKey = `cache:${crypto.createHash('sha256').update(cacheKeyRaw).digest('hex').substring(0, 24)}`;

    res.locals.cacheKey = cacheKey;

    try {
      const cachedResponse = await redis.safeCall('get', cacheKey);

      if (cachedResponse) {
        res.locals.cached = true;
        res.set('X-Cache', 'HIT');

        const parsed = JSON.parse(cachedResponse);
        return res.status(200).json({
          ...parsed,
          meta: {
            ...parsed.meta,
            cached: true,
            request_id: res.locals.requestId || null,
            response_time_ms: res.locals.startTime ? Date.now() - res.locals.startTime : 0,
          },
        });
      }

      res.set('X-Cache', 'MISS');
      res.locals.cached = false;

      // Intercept res.json to store in Redis before sending
      const originalJson = res.json.bind(res);
      res.json = (body) => {
        if (res.statusCode >= 200 && res.statusCode < 300 && body && body.success) {
          const ttl = res.locals.cacheTTL || defaultTTL;
          redis.safeCall('set', cacheKey, JSON.stringify(body), 'EX', ttl).catch((err) => {
            logger.warn(`Failed to set Redis cache: ${err.message}`);
          });
        }
        return originalJson(body);
      };

      next();
    } catch (err) {
      logger.warn(`Cache middleware error, proceeding uncached: ${err.message}`);
      res.set('X-Cache', 'BYPASS');
      next();
    }
  };
}

module.exports = { cacheMiddleware };
