const express = require('express');
const {
  createEnquiry,
  getEnquiries,
  getEnquiryById,
  updateEnquiry,
  deleteEnquiry,
} = require('../controllers/enquiryController');
const { authenticateAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Public endpoint for website visitors
router.post('/', createEnquiry);

// Protected admin endpoints
router.get('/', authenticateAdmin, getEnquiries);
router.get('/:id', authenticateAdmin, getEnquiryById);
router.patch('/:id', authenticateAdmin, updateEnquiry);
router.delete('/:id', authenticateAdmin, deleteEnquiry);

module.exports = router;
