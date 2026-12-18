const { testConnection } = require('../config/db');

/**
 * Handles GET /api/health to report server and database status.
 */
async function getHealth(req, res) {
  const { connected } = await testConnection();
  const timestamp = new Date().toISOString();

  if (connected) {
    return res.status(200).json({
      status: 'ok',
      server: 'running',
      database: 'connected',
      timestamp,
    });
  }

  return res.status(503).json({
    status: 'degraded',
    server: 'running',
    database: 'disconnected',
    message: 'Database connection unavailable',
    timestamp,
  });
}

module.exports = { getHealth };
