const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboardStats, getAllStudents, updateStudent, toggleBlacklist,
  getAllCompanies, approveCompany, getAllJobs, approveJob,
  getAllApplications, getReports,
} = require('../controllers/adminController');

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/students', getAllStudents);
router.put('/students/:id', updateStudent);
router.patch('/students/:id/blacklist', toggleBlacklist);
router.get('/companies', getAllCompanies);
router.patch('/companies/:id/approve', approveCompany);
router.get('/jobs', getAllJobs);
router.patch('/jobs/:id/approve', approveJob);
router.get('/applications', getAllApplications);
router.get('/reports', getReports);

module.exports = router;
