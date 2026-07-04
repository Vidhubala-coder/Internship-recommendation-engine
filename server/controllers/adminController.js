const User = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');
const Internship = require('../models/Internship');
const Application = require('../models/Application');

// @desc    Get system-wide analytics stats
// @route   GET /api/admin/analytics
// @access  Private (Admin)
exports.getAdminAnalytics = async (req, res, next) => {
  try {
    // 1. Core counters
    const studentCount = await Student.countDocuments();
    const companyCount = await Company.countDocuments();
    const internshipCount = await Internship.countDocuments();
    const applicationCount = await Application.countDocuments();

    // 2. Aggregate demanded skills from internship postings
    const internships = await Internship.find({ status: 'open' });
    const skillCounts = {};
    
    internships.forEach(item => {
      (item.skillsRequired || []).forEach(skill => {
        const normalized = skill.trim().toLowerCase();
        // Capitalize for display
        const displaySkill = normalized.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        skillCounts[displaySkill] = (skillCounts[displaySkill] || 0) + 1;
      });
    });

    // Sort skills by count descending and take top 7
    const sortedSkills = Object.entries(skillCounts)
      .map(([name, value]) => ({ name, count: value }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);

    // 3. Internship type breakdown (remote vs hybrid vs onsite)
    const typeBreakdown = { remote: 0, hybrid: 0, 'on-site': 0 };
    internships.forEach(item => {
      const type = item.type || 'remote';
      if (typeBreakdown[type] !== undefined) {
        typeBreakdown[type]++;
      }
    });

    // 4. Student CGPA distribution
    const students = await Student.find({}, 'cgpa');
    const cgpaDistribution = {
      excellent: 0, // >= 9.0
      good: 0,      // 7.5 - 8.9
      average: 0,   // 6.0 - 7.4
      belowAverage: 0 // < 6.0
    };

    students.forEach(s => {
      const val = s.cgpa || 0.0;
      if (val >= 9.0) cgpaDistribution.excellent++;
      else if (val >= 7.5) cgpaDistribution.good++;
      else if (val >= 6.0) cgpaDistribution.average++;
      else if (val > 0.0) cgpaDistribution.belowAverage++;
    });

    // 5. Application status distribution
    const applications = await Application.find({}, 'status');
    const applicationStatus = {
      applied: 0,
      reviewing: 0,
      accepted: 0,
      rejected: 0
    };
    applications.forEach(app => {
      if (applicationStatus[app.status] !== undefined) {
        applicationStatus[app.status]++;
      }
    });

    res.status(200).json({
      success: true,
      analytics: {
        summary: {
          students: studentCount,
          companies: companyCount,
          internships: internshipCount,
          applications: applicationCount
        },
        demandedSkills: sortedSkills,
        internshipTypes: typeBreakdown,
        studentCGPA: cgpaDistribution,
        applicationStatus
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users list
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getAllUsers = async (req, res, next) => {
  try {
    const students = await Student.find().populate('userId', 'email isVerified createdAt');
    const companies = await Company.find().populate('userId', 'email isVerified createdAt');
    res.status(200).json({ success: true, students, companies });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle company approval status
// @route   PUT /api/admin/companies/:id/approve
// @access  Private (Admin)
exports.toggleCompanyApproval = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }
    company.isApproved = !company.isApproved;
    await company.save();

    res.status(200).json({
      success: true,
      message: `Company approval status set to ${company.isApproved}`,
      company
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user account and all child records
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'student') {
      const student = await Student.findOne({ userId: user._id });
      if (student) {
        // Delete student applications
        await Application.deleteMany({ studentId: student._id });
        // Delete student profile
        await Student.deleteOne({ _id: student._id });
      }
    } else if (user.role === 'company') {
      const company = await Company.findOne({ userId: user._id });
      if (company) {
        // Find and delete company internships and their applications
        const internships = await Internship.find({ companyId: company._id });
        const internshipIds = internships.map(item => item._id);
        await Application.deleteMany({ internshipId: { $in: internshipIds } });
        await Internship.deleteMany({ companyId: company._id });
        // Delete reviews for this company
        const Review = require('../models/Review');
        await Review.deleteMany({ companyId: company._id });
        // Delete company profile
        await Company.deleteOne({ _id: company._id });
      }
    }

    await User.deleteOne({ _id: user._id });

    res.status(200).json({ success: true, message: 'User and all associated data deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all internships
// @route   GET /api/admin/internships
// @access  Private (Admin)
exports.getAllInternships = async (req, res, next) => {
  try {
    const internships = await Internship.find().populate('companyId', 'companyName');
    res.status(200).json({ success: true, internships });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete internship
// @route   DELETE /api/admin/internships/:id
// @access  Private (Admin)
exports.deleteInternship = async (req, res, next) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ success: false, message: 'Internship not found' });
    }

    // Delete applications for this internship
    await Application.deleteMany({ internshipId: internship._id });
    await Internship.deleteOne({ _id: internship._id });

    res.status(200).json({ success: true, message: 'Internship and associated applications deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews
// @route   GET /api/admin/reviews
// @access  Private (Admin)
exports.getAllReviews = async (req, res, next) => {
  try {
    const Review = require('../models/Review');
    const reviews = await Review.find()
      .populate('studentId', 'fullName')
      .populate('companyId', 'companyName');
    res.status(200).json({ success: true, reviews });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete review
// @route   DELETE /api/admin/reviews/:id
// @access  Private (Admin)
exports.deleteReview = async (req, res, next) => {
  try {
    const Review = require('../models/Review');
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    await Review.deleteOne({ _id: review._id });
    res.status(200).json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    next(error);
  }
};
