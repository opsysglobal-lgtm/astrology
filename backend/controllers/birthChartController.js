const { searchLocations, formatBirthDatetime } = require('../services/locationService');
const { fetchBirthChartData } = require('../services/prokeralaService');
const enquiryModel = require('../models/enquiryModel');
const birthChartModel = require('../models/birthChartModel');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[+\d][\d\s()-]{6,19}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;

function isValidCalendarDate(dateStr) {
  if (!DATE_REGEX.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/**
 * GET /api/birth-chart/location/search?q=Jaipur
 */
async function searchBirthplace(req, res) {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (q.length < 2) {
    return res.status(400).json({ message: 'Please enter at least 2 characters to search.' });
  }
  if (q.length > 100) {
    return res.status(400).json({ message: 'Search query is too long.' });
  }

  try {
    const locations = await searchLocations(q);
    return res.status(200).json({ data: locations });
  } catch (err) {
    console.error('Location search error:', err.message);
    return res.status(502).json({ message: 'Unable to search birthplaces right now.' });
  }
}

/**
 * POST /api/birth-chart/generate
 * Saves enquiry first, then generates and stores Kundli from Prokerala.
 */
async function generateBirthChart(req, res) {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const errors = {};

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name || name.length > 100) {
    errors.name = 'Full name is required (max 100 characters).';
  }

  const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (rawEmail && (rawEmail.length > 150 || !EMAIL_REGEX.test(rawEmail))) {
    errors.email = 'Please provide a valid email address.';
  }
  const email = rawEmail || 'lead@jyotirveda.in';

  const mobile = typeof body.mobile === 'string' ? body.mobile.trim() : '';
  const digits = mobile.replace(/\D/g, '');
  if (!mobile || mobile.length > 20 || !MOBILE_REGEX.test(mobile) || digits.length < 7) {
    errors.mobile = 'Please provide a valid mobile number.';
  }

  const dob = typeof body.dob === 'string' ? body.dob.trim() : '';
  if (!dob || !isValidCalendarDate(dob)) {
    errors.dob = 'A valid Date of Birth (YYYY-MM-DD) is required to generate your Kundli.';
  }

  const unknownBirthTime = Boolean(body.unknown_birth_time);
  let birthTime = typeof body.birth_time === 'string' ? body.birth_time.trim() : '';
  if (unknownBirthTime) {
    birthTime = '12:00:00';
  } else if (!birthTime || !TIME_REGEX.test(birthTime)) {
    errors.birth_time = 'A valid Time of Birth (HH:MM) is required, or check "Unknown Birth Time".';
  } else if (birthTime.length === 5) {
    birthTime = `${birthTime}:00`;
  }

  const birthPlace = typeof body.birth_place === 'string' ? body.birth_place.trim() : '';
  if (!birthPlace) {
    errors.birth_place = 'Please search and select your Place of Birth from the suggestions.';
  }

  const latitude = Number(body.latitude);
  const longitude = Number(body.longitude);
  const timezone = typeof body.timezone === 'string' ? body.timezone.trim() : '';

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180 ||
    !timezone
  ) {
    errors.birth_place =
      'Please select a valid Place of Birth from the autocomplete dropdown so coordinates and timezone are set.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  const city = typeof body.city === 'string' ? body.city.trim().slice(0, 100) || null : null;
  const state = typeof body.state === 'string' ? body.state.trim().slice(0, 100) || null : null;
  const country = typeof body.country === 'string' ? body.country.trim().slice(0, 100) || null : null;
  const consultationType =
    typeof body.consultation_type === 'string' && body.consultation_type.trim()
      ? body.consultation_type.trim().slice(0, 100)
      : 'Kundli Analysis';
  const message =
    typeof body.message === 'string' && body.message.trim()
      ? body.message.trim().slice(0, 5000)
      : null;

  let enquiryId =
    Number.isInteger(Number(body.existingEnquiryId)) && Number(body.existingEnquiryId) > 0
      ? Number(body.existingEnquiryId)
      : null;

  try {
    // 1. Reuse existing enquiry on retry, or save a new enquiry first
    if (enquiryId) {
      const existingEnquiry = await enquiryModel.findEnquiryById(enquiryId);
      if (!existingEnquiry) {
        enquiryId = null;
      }
    }

    if (!enquiryId) {
      const createdEnquiry = await enquiryModel.createEnquiry({
        name,
        email,
        mobile,
        dob,
        birth_time: birthTime,
        birth_place: birthPlace.slice(0, 150),
        consultation_type: consultationType,
        message,
      });
      enquiryId = createdEnquiry.id;
    }

    // 2. Avoid duplicate Prokerala API calls if report already exists for this enquiry
    const existingReport = await birthChartModel.findByEnquiryId(enquiryId);
    if (existingReport) {
      return res.status(200).json({
        message: 'Birth chart retrieved successfully',
        enquiryId,
        reportToken: existingReport.report_token,
        report: existingReport,
      });
    }

    // 3. Format birthplace datetime with historical UTC offset
    const { datetime, utcOffset } = formatBirthDatetime(dob, birthTime, timezone);
    const coordinates = `${latitude.toFixed(6)},${longitude.toFixed(6)}`;

    // 4. Call Prokerala API
    const apiResponse = await fetchBirthChartData({
      datetime,
      coordinates,
      ayanamsa: 1,
    });

    // 5. Save generated report in MySQL
    const report = await birthChartModel.createReport({
      enquiryId,
      birthDate: dob,
      birthTime,
      birthPlace: birthPlace.slice(0, 200),
      city,
      state,
      country,
      latitude,
      longitude,
      timezone,
      utcOffset,
      apiResponse,
    });

    return res.status(201).json({
      message: 'Birth chart generated successfully',
      enquiryId,
      reportToken: report.report_token,
      report,
    });
  } catch (err) {
    console.error('Birth chart generation error:', err.code || err.message);
    return res.status(err.status || 502).json({
      message: err.message || 'Unable to generate your birth chart right now.',
      code: err.code || 'BIRTH_CHART_FAILED',
      enquiryId,
    });
  }
}

/**
 * GET /api/birth-chart/report/:reportToken
 * Public access only via unguessable random report_token.
 */
async function getReportByToken(req, res) {
  const token = typeof req.params.reportToken === 'string' ? req.params.reportToken.trim() : '';
  if (!/^[a-f0-9]{32,64}$/i.test(token)) {
    return res.status(400).json({ message: 'Invalid report token' });
  }

  try {
    const report = await birthChartModel.findByToken(token);
    if (!report) {
      return res.status(404).json({ message: 'Birth chart report not found' });
    }
    return res.status(200).json({ data: report });
  } catch (err) {
    console.error('Error fetching birth chart report:', err.code || err.message);
    return res.status(500).json({ message: 'Failed to load birth chart report' });
  }
}

/**
 * GET /api/birth-chart/admin/enquiry/:enquiryId (Admin JWT protected)
 */
async function getAdminReportByEnquiry(req, res) {
  const enquiryId = Number(req.params.enquiryId);
  if (!Number.isInteger(enquiryId) || enquiryId <= 0) {
    return res.status(400).json({ message: 'Invalid enquiry ID' });
  }

  try {
    const report = await birthChartModel.findByEnquiryId(enquiryId);
    if (!report) {
      return res.status(404).json({ message: 'No birth chart report found for this enquiry' });
    }
    return res.status(200).json({ data: report });
  } catch (err) {
    console.error('Admin birth chart fetch error:', err.code || err.message);
    return res.status(500).json({ message: 'Failed to load birth chart report' });
  }
}

module.exports = {
  searchBirthplace,
  generateBirthChart,
  getReportByToken,
  getAdminReportByEnquiry,
};
