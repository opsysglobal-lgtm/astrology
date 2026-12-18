const { pool } = require('../config/db');

/**
 * Finds an admin by email including password hash (for authentication only).
 * @param {string} email
 * @returns {Promise<object|null>}
 */
async function findAdminByEmail(email) {
  const [rows] = await pool.query(
    'SELECT id, name, email, password, created_at FROM admins WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] || null;
}

/**
 * Finds an admin by ID without returning the password hash.
 * @param {number} id
 * @returns {Promise<object|null>}
 */
async function findAdminById(id) {
  const [rows] = await pool.query(
    'SELECT id, name, email, created_at FROM admins WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] || null;
}

/**
 * Inserts a new admin record with an already-hashed password.
 * @param {{ name: string, email: string, passwordHash: string }} data
 * @returns {Promise<object>}
 */
async function createAdmin({ name, email, passwordHash }) {
  const [result] = await pool.query(
    'INSERT INTO admins (name, email, password) VALUES (?, ?, ?)',
    [name, email, passwordHash]
  );
  return findAdminById(result.insertId);
}

module.exports = {
  findAdminByEmail,
  findAdminById,
  createAdmin,
};
