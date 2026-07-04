const Student = require('../models/Student');
const Company = require('../models/Company');

// Helper to calculate student profile completion percentage
const calculateCompletion = (student) => {
  let score = 0;
  
  if (student.fullName && student.fullName.trim() !== '') score += 10;
  if (student.cgpa && student.cgpa > 0) score += 10;
  if (student.skills && student.skills.length > 0) score += 20;
  if (student.interests && student.interests.length > 0) score += 15;
  if (student.education && student.education.length > 0) score += 20;
  if (student.experience && student.experience.length > 0) score += 15;
  if (student.location && student.location.trim() !== '') score += 10;

  return score;
};

// @desc    Update student profile
// @route   PUT /api/users/student/profile
// @access  Private (Student)
exports.updateStudentProfile = async (req, res, next) => {
  try {
    let student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const fieldsToUpdate = [
      'fullName', 'cgpa', 'skills', 'interests', 
      'experience', 'education', 'location', 'preferredDomain'
    ];

    fieldsToUpdate.forEach(field => {
      if (req.body[field] !== undefined) {
        student[field] = req.body[field];
      }
    });

    // Re-calculate completion
    student.profileCompletion = calculateCompletion(student);

    await student.save();

    res.status(200).json({
      success: true,
      message: 'Student profile updated successfully',
      profile: student
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update company profile
// @route   PUT /api/users/company/profile
// @access  Private (Company)
exports.updateCompanyProfile = async (req, res, next) => {
  try {
    let company = await Company.findOne({ userId: req.user.id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }

    const fieldsToUpdate = [
      'companyName', 'website', 'location', 'industry', 'description'
    ];

    fieldsToUpdate.forEach(field => {
      if (req.body[field] !== undefined) {
        company[field] = req.body[field];
      }
    });

    await company.save();

    res.status(200).json({
      success: true,
      message: 'Company profile updated successfully',
      profile: company
    });
  } catch (error) {
    next(error);
  }
};
