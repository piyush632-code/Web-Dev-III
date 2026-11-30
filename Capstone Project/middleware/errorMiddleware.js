exports.notFoundHandler = (req, res, next) => {
  const error = new Error(`Resource endpoint '${req.originalUrl}' was not found on this server`);
  error.statusCode = 404;
  next(error);
};

// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid format for field ${err.path}: ${err.value}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicatedKeys = Object.keys(err.keyValue || {}).join(', ');
    message = `Duplicate record conflict for field(s): ${duplicatedKeys}`;
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Malformed authentication token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token has expired';
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
