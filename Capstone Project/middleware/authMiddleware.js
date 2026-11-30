const jwt = require('jsonwebtoken');

exports.verifyToken = (req, res, next) => {
  let token = null;

  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.headers['x-access-token']) {
    token = req.headers['x-access-token'];
  } else if (req.headers.cookie) {
    const match = req.headers.cookie.match(/(?:^|;\s*)accessToken=([^;]+)/);
    if (match) token = decodeURIComponent(match[1]);
  }

  if (!token) {
    return res.status(403).json({
      success: false,
      message: 'Access denied: No authentication token provided',
    });
  }

  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret) {
    return next(new Error('JWT_ACCESS_SECRET must be configured'));
  }

  try {
    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Authentication failed: Invalid or expired access token',
    });
  }
};

exports.authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Operation requires one of the following roles: [${allowedRoles.join(', ')}]. Your current role is "${req.user?.role}"`,
      });
    }
    next();
  };
};
