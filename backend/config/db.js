require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'astrology_db',
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

/**
 * Executes a lightweight query to verify MySQL pool connectivity.
 * @returns {Promise<{ connected: boolean }>}
 */
async function testConnection() {
  if (!process.env.DB_USER || !process.env.DB_NAME) {
    return { connected: false };
  }

  try {
    await pool.query('SELECT 1');
    return { connected: true };
  } catch (err) {
    console.error('Database connection test failed:', err.code || err.message);
    return { connected: false };
  }
}

module.exports = {
  pool,
  testConnection,
};
