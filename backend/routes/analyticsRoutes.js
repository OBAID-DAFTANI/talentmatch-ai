const express = require('express');
const router = express.Router();
const { getOverview, getBiasAudit } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

router.get('/overview', protect, authorize('recruiter'), getOverview);
router.get('/bias-audit', protect, authorize('recruiter'), getBiasAudit);

module.exports = router;
