const redis = require('../config/redis');
const prisma = require('../config/database');
const { ForbiddenError } = require('../utils/errors');
const logger = require('../utils/logger');

/**
 * Middleware to enforce monthly request quotas & record usage logs
 */
async function usageTracker(req, res, next) {
  if (!req.apiKey || !req.user || !req.plan) {
    return next();
  }

  const userId = req.user.id;
  const currentMonth = new Date().toISOString().substring(0, 7); // "2026-08"
  const counterKey = `usage:${userId}:${currentMonth}`;

  try {
    // Check current month request count
    const usageCountStr = await redis.safeCall('get', counterKey);
    const currentUsage = usageCountStr ? parseInt(usageCountStr, 10) : 0;

    if (currentUsage >= req.plan.monthlyLimit) {
      throw new ForbiddenError(
        `Monthly quota limit reached (${req.plan.monthlyLimit} reqs). Upgrade your plan to continue.`
      );
    }

    // Intercept response finish to log usage
    res.on('finish', () => {
      if (res.statusCode < 400) {
        // Increment redis month counter
        redis.safeCall('incr', counterKey).catch((e) => logger.error(`Redis incr error: ${e.message}`));

        // Log specific request to DB asynchronously
        const responseTimeMs = res.locals.startTime ? Date.now() - res.locals.startTime : 0;
        prisma.usageLog
          .create({
            data: {
              apiKeyId: req.apiKey.id,
              endpoint: req.originalUrl || req.url,
              method: req.method,
              statusCode: res.statusCode,
              responseTimeMs,
              cached: res.locals.cached || false,
            },
          })
          .catch((err) => logger.error(`UsageLog record failed: ${err.message}`));
      }
    });

    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { usageTracker };
