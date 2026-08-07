const prisma = require('../config/database');
const { hashApiKey } = require('../utils/keyGenerator');
const { UnauthorizedError, ForbiddenError } = require('../utils/errors');
const logger = require('../utils/logger');

/**
 * Middleware to authenticate requests via X-API-Key header
 */
async function authApiKey(req, res, next) {
  try {
    const apiKeyHeader = req.headers['x-api-key'] || req.query.api_key;

    if (!apiKeyHeader) {
      throw new UnauthorizedError('Header X-API-Key or ?api_key query parameter required');
    }

    const keyHash = hashApiKey(apiKeyHeader);

    // Fetch key with associated user & plan
    const keyRecord = await prisma.apiKey.findUnique({
      where: { keyHash },
      include: {
        user: {
          include: {
            plan: true,
          },
        },
      },
    });

    if (!keyRecord || !keyRecord.isActive) {
      throw new UnauthorizedError('API key is invalid, inactive, or revoked');
    }

    if (keyRecord.expiresAt && keyRecord.expiresAt < new Date()) {
      throw new UnauthorizedError('API key has expired');
    }

    // Attach to request
    req.apiKey = keyRecord;
    req.user = keyRecord.user;
    req.plan = keyRecord.user.plan;

    // Update lastUsedAt asynchronously (non-blocking)
    prisma.apiKey
      .update({
        where: { id: keyRecord.id },
        data: { lastUsedAt: new Date() },
      })
      .catch((err) => logger.error(`Failed to update lastUsedAt: ${err.message}`));

    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Middleware to restrict access based on service allowance in user's Plan
 */
function checkServiceAccess(serviceName) {
  return (req, res, next) => {
    if (!req.plan) {
      return next(new ForbiddenError('No active plan assigned to user'));
    }

    const allowed = req.plan.allowedServices.includes(serviceName);
    if (!allowed) {
      return next(
        new ForbiddenError(
          `Service '${serviceName}' is not included in your current plan (${req.plan.name}). Please upgrade.`
        )
      );
    }
    next();
  };
}

module.exports = {
  authApiKey,
  checkServiceAccess,
};
