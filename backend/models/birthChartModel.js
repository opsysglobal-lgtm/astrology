const crypto = require('crypto');
const { pool } = require('../config/db');

function parseApiResponse(raw) {
  if (!raw) return null;
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function formatReportRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    report_token: row.report_token,
    enquiry_id: row.enquiry_id,
    full_name: row.full_name || null,
    email: row.email || null,
    mobile: row.mobile || null,
    birth_date: row.birth_date,
    birth_time: row.birth_time,
    birth_place: row.birth_place,
    city: row.city,
    state: row.state,
    country: row.country,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    timezone: row.timezone,
    utc_offset: row.utc_offset,
    api_response: parseApiResponse(row.api_response),
    created_at: row.created_at,
  };
}

async function createReport({
  enquiryId,
  birthDate,
  birthTime,
  birthPlace,
  city = null,
  state = null,
  country = null,
  latitude,
  longitude,
  timezone,
  utcOffset,
  apiResponse,
}) {
  const reportToken = crypto.randomBytes(24).toString('hex');

  await pool.query(
    `INSERT INTO birth_chart_reports
      (report_token, enquiry_id, birth_date, birth_time, birth_place, city, state, country, latitude, longitude, timezone, utc_offset, api_response)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      reportToken,
      enquiryId,
      birthDate,
      birthTime,
      birthPlace,
      city,
      state,
      country,
      latitude,
      longitude,
      timezone,
      utcOffset,
      JSON.stringify(apiResponse),
    ]
  );

  return findByToken(reportToken);
}

async function findByToken(reportToken) {
  const [rows] = await pool.query(
    `SELECT r.id, r.report_token, r.enquiry_id,
            e.name AS full_name,
            DATE_FORMAT(r.birth_date, '%Y-%m-%d') AS birth_date,
            TIME_FORMAT(r.birth_time, '%H:%i:%s') AS birth_time,
            r.birth_place, r.city, r.state, r.country,
            r.latitude, r.longitude, r.timezone, r.utc_offset,
            r.api_response, r.created_at
     FROM birth_chart_reports r
     INNER JOIN enquiries e ON e.id = r.enquiry_id
     WHERE r.report_token = ?
     LIMIT 1`,
    [reportToken]
  );
  return formatReportRow(rows[0]);
}

async function findByEnquiryId(enquiryId) {
  const [rows] = await pool.query(
    `SELECT r.id, r.report_token, r.enquiry_id,
            e.name AS full_name, e.email, e.mobile,
            DATE_FORMAT(r.birth_date, '%Y-%m-%d') AS birth_date,
            TIME_FORMAT(r.birth_time, '%H:%i:%s') AS birth_time,
            r.birth_place, r.city, r.state, r.country,
            r.latitude, r.longitude, r.timezone, r.utc_offset,
            r.api_response, r.created_at
     FROM birth_chart_reports r
     INNER JOIN enquiries e ON e.id = r.enquiry_id
     WHERE r.enquiry_id = ?
     LIMIT 1`,
    [enquiryId]
  );
  return formatReportRow(rows[0]);
}

module.exports = {
  createReport,
  findByToken,
  findByEnquiryId,
};
