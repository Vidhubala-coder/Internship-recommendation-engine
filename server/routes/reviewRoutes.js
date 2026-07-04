const express = require('express');
const router = express.Router();
const { createReview, getCompanyReviews } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/:companyId', protect, authorize('student'), createReview);
router.get('/company/:companyId', getCompanyReviews);

module.exports = router;
