const express = require('express');
const router = express.Router();
const {
  applyForInternship,
  getStudentApplications,
  getInternshipApplicants,
  updateApplicationStatus,
  getCompanyDashboardStats
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Student endpoints
router.post('/:internshipId', protect, authorize('student'), applyForInternship);
router.get('/my/applications', protect, authorize('student'), getStudentApplications);

// Company endpoints
router.get('/internship/:internshipId', protect, authorize('company'), getInternshipApplicants);
router.put('/:id/status', protect, authorize('company'), updateApplicationStatus);
router.get('/dashboard/company', protect, authorize('company'), getCompanyDashboardStats);

module.exports = router;
