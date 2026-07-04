const express = require('express');
const router = express.Router();
const { uploadResume, getMyResumeAnalysis } = require('../controllers/resumeController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/upload', protect, authorize('student'), upload.single('resume'), uploadResume);
router.get('/my/analysis', protect, authorize('student'), getMyResumeAnalysis);

module.exports = router;
