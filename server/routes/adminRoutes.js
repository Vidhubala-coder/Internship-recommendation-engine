const express = require('express');
const router = express.Router();
const { 
  getAdminAnalytics,
  getAllUsers,
  toggleCompanyApproval,
  deleteUser,
  getAllInternships,
  deleteInternship,
  getAllReviews,
  deleteReview
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('admin'));

router.get('/analytics', getAdminAnalytics);
router.get('/users', getAllUsers);
router.put('/companies/:id/approve', toggleCompanyApproval);
router.delete('/users/:id', deleteUser);
router.get('/internships', getAllInternships);
router.delete('/internships/:id', deleteInternship);
router.get('/reviews', getAllReviews);
router.delete('/reviews/:id', deleteReview);

module.exports = router;
