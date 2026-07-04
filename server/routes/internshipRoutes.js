const express = require('express');
const router = express.Router();
const {
  createInternship,
  updateInternship,
  deleteInternship,
  getInternships,
  getInternship,
  getCompanyPostings,
  saveInternship,
  unsaveInternship,
  getAIRecommendations
} = require('../controllers/internshipController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getInternships);
router.get('/:id', getInternship);

// Protected routes
router.post('/', protect, authorize('company'), createInternship);
router.put('/:id', protect, authorize('company'), updateInternship);
router.delete('/:id', protect, authorize('company'), deleteInternship);

// Specialized endpoints
router.get('/my/postings', protect, authorize('company'), getCompanyPostings);
router.get('/my/recommendations', protect, authorize('student'), getAIRecommendations);
router.post('/:id/save', protect, authorize('student'), saveInternship);
router.post('/:id/unsave', protect, authorize('student'), unsaveInternship);

module.exports = router;
