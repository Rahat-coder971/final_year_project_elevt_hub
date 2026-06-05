const express = require('express');
const router = express.Router();
const { saveInterview, getHistory } = require('../controllers/interviewController');
const { protect } = require('../middleware/authMiddleware');

router.post('/save', protect, saveInterview);
router.get('/history', protect, getHistory);

module.exports = router;
