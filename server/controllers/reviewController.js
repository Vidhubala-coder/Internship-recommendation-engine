const Review = require('../models/Review');
const Company = require('../models/Company');
const Student = require('../models/Student');

// @desc    Post a review on a company
// @route   POST /api/reviews/:companyId
// @access  Private (Student)
exports.createReview = async (req, res, next) => {
  const { rating, workCultureRating, comment, experienceShare } = req.body;

  try {
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const company = await Company.findById(req.params.companyId);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    // Check if student already reviewed this company
    const alreadyReviewed = await Review.findOne({
      studentId: student._id,
      companyId: company._id
    });

    if (alreadyReviewed) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this company' });
    }

    const review = await Review.create({
      studentId: student._id,
      companyId: company._id,
      rating: Number(rating),
      workCultureRating: Number(workCultureRating),
      comment,
      experienceShare: experienceShare || ''
    });

    res.status(201).json({
      success: true,
      message: 'Review posted successfully',
      review
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a company
// @route   GET /api/reviews/company/:companyId
// @access  Public
exports.getCompanyReviews = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.companyId);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    const reviews = await Review.find({ companyId: company._id })
      .populate('studentId', 'fullName')
      .sort({ createdAt: -1 });

    // Calculate averages
    let avgRating = 0;
    let avgCulture = 0;

    if (reviews.length > 0) {
      const sumRating = reviews.reduce((acc, r) => acc + r.rating, 0);
      const sumCulture = reviews.reduce((acc, r) => acc + r.workCultureRating, 0);
      avgRating = Math.round((sumRating / reviews.length) * 10) / 10;
      avgCulture = Math.round((sumCulture / reviews.length) * 10) / 10;
    }

    res.status(200).json({
      success: true,
      count: reviews.length,
      avgRating,
      avgCulture,
      reviews
    });
  } catch (error) {
    next(error);
  }
};
