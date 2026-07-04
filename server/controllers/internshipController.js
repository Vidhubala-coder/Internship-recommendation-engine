const Internship = require('../models/Internship');
const Company = require('../models/Company');
const Student = require('../models/Student');
const Recommendation = require('../models/Recommendation');
const Application = require('../models/Application');
const recommendationService = require('../services/recommendationService');

// @desc    Post a new internship
// @route   POST /api/internships
// @access  Private (Company)
exports.createInternship = async (req, res, next) => {
  try {
    const company = await Company.findOne({ userId: req.user.id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }

    const { title, description, skillsRequired, location, type, duration, stipend, cgpaCutoff } = req.body;

    const internship = await Internship.create({
      companyId: company._id,
      title,
      description,
      skillsRequired: Array.isArray(skillsRequired) ? skillsRequired : skillsRequired.split(',').map(s => s.trim()),
      location,
      type,
      duration,
      stipend,
      cgpaCutoff: parseFloat(cgpaCutoff) || 0.0
    });

    res.status(201).json({
      success: true,
      message: 'Internship listing created successfully',
      internship
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an internship listing
// @route   PUT /api/internships/:id
// @access  Private (Company)
exports.updateInternship = async (req, res, next) => {
  try {
    let internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ success: false, message: 'Internship not found' });
    }

    // Verify company ownership
    const company = await Company.findOne({ userId: req.user.id });
    if (!company || internship.companyId.toString() !== company._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized to update this internship' });
    }

    const fieldsToUpdate = [
      'title', 'description', 'skillsRequired', 'location', 'type', 'duration', 'stipend', 'cgpaCutoff', 'status'
    ];

    fieldsToUpdate.forEach(field => {
      if (req.body[field] !== undefined) {
        if (field === 'skillsRequired') {
          internship.skillsRequired = Array.isArray(req.body.skillsRequired) 
            ? req.body.skillsRequired 
            : req.body.skillsRequired.split(',').map(s => s.trim());
        } else {
          internship[field] = req.body[field];
        }
      }
    });

    await internship.save();

    res.status(200).json({
      success: true,
      message: 'Internship updated successfully',
      internship
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an internship listing
// @route   DELETE /api/internships/:id
// @access  Private (Company)
exports.deleteInternship = async (req, res, next) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ success: false, message: 'Internship not found' });
    }

    // Verify company ownership
    const company = await Company.findOne({ userId: req.user.id });
    if (!company || internship.companyId.toString() !== company._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized to delete this internship' });
    }

    await Internship.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Internship deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all internships (with Search and Filters)
// @route   GET /api/internships
// @access  Public
exports.getInternships = async (req, res, next) => {
  try {
    const { keyword, location, type, skill, stipend } = req.query;

    const query = { status: 'open' };

    // Text search
    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } }
      ];
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    if (type) {
      query.type = type;
    }

    if (skill) {
      query.skillsRequired = { $in: [new RegExp(skill, 'i')] };
    }

    if (stipend === 'paid') {
      query.stipend = { $ne: 'Unpaid' };
    } else if (stipend === 'unpaid') {
      query.stipend = 'Unpaid';
    }

    const internships = await Internship.find(query).populate('companyId', 'companyName website location industry');

    res.status(200).json({
      success: true,
      count: internships.length,
      internships
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single internship details
// @route   GET /api/internships/:id
// @access  Public
exports.getInternship = async (req, res, next) => {
  try {
    const internship = await Internship.findById(req.params.id)
      .populate('companyId', 'companyName website location industry description');

    if (!internship) {
      return res.status(404).json({ success: false, message: 'Internship not found' });
    }

    res.status(200).json({
      success: true,
      internship
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all internships posted by specific company
// @route   GET /api/internships/my/postings
// @access  Private (Company)
exports.getCompanyPostings = async (req, res, next) => {
  try {
    const company = await Company.findOne({ userId: req.user.id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }

    const internships = await Internship.find({ companyId: company._id });

    res.status(200).json({
      success: true,
      count: internships.length,
      internships
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Save/Bookmark an internship
// @route   POST /api/internships/:id/save
// @access  Private (Student)
exports.saveInternship = async (req, res, next) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ success: false, message: 'Internship not found' });
    }

    if (student.savedInternships.includes(internship._id)) {
      return res.status(400).json({ success: false, message: 'Internship already bookmarked' });
    }

    student.savedInternships.push(internship._id);
    await student.save();

    res.status(200).json({
      success: true,
      message: 'Internship bookmarked successfully',
      savedInternships: student.savedInternships
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Unsave/Unbookmark an internship
// @route   POST /api/internships/:id/unsave
// @access  Private (Student)
exports.unsaveInternship = async (req, res, next) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    student.savedInternships = student.savedInternships.filter(
      id => id.toString() !== req.params.id
    );
    await student.save();

    res.status(200).json({
      success: true,
      message: 'Internship removed from bookmarks',
      savedInternships: student.savedInternships
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get AI Recommended Internships
// @route   GET /api/internships/recommendations
// @access  Private (Student)
exports.getAIRecommendations = async (req, res, next) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    // Get all open internships
    const openInternships = await Internship.find({ status: 'open' });
    
    // Find applications already sent by student to avoid showing them
    const applications = await Application.find({ studentId: student._id });
    const appliedIds = new Set(applications.map(app => app.internshipId.toString()));
    
    // Filter out already applied internships
    const targetInternships = openInternships.filter(item => !appliedIds.has(item._id.toString()));

    if (targetInternships.length === 0) {
      return res.status(200).json({ success: true, recommendations: [] });
    }

    // Call recommendation service
    const rawRecommendations = await recommendationService.getRecommendations(student, targetInternships);

    // Save/cache recommendations to MongoDB
    await Recommendation.deleteMany({ studentId: student._id });
    
    const recommendationsToInsert = rawRecommendations.map(rec => ({
      studentId: student._id,
      internshipId: rec.internshipId,
      score: rec.score,
      reason: rec.reason,
      missingSkills: rec.missingSkills
    }));

    if (recommendationsToInsert.length > 0) {
      await Recommendation.insertMany(recommendationsToInsert);
    }

    // Populated recommendations return
    const populatedRecs = await Recommendation.find({ studentId: student._id })
      .populate({
        path: 'internshipId',
        populate: { path: 'companyId', select: 'companyName website location industry' }
      })
      .sort({ score: -1 });

    // Format output
    const result = populatedRecs.map(rec => ({
      _id: rec.internshipId._id,
      title: rec.internshipId.title,
      description: rec.internshipId.description,
      skillsRequired: rec.internshipId.skillsRequired,
      location: rec.internshipId.location,
      type: rec.internshipId.type,
      duration: rec.internshipId.duration,
      stipend: rec.internshipId.stipend,
      company: rec.internshipId.companyId,
      matchDetails: {
        score: rec.score,
        reason: rec.reason,
        missingSkills: rec.missingSkills
      }
    }));

    res.status(200).json({
      success: true,
      count: result.length,
      recommendations: result
    });
  } catch (error) {
    next(error);
  }
};
