const express = require('express');
const router = express.Router();
const { upload, uploadResume, getAtsScore, getAiFeedback } = require('../controllers/resumeController');
const { protect, authorize } = require('../middleware/auth');

router.post('/upload', protect, authorize('candidate'), upload.single('resume'), uploadResume);

// Module 7: rule-based ATS score for the candidate's stored resume
router.get('/ats-score', protect, authorize('candidate'), getAtsScore);

// Module 8: LLM-assisted qualitative feedback (optional feature; 503 if unconfigured)
router.get('/ai-feedback', protect, authorize('candidate'), getAiFeedback);

module.exports = router;
