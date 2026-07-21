const express = require('express');
const router = express.Router();
const { verifyGithub, getSkillGap } = require('../controllers/profileController');
const { protect, authorize } = require('../middleware/auth');

router.post('/github-verify', protect, authorize('candidate'), verifyGithub);
router.get('/skill-gap/:jobId', protect, authorize('candidate'), getSkillGap);

module.exports = router;
