/**
 * Formats a successful API response
 */
function successResponse(res, data, message = 'Success', meta = {}) {
  const statusCode = res.statusCode >= 200 && res.statusCode < 300 ? res.statusCode : 200;

  return res.status(statusCode).json({
    success: true,
    code: statusCode,
    message,
    data,
    meta: {
      cached: res.locals.cached || false,
      request_id: res.locals.requestId || null,
      response_time_ms: res.locals.startTime ? Date.now() - res.locals.startTime : undefined,
      ...meta,
    },
  });
}

/**
 * Formats an error API response
 */
function errorResponse(res, statusCode, message, type = 'INTERNAL_ERROR', details = null) {
  return res.status(statusCode).json({
    success: false,
    code: statusCode,
    message,
    error: {
      type,
      ...(details ? { details } : {}),
    },
    meta: {
      request_id: res.locals.requestId || null,
    },
  });
}

module.exports = {
  successResponse,
  errorResponse,
};
