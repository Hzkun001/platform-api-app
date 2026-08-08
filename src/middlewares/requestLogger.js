const crypto = require('crypto');
const logger = require('../utils/logger');

function requestLogger(req, res, next) {
  res.locals.startTime = Date.now();
  const uuid = crypto.randomUUID ? crypto.randomUUID().replace(/-/g, '') : crypto.randomBytes(16).toString('hex');
  res.locals.requestId = `req_${uuid.substring(0, 12)}`;

  res.set('X-Request-Id', res.locals.requestId);

  res.on('finish', () => {
    const duration = Date.now() - res.locals.startTime;
    const logMsg = `${req.method} ${req.originalUrl || req.url} ${res.statusCode} ${duration}ms - IP: ${req.ip}`;

    if (res.statusCode >= 500) {
      logger.error(logMsg);
    } else if (res.statusCode >= 400) {
      logger.warn(logMsg);
    } else {
      logger.info(logMsg);
    }
  });

  next();
}

module.exports = { requestLogger };
