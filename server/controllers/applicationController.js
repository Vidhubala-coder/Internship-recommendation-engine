const Application = require('../models/Application');
const Internship = require('../models/Internship');
const Student = require('../models/Student');
const Company = require('../models/Company');
const Notification = require('../models/Notification');
const recommendationService = require('../services/recommendationService');

// @desc    Apply for an internship
// @route   POST /api/applications/:internshipId
// @access  Private (Student)
exports.applyForInternship = async (req, res, next) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const internship = await Internship.findById(req.params.internshipId);
    if (!internship) {
      return res.status(404).json({ success: false, message: 'Internship listing not found' });
    }

    // Check if already applied
    const alreadyApplied = await Application.findOne({
      internshipId: internship._id,
      studentId: student._id
    });

    if (alreadyApplied) {
      return res.status(400).json({ success: false, message: 'You have already applied for this internship' });
    }

    // Calculate match percentage dynamically
    const recResults = await recommendationService.getRecommendations(student, [internship]);
    const matchPercentage = recResults.length > 0 ? recResults[0].score : 50;

    // Create Application
    const application = await Application.create({
      internshipId: internship._id,
      studentId: student._id,
      matchPercentage,
      resumeUrl: student.resumeUrl || ''
    });

    // Notify company
    const company = await Company.findById(internship.companyId);
    if (company) {
      await Notification.create({
        recipientId: company.userId,
        title: 'New Application Received',
        message: `${student.fullName} has applied for ${internship.title} with a match score of ${matchPercentage}%`,
        type: 'application'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student's applications
// @route   GET /api/applications/my/applications
// @access  Private (Student)
exports.getStudentApplications = async (req, res, next) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const applications = await Application.find({ studentId: student._id })
      .populate({
        path: 'internshipId',
        populate: { path: 'companyId', select: 'companyName location website' }
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get applicants for a company's internship
// @route   GET /api/applications/internship/:internshipId
// @access  Private (Company)
exports.getInternshipApplicants = async (req, res, next) => {
  try {
    const internship = await Internship.findById(req.params.internshipId);
    if (!internship) {
      return res.status(404).json({ success: false, message: 'Internship not found' });
    }

    // Verify company ownership
    const company = await Company.findOne({ userId: req.user.id });
    if (!company || internship.companyId.toString() !== company._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized to view these applicants' });
    }

    const applicants = await Application.find({ internshipId: internship._id })
      .populate('studentId')
      .sort({ matchPercentage: -1 });

    res.status(200).json({
      success: true,
      count: applicants.length,
      applicants
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status
// @route   PUT /api/applications/:id/status
// @access  Private (Company)
exports.updateApplicationStatus = async (req, res, next) => {
  const { status } = req.body;

  try {
    if (!['reviewing', 'shortlisted', 'interview scheduled', 'accepted', 'rejected', 'selected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const application = await Application.findById(req.params.id)
      .populate('internshipId')
      .populate('studentId');
      
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Verify company ownership
    const company = await Company.findOne({ userId: req.user.id });
    if (!company || application.internshipId.companyId.toString() !== company._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized to modify this application' });
    }

    application.status = status;
    await application.save();

    // Notify student
    await Notification.create({
      recipientId: application.studentId.userId,
      title: `Application Update: ${application.internshipId.title}`,
      message: `Your application status for '${application.internshipId.title}' has been updated to '${status}' by ${company.companyName}.`,
      type: 'application'
    });

    res.status(200).json({
      success: true,
      message: `Application status updated to ${status}`,
      application
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard metrics (Charts and stats) for company
// @route   GET /api/applications/dashboard/company
// @access  Private (Company)
exports.getCompanyDashboardStats = async (req, res, next) => {
  try {
    const company = await Company.findOne({ userId: req.user.id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    const internships = await Internship.find({ companyId: company._id });
    const internshipIds = internships.map(i => i._id);

    const applications = await Application.find({ internshipId: { $in: internshipIds } });

    // Calculate statuses counts
    const statusCounts = {
      applied: 0,
      reviewing: 0,
      shortlisted: 0,
      'interview scheduled': 0,
      accepted: 0,
      rejected: 0,
      selected: 0
    };

    applications.forEach(app => {
      statusCounts[app.status] = (statusCounts[app.status] || 0) + 1;
    });

    // Calculate match scores breakdown
    const matchRanges = {
      high: 0, // 80-100
      medium: 0, // 50-79
      low: 0 // 0-49
    };

    applications.forEach(app => {
      if (app.matchPercentage >= 80) matchRanges.high++;
      else if (app.matchPercentage >= 50) matchRanges.medium++;
      else matchRanges.low++;
    });

    res.status(200).json({
      success: true,
      stats: {
        totalPostings: internships.length,
        totalApplications: applications.length,
        statusCounts,
        matchRanges
      }
    });
  } catch (error) {
    next(error);
  }
};
