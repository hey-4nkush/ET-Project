const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getProfile, updateProfile, getDashboard, createJob, getMyJobs,
  updateJob, deleteJob, getJobApplications, updateApplicationStatus,
  getShortlistedCandidates,
} = require('../controllers/companyController');

router.use(protect, authorize('company'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/dashboard', getDashboard);
router.post('/jobs', createJob);
router.get('/jobs', getMyJobs);
router.put('/jobs/:id', updateJob);
router.delete('/jobs/:id', deleteJob);
router.get('/jobs/:jobId/applications', getJobApplications);
router.patch('/applications/:id/status', updateApplicationStatus);
router.get('/shortlisted', getShortlistedCandidates);

module.exports = router;
