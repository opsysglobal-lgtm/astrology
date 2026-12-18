const { pool } = require('../config/db');

const VALID_RASHIS = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
];

/**
 * Fetches all saved predictions for a given year.
 * @param {number} year
 * @returns {Promise<object[]>}
 */
async function findAllByYear(year = 2027) {
  const [rows] = await pool.query(
    `SELECT id, year, rashi_key,
            education_en, education_hi,
            health_en, health_hi,
            business_en, business_hi,
            job_en, job_hi,
            updated_at
     FROM rashi_predictions
     WHERE year = ?`,
    [year]
  );
  return rows;
}

/**
 * Inserts or updates a Rashi prediction for a given year.
 * @param {number} year
 * @param {string} rashiKey
 * @param {object} data
 * @returns {Promise<object>}
 */
async function upsertPrediction(year, rashiKey, data) {
  const {
    education_en = null,
    education_hi = null,
    health_en = null,
    health_hi = null,
    business_en = null,
    business_hi = null,
    job_en = null,
    job_hi = null,
  } = data;

  await pool.query(
    `INSERT INTO rashi_predictions
      (year, rashi_key, education_en, education_hi, health_en, health_hi, business_en, business_hi, job_en, job_hi)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       education_en = VALUES(education_en),
       education_hi = VALUES(education_hi),
       health_en = VALUES(health_en),
       health_hi = VALUES(health_hi),
       business_en = VALUES(business_en),
       business_hi = VALUES(business_hi),
       job_en = VALUES(job_en),
       job_hi = VALUES(job_hi)`,
    [
      year,
      rashiKey,
      education_en,
      education_hi,
      health_en,
      health_hi,
      business_en,
      business_hi,
      job_en,
      job_hi,
    ]
  );

  const [rows] = await pool.query(
    `SELECT id, year, rashi_key,
            education_en, education_hi,
            health_en, health_hi,
            business_en, business_hi,
            job_en, job_hi,
            updated_at
     FROM rashi_predictions
     WHERE year = ? AND rashi_key = ?
     LIMIT 1`,
    [year, rashiKey]
  );

  return rows[0] || null;
}

module.exports = {
  VALID_RASHIS,
  findAllByYear,
  upsertPrediction,
};
