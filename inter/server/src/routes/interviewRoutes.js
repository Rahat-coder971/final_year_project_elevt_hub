const express = require('express');
const router = express.Router();
const { saveInterview, getHistory, getStudentData } = require('../controllers/interviewController');

router.post('/save', saveInterview);
router.get('/history/:sessionId', getHistory);
router.get('/student/:sessionId', getStudentData);

module.exports = router;
