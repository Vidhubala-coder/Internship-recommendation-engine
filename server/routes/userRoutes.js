const express = require('express');
const router = express.Router();
const { updateStudentProfile, updateCompanyProfile } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.put('/student/profile', protect, authorize('student'), updateStudentProfile);
router.put('/company/profile', protect, authorize('company'), updateCompanyProfile);

module.exports = router;
