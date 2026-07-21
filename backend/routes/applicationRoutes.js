const express = require('express');
const router = express.Router();
const {
  applyToJob,
  getMyApplications,
  getApplicationsForJob,
  updateApplicationStatus,
  getWhatIf
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('candidate'), applyToJob);
router.get('/my', protect, authorize('candidate'), getMyApplications);
router.get('/job/:jobId', protect, authorize('recruiter'), getApplicationsForJob);
router.put('/:id/status', protect, authorize('recruiter'), updateApplicationStatus);

// Module 9: What-If skill simulator for a candidate's own application
router.get('/:id/what-if', protect, authorize('candidate'), getWhatIf);

module.exports = router;
