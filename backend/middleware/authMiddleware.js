const jwt = require('jsonwebtoken');
const adminModel = require('../models/adminModel');

/**
 * Verifies the Bearer JWT token and attaches the authenticated admin to req.admin.
 */
async function authenticateAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret || jwtSecret === 'replace_with_a_long_random_secret') {
    console.error('JWT_SECRET is missing or still using the example placeholder.');
    return res.status(500).json({ message: 'Server authentication configuration error' });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    const admin = await adminModel.findAdminById(decoded.id);
    if (!admin) {
      return res.status(401).json({ message: 'Invalid or expired session' });
    }

    req.admin = admin;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
    console.error('Authentication middleware error:', err.code || err.message);
    return res.status(500).json({ message: 'Authentication verification failed' });
  }
}

module.exports = { authenticateAdmin };
