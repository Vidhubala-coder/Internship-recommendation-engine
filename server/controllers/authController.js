const User = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');
const jwt = require('jsonwebtoken');

// Token signing helper
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

// OTP generator helper
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// @desc    Register a new student
// @route   POST /api/auth/register/student
// @access  Public
exports.registerStudent = async (req, res, next) => {
  const { email, password, fullName, location } = req.body;

  try {
    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const otpCode = generateOTP();
    const otpExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    // Create User (Auth)
    const user = await User.create({
      email,
      password,
      role: 'student',
      isVerified: false,
      otp: otpCode,
      otpExpires
    });

    // Create Student Profile
    const student = await Student.create({
      userId: user._id,
      fullName,
      location: location || '',
      profileCompletion: 25 // Account created + name is 25% complete
    });

    console.log(`\n==========================================\n[Verification Email] OTP for ${email}: ${otpCode}\n==========================================\n`);

    res.status(201).json({
      success: true,
      message: 'Registration successful. An OTP verification code has been sent to your email.',
      isVerified: false,
      email: user.email
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Register a new company
// @route   POST /api/auth/register/company
// @access  Public
exports.registerCompany = async (req, res, next) => {
  const { email, password, companyName, location, website, industry } = req.body;

  try {
    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const otpCode = generateOTP();
    const otpExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    // Create User (Auth)
    const user = await User.create({
      email,
      password,
      role: 'company',
      isVerified: false,
      otp: otpCode,
      otpExpires
    });

    // Create Company Profile
    const company = await Company.create({
      userId: user._id,
      companyName,
      location,
      website: website || '',
      industry: industry || '',
      isApproved: true // Approved by default for seeded companies
    });

    console.log(`\n==========================================\n[Verification Email] OTP for ${email}: ${otpCode}\n==========================================\n`);

    res.status(201).json({
      success: true,
      message: 'Registration successful. An OTP verification code has been sent to your email.',
      isVerified: false,
      email: user.email
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user (Student / Company / Admin)
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide an email and password' });
    }

    // Check user credentials, select password explicitly
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isVerified) {
      // Re-generate OTP for verification convenience if needed
      const otpCode = generateOTP();
      user.otp = otpCode;
      user.otpExpires = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();
      console.log(`\n==========================================\n[Verification Email] OTP for ${email}: ${otpCode}\n==========================================\n`);

      return res.status(403).json({
        success: false,
        isVerified: false,
        email: user.email,
        message: 'Account not verified. A new OTP has been sent to your email.'
      });
    }

    // Fetch related profile
    let profileData = {};
    if (user.role === 'student') {
      const student = await Student.findOne({ userId: user._id });
      profileData = { fullName: student?.fullName, studentId: student?._id };
    } else if (user.role === 'company') {
      const company = await Company.findOne({ userId: user._id });
      profileData = { companyName: company?.companyName, companyId: company?._id };
    }

    res.status(200).json({
      success: true,
      token: generateToken(user._id),
      role: user.role,
      user: {
        id: user._id,
        email: user.email,
        ...profileData
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify OTP / Email
// @route   POST /api/auth/verify-email
// @access  Public
exports.verifyEmail = async (req, res, next) => {
  const { email, otp } = req.body;

  try {
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Please provide email and OTP code' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.isVerified) {
      return res.status(400).json({ success: false, message: 'Account is already verified' });
    }

    if (user.otp !== otp || user.otpExpires < Date.now()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP code' });
    }

    // Mark as verified
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    // Fetch related profile
    let profileData = {};
    if (user.role === 'student') {
      const student = await Student.findOne({ userId: user._id });
      profileData = { fullName: student?.fullName, studentId: student?._id };
    } else if (user.role === 'company') {
      const company = await Company.findOne({ userId: user._id });
      profileData = { companyName: company?.companyName, companyId: company?._id };
    }

    res.status(200).json({
      success: true,
      message: 'Account verified successfully',
      token: generateToken(user._id),
      role: user.role,
      user: {
        id: user._id,
        email: user.email,
        ...profileData
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Resend Verification OTP
// @route   POST /api/auth/resend-otp
// @access  Public
exports.resendOTP = async (req, res, next) => {
  const { email } = req.body;

  try {
    if (!email) {
      return res.status(400).json({ success: false, message: 'Please provide an email' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.isVerified) {
      return res.status(400).json({ success: false, message: 'Account is already verified' });
    }

    const otpCode = generateOTP();
    user.otp = otpCode;
    user.otpExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    console.log(`\n==========================================\n[Verification Email] OTP for ${email}: ${otpCode}\n==========================================\n`);

    res.status(200).json({
      success: true,
      message: 'A new OTP verification code has been sent to your email.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot Password Request (Sends OTP)
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res, next) => {
  const { email } = req.body;

  try {
    if (!email) {
      return res.status(400).json({ success: false, message: 'Please provide an email' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const otpCode = generateOTP();
    user.resetPasswordToken = otpCode;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    console.log(`\n==========================================\n[Password Reset Email] OTP for ${email}: ${otpCode}\n==========================================\n`);

    res.status(200).json({
      success: true,
      message: 'A password reset code has been sent to your email.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res, next) => {
  const { email, otp, newPassword } = req.body;

  try {
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please fill in all fields' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.resetPasswordToken !== otp || user.resetPasswordExpires < Date.now()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset code' });
    }

    // Set new password (pre-save hook will hash it)
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    
    // Auto-verify if they reset password successfully
    if (!user.isVerified) {
      user.isVerified = true;
      user.otp = undefined;
      user.otpExpires = undefined;
    }
    
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successful. You can now login with your new password.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get currently logged in user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    let profile = null;
    if (user.role === 'student') {
      profile = await Student.findOne({ userId: user._id }).populate('savedInternships');
    } else if (user.role === 'company') {
      profile = await Company.findOne({ userId: user._id });
    } else if (user.role === 'admin') {
      profile = { role: 'admin', email: user.email };
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        profile
      }
    });
  } catch (error) {
    next(error);
  }
};
