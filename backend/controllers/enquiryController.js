const enquiryModel = require('../models/enquiryModel');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[+\d][\d\s()-]{6,19}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;

/**
 * Parses and validates a positive integer route parameter.
 * @param {string} rawId
 * @returns {number|null}
 */
function parsePositiveId(rawId) {
  if (!/^\d+$/.test(String(rawId))) {
    return null;
  }
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

/**
 * Trims a string value or returns null when empty/missing.
 * @param {unknown} value
 * @returns {string|null}
 */
function normalizeOptionalString(value) {
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Validates that a YYYY-MM-DD string represents an actual calendar date.
 * @param {string} dateStr
 * @returns {boolean}
 */
function isValidCalendarDate(dateStr) {
  if (!DATE_REGEX.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * Validates and sanitizes POST /api/enquiries request payload.
 * @param {object} body
 * @returns {{ errors: object, sanitized: object }}
 */
function validateEnquiryPayload(body) {
  const errors = {};
  const payload = body && typeof body === 'object' ? body : {};

  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  if (!name) {
    errors.name = 'Name is required.';
  } else if (name.length > 100) {
    errors.name = 'Name must not exceed 100 characters.';
  }

  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  if (!email) {
    errors.email = 'Email is required.';
  } else if (email.length > 150 || !EMAIL_REGEX.test(email)) {
    errors.email = 'Please provide a valid email address (max 150 characters).';
  }

  const mobile = typeof payload.mobile === 'string' ? payload.mobile.trim() : '';
  const digitCount = mobile.replace(/\D/g, '').length;
  if (!mobile) {
    errors.mobile = 'Mobile number is required.';
  } else if (mobile.length > 20 || !MOBILE_REGEX.test(mobile) || digitCount < 7) {
    errors.mobile = 'Please provide a valid mobile number (7 to 20 characters).';
  }

  const dob = normalizeOptionalString(payload.dob);
  if (payload.dob !== undefined && payload.dob !== null && payload.dob !== '') {
    if (typeof payload.dob !== 'string' || !isValidCalendarDate(dob)) {
      errors.dob = 'Date of birth must be a valid YYYY-MM-DD date.';
    }
  }

  let birthTime = normalizeOptionalString(payload.birth_time);
  if (payload.birth_time !== undefined && payload.birth_time !== null && payload.birth_time !== '') {
    if (typeof payload.birth_time !== 'string' || !TIME_REGEX.test(birthTime)) {
      errors.birth_time = 'Birth time must be in HH:MM or HH:MM:SS (24-hour) format.';
    } else if (birthTime.length === 5) {
      birthTime = `${birthTime}:00`;
    }
  }

  const birthPlace = normalizeOptionalString(payload.birth_place);
  if (payload.birth_place !== undefined && payload.birth_place !== null && typeof payload.birth_place !== 'string') {
    errors.birth_place = 'Birth place must be a string.';
  } else if (birthPlace && birthPlace.length > 150) {
    errors.birth_place = 'Birth place must not exceed 150 characters.';
  }

  const consultationType = normalizeOptionalString(payload.consultation_type);
  if (
    payload.consultation_type !== undefined &&
    payload.consultation_type !== null &&
    typeof payload.consultation_type !== 'string'
  ) {
    errors.consultation_type = 'Consultation type must be a string.';
  } else if (consultationType && consultationType.length > 100) {
    errors.consultation_type = 'Consultation type must not exceed 100 characters.';
  }

  const message = normalizeOptionalString(payload.message);
  if (payload.message !== undefined && payload.message !== null && typeof payload.message !== 'string') {
    errors.message = 'Message must be a string.';
  } else if (message && message.length > 5000) {
    errors.message = 'Message must not exceed 5000 characters.';
  }

  return {
    errors,
    sanitized: {
      name,
      email,
      mobile,
      dob,
      birth_time: birthTime,
      birth_place: birthPlace,
      consultation_type: consultationType,
      message,
    },
  };
}

/**
 * POST /api/enquiries
 */
async function createEnquiry(req, res) {
  const { errors, sanitized } = validateEnquiryPayload(req.body);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  try {
    const enquiry = await enquiryModel.createEnquiry(sanitized);
    return res.status(201).json({
      message: 'Enquiry submitted successfully',
      data: enquiry,
    });
  } catch (err) {
    console.error('Error creating enquiry:', err.code || err.message);
    return res.status(500).json({ message: 'Failed to submit enquiry' });
  }
}

/**
 * GET /api/enquiries
 */
async function getEnquiries(req, res) {
  const { status, search, page, limit } = req.query;

  if (status && !enquiryModel.ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({
      message: `Invalid status filter. Allowed values: ${enquiryModel.ALLOWED_STATUSES.join(', ')}`,
    });
  }

  const parsedPage = page !== undefined ? Number(page) : 1;
  const parsedLimit = limit !== undefined ? Number(limit) : 20;

  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    return res.status(400).json({ message: 'Query parameter "page" must be a positive integer.' });
  }

  if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
    return res.status(400).json({ message: 'Query parameter "limit" must be between 1 and 100.' });
  }

  try {
    const result = await enquiryModel.findAllEnquiries({
      status: status || undefined,
      search: typeof search === 'string' && search.trim() ? search.trim() : undefined,
      page: parsedPage,
      limit: parsedLimit,
    });

    return res.status(200).json({
      data: result.enquiries,
      pagination: result.pagination,
    });
  } catch (err) {
    console.error('Error fetching enquiries:', err.code || err.message);
    return res.status(500).json({ message: 'Failed to fetch enquiries' });
  }
}

/**
 * GET /api/enquiries/:id
 */
async function getEnquiryById(req, res) {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({ message: 'Invalid enquiry ID' });
  }

  try {
    const enquiry = await enquiryModel.findEnquiryById(id);
    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    return res.status(200).json({ data: enquiry });
  } catch (err) {
    console.error('Error fetching enquiry:', err.code || err.message);
    return res.status(500).json({ message: 'Failed to fetch enquiry' });
  }
}

/**
 * PATCH /api/enquiries/:id
 */
async function updateEnquiry(req, res) {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({ message: 'Invalid enquiry ID' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const hasStatus = body.status !== undefined;
  const hasAdminNotes = body.admin_notes !== undefined;

  if (!hasStatus && !hasAdminNotes) {
    return res.status(400).json({
      message: 'Provide at least one field to update: "status" or "admin_notes".',
    });
  }

  const updates = {};

  if (hasStatus) {
    if (!enquiryModel.ALLOWED_STATUSES.includes(body.status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed values: ${enquiryModel.ALLOWED_STATUSES.join(', ')}`,
      });
    }
    updates.status = body.status;
  }

  if (hasAdminNotes) {
    if (body.admin_notes !== null && typeof body.admin_notes !== 'string') {
      return res.status(400).json({ message: '"admin_notes" must be a string or null.' });
    }
    if (typeof body.admin_notes === 'string' && body.admin_notes.length > 5000) {
      return res.status(400).json({ message: '"admin_notes" must not exceed 5000 characters.' });
    }
    updates.admin_notes = normalizeOptionalString(body.admin_notes);
  }

  try {
    const updated = await enquiryModel.updateEnquiryById(id, updates);
    if (!updated) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    return res.status(200).json({
      message: 'Enquiry updated successfully',
      data: updated,
    });
  } catch (err) {
    console.error('Error updating enquiry:', err.code || err.message);
    return res.status(500).json({ message: 'Failed to update enquiry' });
  }
}

/**
 * DELETE /api/enquiries/:id
 */
async function deleteEnquiry(req, res) {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({ message: 'Invalid enquiry ID' });
  }

  try {
    const deleted = await enquiryModel.deleteEnquiryById(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    return res.status(200).json({ message: 'Enquiry deleted successfully' });
  } catch (err) {
    console.error('Error deleting enquiry:', err.code || err.message);
    return res.status(500).json({ message: 'Failed to delete enquiry' });
  }
}

module.exports = {
  createEnquiry,
  getEnquiries,
  getEnquiryById,
  updateEnquiry,
  deleteEnquiry,
};
