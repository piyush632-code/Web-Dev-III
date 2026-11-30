// 404 Not Found Middleware for unhandled routes
exports.notFoundRoute = (req, res, next) => {
  const error = new Error(`Route ${req.originalUrl} not found`);
  error.statusCode = 404;
  next(error);
};

// Centralized Global Error Handling Middleware
// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Handle Mongoose Validation Error
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }
  // Handle Mongoose Bad ObjectId (CastError)
  else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }
  // Handle MongoDB Duplicate Key Error (e.g., SKU already exists)
  else if (err.code === 11000) {
    status = 409;
    const duplicatedField = Object.keys(err.keyValue || {}).join(', ');
    message = `Duplicate value for field: ${duplicatedField}. Must be unique.`;
  }

  res.status(status).json({
    error: message,
    status,
  });
};
