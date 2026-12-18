const ApiError = require('../utils/ApiError');
module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  let status = 500,
    message = 'Internal server error',
    errors;
  if (err instanceof ApiError) {
    status = err.status;
    message = err.message;
  } else if (err.code === 11000) {
    status = 409;
    message = 'Email already registered';
  } else if (err.name === 'ZodError' || err.name === 'ValidationError') {
    status = 422;
    message = 'Check your input';
    errors = err.issues?.map((i) => ({
      field: i.path.join('.'),
      message: i.message,
    }));
  } else if (
    ['TokenExpiredError', 'JsonWebTokenError', 'NotBeforeError'].includes(
      err.name,
    )
  ) {
    status = 401;
    message = 'Invalid or expired token';
  } else if (err.name === 'CastError' || err.status === 400) {
    status = 400;
    message = 'Invalid request';
  } else if (err.status === 413 || err.status === 415) {
    status = err.status;
    message = 'Unsupported or oversized body';
  } else console.error(err.name);
  res.status(status).json({ success: false, message, errors });
};
