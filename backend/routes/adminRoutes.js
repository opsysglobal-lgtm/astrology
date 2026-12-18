const express = require('express');
const { loginAdmin, getCurrentAdmin } = require('../controllers/adminController');
const { authenticateAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/login', loginAdmin);
router.get('/me', authenticateAdmin, getCurrentAdmin);

module.exports = router;
