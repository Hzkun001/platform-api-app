const { errorResponse } = require('../utils/responseFormatter');
const logger = require('../utils/logger');

function globalErrorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  const type = err.type || 'INTERNAL_ERROR';

  if (statusCode >= 500) {
    logger.error(`[Unhandled Error] ${req.method} ${req.originalUrl}:`, err);
  }

  const details = process.env.NODE_ENV === 'development' ? { stack: err.stack } : null;

  return errorResponse(res, statusCode, message, type, details);
}

module.exports = { globalErrorHandler };
