require('dotenv').config();
const mysql = require('mysql2/promise');

const DB_NAME = process.env.DB_NAME || 'astrology_db';

/**
 * Safely initializes the MySQL database and required tables.
 * Safe to run multiple times (idempotent).
 */
async function initializeDatabase() {
  if (!process.env.DB_USER || process.env.DB_PASSWORD === undefined) {
    throw new Error(
      'Missing database credentials. Configure DB_HOST, DB_USER, DB_PASSWORD, and DB_NAME in backend/.env.'
    );
  }

  if (!/^[a-zA-Z0-9_]+$/.test(DB_NAME)) {
    throw new Error('Invalid DB_NAME format. Only letters, numbers, and underscores are allowed.');
  }

  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      allowPublicKeyRetrieval: true,
    });

    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await connection.changeUser({ database: DB_NAME });

    await connection.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id INT NOT NULL AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_admins_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS enquiries (
        id INT NOT NULL AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL,
        mobile VARCHAR(20) NOT NULL,
        dob DATE NULL,
        birth_time TIME NULL,
        birth_place VARCHAR(150) NULL,
        consultation_type VARCHAR(100) NULL,
        message TEXT NULL,
        status ENUM('New','Contacted','In Progress','Completed','Cancelled') NOT NULL DEFAULT 'New',
        admin_notes TEXT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        INDEX idx_enquiries_email (email),
        INDEX idx_enquiries_mobile (mobile),
        INDEX idx_enquiries_status (status),
        INDEX idx_enquiries_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS rashi_predictions (
        id INT NOT NULL AUTO_INCREMENT,
        year INT NOT NULL DEFAULT 2027,
        rashi_key VARCHAR(30) NOT NULL,
        education_en TEXT NULL,
        education_hi TEXT NULL,
        health_en TEXT NULL,
        health_hi TEXT NULL,
        business_en TEXT NULL,
        business_hi TEXT NULL,
        job_en TEXT NULL,
        job_hi TEXT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_rashi_year (year, rashi_key)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    console.log(
      `Database "${DB_NAME}" and tables ("admins", "enquiries", "rashi_predictions") verified successfully.`
    );
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

if (require.main === module) {
  initializeDatabase()
    .then(() => {
      process.exit(0);
    })
    .catch((err) => {
      console.error('Database initialization failed:', err.code || err.message);
      process.exit(1);
    });
}

module.exports = { initializeDatabase };
