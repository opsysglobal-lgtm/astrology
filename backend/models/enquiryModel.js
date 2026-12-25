const { pool } = require('../config/db');

const ALLOWED_STATUSES = ['New', 'Contacted', 'In Progress', 'Completed', 'Cancelled'];

const ENQUIRY_COLUMNS = `
  id,
  name,
  email,
  mobile,
  DATE_FORMAT(dob, '%Y-%m-%d') AS dob,
  TIME_FORMAT(birth_time, '%H:%i:%s') AS birth_time,
  birth_place,
  consultation_type,
  message,
  status,
  admin_notes,
  created_at,
  updated_at
`;

/**
 * Inserts a new enquiry and returns the stored record.
 * @param {object} data
 * @returns {Promise<object>}
 */
async function createEnquiry(data) {
  const {
    name,
    email,
    mobile,
    dob = null,
    birth_time = null,
    birth_place = null,
    consultation_type = null,
    message = null,
  } = data;

  const [result] = await pool.query(
    `INSERT INTO enquiries
      (name, email, mobile, dob, birth_time, birth_place, consultation_type, message)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [name, email, mobile, dob, birth_time, birth_place, consultation_type, message]
  );

  return findEnquiryById(result.insertId);
}

/**
 * Lists enquiries with optional status filter, search term, and pagination.
 * @param {object} options
 * @returns {Promise<{ enquiries: object[], pagination: object }>}
 */
async function findAllEnquiries({ status, search, page = 1, limit = 20 } = {}) {
  const conditions = [];
  const params = [];

  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }

  if (search) {
    const pattern = `%${search}%`;
    conditions.push('(name LIKE ? OR email LIKE ? OR mobile LIKE ?)');
    params.push(pattern, pattern, pattern);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM enquiries ${whereClause}`,
    params
  );

  const [rows] = await pool.query(
    `SELECT e.id, e.name, e.email, e.mobile,
            DATE_FORMAT(e.dob, '%Y-%m-%d') AS dob,
            TIME_FORMAT(e.birth_time, '%H:%i:%s') AS birth_time,
            e.birth_place, e.consultation_type, e.message, e.status, e.admin_notes,
            e.created_at, e.updated_at,
            IF(r.id IS NOT NULL, 1, 0) AS has_birth_chart
     FROM enquiries e
     LEFT JOIN birth_chart_reports r ON r.enquiry_id = e.id
     ${whereClause}
     ORDER BY e.created_at DESC, e.id DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const total = Number(countRow.total) || 0;

  return {
    enquiries: rows,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.ceil(total / safeLimit) || 1,
    },
  };
}

/**
 * Finds a single enquiry by primary key.
 * @param {number} id
 * @returns {Promise<object|null>}
 */
async function findEnquiryById(id) {
  const [rows] = await pool.query(
    `SELECT ${ENQUIRY_COLUMNS} FROM enquiries WHERE id = ?`,
    [id]
  );
  return rows[0] || null;
}

/**
 * Updates status and/or admin_notes for an enquiry.
 * @param {number} id
 * @param {object} updates
 * @returns {Promise<object|null>}
 */
async function updateEnquiryById(id, updates) {
  const fields = [];
  const params = [];

  if (updates.status !== undefined) {
    fields.push('status = ?');
    params.push(updates.status);
  }

  if (updates.admin_notes !== undefined) {
    fields.push('admin_notes = ?');
    params.push(updates.admin_notes);
  }

  if (fields.length === 0) {
    return findEnquiryById(id);
  }

  params.push(id);
  const [result] = await pool.query(
    `UPDATE enquiries SET ${fields.join(', ')} WHERE id = ?`,
    params
  );

  if (result.affectedRows === 0) {
    return null;
  }

  return findEnquiryById(id);
}

/**
 * Deletes an enquiry by primary key.
 * @param {number} id
 * @returns {Promise<boolean>}
 */
async function deleteEnquiryById(id) {
  const [result] = await pool.query('DELETE FROM enquiries WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = {
  ALLOWED_STATUSES,
  createEnquiry,
  findAllEnquiries,
  findEnquiryById,
  updateEnquiryById,
  deleteEnquiryById,
};
