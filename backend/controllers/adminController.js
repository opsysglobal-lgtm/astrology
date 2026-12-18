const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const adminModel = require('../models/adminModel');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/admin/login
 */
async function loginAdmin(req, res) {
  const payload = req.body && typeof req.body === 'object' ? req.body : {};
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const password = typeof payload.password === 'string' ? payload.password : '';

  if (!email || !EMAIL_REGEX.test(email) || !password) {
    return res.status(400).json({ message: 'Valid email and password are required' });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret || jwtSecret === 'replace_with_a_long_random_secret') {
    console.error('JWT_SECRET is missing or still using the example placeholder.');
    return res.status(500).json({ message: 'Server authentication configuration error' });
  }

  try {
    const admin = await adminModel.findAdminByEmail(email);
    if (!admin) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const passwordMatches = await bcrypt.compare(password, admin.password);
    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: 'admin' },
      jwtSecret,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    return res.status(200).json({
      message: 'Login successful',
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        created_at: admin.created_at,
      },
    });
  } catch (err) {
    console.error('Admin login error:', err.code || err.message);
    return res.status(500).json({ message: 'Login failed' });
  }
}

/**
 * GET /api/admin/me
 */
function getCurrentAdmin(req, res) {
  return res.status(200).json({ admin: req.admin });
}

module.exports = {
  loginAdmin,
  getCurrentAdmin,
};
