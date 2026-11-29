/**
 * Central error handler. Every controller catches errors and calls next(err),
 * which lands here. Produces a consistent JSON error shape.
 */
function errorHandler(err, req, res, _next) {
  console.error('❌ Error:', err.message);

  if (process.env.NODE_ENV !== 'test') {
    console.error('❌ Error:', err.message);
  }

  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    const fields = Object.keys(err.errors).reduce((acc, k) => {
      acc[k] = err.errors[k].message;
      return acc;
    }, {});
    return res.status(400).json({ error: 'Validation failed', fields });
  }

  // Mongoose duplicate key (e.g. email already exists)
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(409).json({ error: `${field} already exists` });
  }

  // JWT errors (thrown by middleware)
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Invalid token' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Token expired' });
  }

  // Default
  const status = err.status || err.statusCode || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
}

module.exports = errorHandler;