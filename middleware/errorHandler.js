module.exports = function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600
    ? error.status
    : 500;

  if (status >= 500) {
    console.error(JSON.stringify({
      level: 'error',
      event: 'http_request_failed',
      requestId: req.id,
      method: req.method,
      path: req.originalUrl,
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? undefined : error.stack,
    }));
  }

  res.status(status).json({
    success: false,
    error: {
      code: status === 404 ? 'NOT_FOUND' : status === 400 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR',
      message: status >= 500 && process.env.NODE_ENV === 'production'
        ? 'An unexpected error occurred'
        : error.message,
      requestId: req.id,
    },
  });
};
