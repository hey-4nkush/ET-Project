const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getProfile, updateProfile, uploadResume, getDashboard,
  getAvailableJobs, applyToJob, getMyApplications, getPlacementHistory,
} = require('../controllers/studentController');

router.use(protect, authorize('student'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/resume', uploadResume);
router.get('/dashboard', getDashboard);
router.get('/jobs', getAvailableJobs);
router.post('/jobs/:jobId/apply', applyToJob);
router.get('/applications', getMyApplications);
router.get('/history', getPlacementHistory);

module.exports = router;
