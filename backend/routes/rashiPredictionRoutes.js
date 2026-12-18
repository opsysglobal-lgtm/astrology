const express = require('express');
const { getPredictions, savePrediction } = require('../controllers/rashiPredictionController');
const { authenticateAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Public: fetch all 2027 Rashi predictions
router.get('/', getPredictions);

// Admin only: create or update a Rashi's 2027 prediction
router.put('/:rashiKey', authenticateAdmin, savePrediction);

module.exports = router;
