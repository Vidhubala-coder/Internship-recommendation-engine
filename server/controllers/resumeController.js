const Resume = require('../models/Resume');
const Student = require('../models/Student');
const resumeService = require('../services/resumeService');
const fs = require('fs');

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

// @desc    Upload and parse PDF resume
// @route   POST /api/resumes/upload
// @access  Private (Student)
exports.uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF file' });
    }

    const student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      // Clean up the uploaded file since student profile is missing
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    // Read file buffer
    const fileBuffer = fs.readFileSync(req.file.path);
    
    // Parse resume PDF (triggers local regex or Gemini API)
    const parsedData = await resumeService.parseResume(fileBuffer);
    
    // Store parsed resume in Database
    // Delete previous resume record if it exists
    await Resume.deleteMany({ studentId: student._id });
    
    const resumeDoc = await Resume.create({
      studentId: student._id,
      filename: req.file.filename,
      parsedSkills: parsedData.skills || [],
      parsedEducation: parsedData.education || [],
      parsedExperience: parsedData.experience || [],
      atsScore: parsedData.atsScore || 0,
      suggestions: parsedData.suggestions || []
    });

    // Update Student Profile with parsed properties (without erasing existing ones)
    // Merge skills (avoiding duplicates)
    const existingSkills = new Set(student.skills.map(s => s.toLowerCase()));
    const newSkills = (parsedData.skills || []).filter(s => !existingSkills.has(s.toLowerCase()));
    student.skills = [...student.skills, ...newSkills];

    // If CGPA was parsed and is non-zero, set it
    if (parsedData.cgpa && parsedData.cgpa > 0) {
      student.cgpa = parsedData.cgpa;
    }

    // Link uploaded resume file URL
    student.resumeUrl = `/uploads/${req.file.filename}`;

    // Merge experience/education if student doesn't have them set yet
    if (student.education.length === 0 && parsedData.education && parsedData.education.length > 0) {
      student.education = parsedData.education.map(edu => ({
        institution: edu.institution || 'N/A',
        degree: edu.degree || 'Degree',
        fieldOfStudy: edu.fieldOfStudy || 'Technology',
        gradYear: edu.gradYear || 'N/A'
      }));
    }

    if (student.experience.length === 0 && parsedData.experience && parsedData.experience.length > 0) {
      student.experience = parsedData.experience.map(exp => ({
        title: exp.title || 'Work Experience',
        company: exp.company || 'N/A',
        duration: exp.duration || 'N/A',
        description: exp.description || ''
      }));
    }

    // Update profile completion percentage
    student.profileCompletion = calculateCompletion(student);
    await student.save();

    res.status(200).json({
      success: true,
      message: 'Resume uploaded and parsed successfully',
      resume: resumeDoc,
      student
    });
  } catch (error) {
    // If upload fails, try cleaning up file if exists
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (err) {
        console.error('Failed to delete upload file:', err);
      }
    }
    next(error);
  }
};

// @desc    Get student's latest resume analysis details
// @route   GET /api/resumes/my/analysis
// @access  Private (Student)
exports.getMyResumeAnalysis = async (req, res, next) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const resume = await Resume.findOne({ studentId: student._id });
    if (!resume) {
      return res.status(200).json({ success: true, resume: null, message: 'No resume analysis found. Please upload a resume.' });
    }

    res.status(200).json({
      success: true,
      resume
    });
  } catch (error) {
    next(error);
  }
};
