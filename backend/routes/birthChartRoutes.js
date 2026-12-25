const express = require('express');
const {
  searchBirthplace,
  generateBirthChart,
  getReportByToken,
  getAdminReportByEnquiry,
} = require('../controllers/birthChartController');
const { authenticateAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/location/search', searchBirthplace);
router.post('/generate', generateBirthChart);
router.get('/report/:reportToken', getReportByToken);
router.get('/admin/enquiry/:enquiryId', authenticateAdmin, getAdminReportByEnquiry);

module.exports = router;
