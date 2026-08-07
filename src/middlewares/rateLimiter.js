const redis = require('../config/redis');
const { RateLimitError } = require('../utils/errors');
const logger = require('../utils/logger');

/**
 * Custom Redis-backed sliding window rate limiter
 */
async function rateLimiter(req, res, next) {
  try {
    const key = req.apiKey ? `ratelimit:${req.apiKey.id}` : `ratelimit:ip:${req.ip}`;
    const limit = req.plan ? req.plan.rateLimitPerMinute : 10; // Default 10/min for unauthenticated
    const windowSeconds = 60;

    const current = await redis.incr(key);

    if (current === 1) {
      await redis.expire(key, windowSeconds);
    }

    const ttl = await redis.ttl(key);

    res.set('X-RateLimit-Limit', limit);
    res.set('X-RateLimit-Remaining', Math.max(0, limit - current));
    res.set('X-RateLimit-Reset', Date.now() + (ttl > 0 ? ttl * 1000 : windowSeconds * 1000));

    if (current > limit) {
      throw new RateLimitError(
        `Rate limit exceeded (${limit} requests per minute). Retry in ${ttl} seconds.`,
        ttl
      );
    }

    next();
  } catch (err) {
    if (err instanceof RateLimitError) {
      return next(err);
    }
    // Fallback if Redis fails — pass through with warning
    logger.warn(`Rate limiter fallback (Redis error): ${err.message}`);
    next();
  }
}

module.exports = { rateLimiter };
