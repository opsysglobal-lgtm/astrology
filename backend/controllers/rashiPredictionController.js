const predictionModel = require('../models/rashiPredictionModel');

const TEXT_FIELDS = [
  'education_en',
  'education_hi',
  'health_en',
  'health_hi',
  'business_en',
  'business_hi',
  'job_en',
  'job_hi',
];

function normalizeText(value) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * GET /api/predictions?year=2027 (Public)
 */
async function getPredictions(req, res) {
  const year = req.query.year ? Number(req.query.year) : 2027;
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    return res.status(400).json({ message: 'Invalid year parameter' });
  }

  try {
    const rows = await predictionModel.findAllByYear(year);
    return res.status(200).json({ year, data: rows });
  } catch (err) {
    console.error('Error fetching predictions:', err.code || err.message);
    return res.status(500).json({ message: 'Failed to fetch predictions' });
  }
}

/**
 * PUT /api/predictions/:rashiKey (Admin JWT required)
 */
async function savePrediction(req, res) {
  const rashiKey = String(req.params.rashiKey || '').trim().toLowerCase();
  if (!predictionModel.VALID_RASHIS.includes(rashiKey)) {
    return res.status(400).json({
      message: `Invalid Rashi key. Allowed: ${predictionModel.VALID_RASHIS.join(', ')}`,
    });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const year = body.year !== undefined ? Number(body.year) : 2027;
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    return res.status(400).json({ message: 'Invalid year' });
  }

  const sanitized = {};
  for (const field of TEXT_FIELDS) {
    if (body[field] !== undefined && body[field] !== null && typeof body[field] !== 'string') {
      return res.status(400).json({ message: `"${field}" must be a string or null.` });
    }
    const normalized = normalizeText(body[field]);
    if (normalized && normalized.length > 5000) {
      return res.status(400).json({ message: `"${field}" must not exceed 5000 characters.` });
    }
    sanitized[field] = normalized;
  }

  try {
    const saved = await predictionModel.upsertPrediction(year, rashiKey, sanitized);
    return res.status(200).json({
      message: 'Prediction saved successfully',
      data: saved,
    });
  } catch (err) {
    console.error('Error saving prediction:', err.code || err.message);
    return res.status(500).json({ message: 'Failed to save prediction' });
  }
}

module.exports = {
  getPredictions,
  savePrediction,
};
