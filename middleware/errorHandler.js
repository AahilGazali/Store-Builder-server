function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'Internal server error';
  console.error('[Error]', statusCode, message, err.stack || '');
  res.status(statusCode).json({
    success: false,
    message,
    error: process.env.NODE_ENV === 'development' ? { stack: err.stack, details: err.details } : {},
  });
}

module.exports = { errorHandler };
