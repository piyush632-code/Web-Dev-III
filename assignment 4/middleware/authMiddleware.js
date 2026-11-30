const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Extracts JWT token from Authorization header, x-access-token header, or Cookie header
 */
function extractToken(req) {
  // 1. Authorization header: "Bearer <token>" or "<token>"
  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (authHeader) {
    if (authHeader.startsWith('Bearer ')) {
      return authHeader.slice(7).trim();
    }
    return authHeader.trim();
  }

  // 2. Custom header: "x-access-token"
  if (req.headers['x-access-token']) {
    return req.headers['x-access-token'];
  }

  // 3. Cookie header: "token=eyJhbGci..."
  if (req.headers.cookie) {
    const match = req.headers.cookie.match(/(?:^|;\s*)token=([^;]+)/);
    if (match) {
      return decodeURIComponent(match[1]);
    }
  }

  return null;
}

/**
 * Middleware to verify JWT token and protect routes
 */
exports.verifyToken = async (req, res, next) => {
  const token = extractToken(req);

  // Exact response matching page 3 screenshot: 403 Forbidden with {"message": "No token provided"}
  if (!token) {
    return res.status(403).json({
      message: 'No token provided',
    });
  }

  try {
    const secret = process.env.JWT_SECRET;
    const decoded = jwt.verify(token, secret);

    // Attach decoded user info to request
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token',
    });
  }
};

/**
 * Role-Based Access Control (RBAC) Middleware
 * @param  {...string} allowedRoles - E.g. 'admin'
 */
exports.authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Access forbidden: insufficient role permissions',
      });
    }
    next();
  };
};
