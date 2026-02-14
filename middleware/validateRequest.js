const { validationResult } = require('express-validator');

function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  const extracted = errors.array().map((err) => ({ field: err.path || err.param, message: err.msg }));
  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    error: { details: extracted },
  });
}

module.exports = { validateRequest };
