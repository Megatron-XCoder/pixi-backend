// controllers/authController.js
const User = require('../models/User');
const Partner = require('../models/Partner');
const { generateToken } = require('../config/jwt');
const OTPService = require('../utils/otpService');

const signup = async (req, res) => {
  try {
    const { name, email, password, phone, role, city, businessName, aadharNumber, experience, services } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    // Generate OTP
    const otp = OTPService.generateOTP();
    const otpExpiry = OTPService.generateOTPExpiry();

    // Create user
    const user = new User({
      name,
      email,
      password,
      phone,
      role,
      city,
      otp,
      otpExpiry,
      otpVerified: false
    });

    await user.save();

    // If partner, create partner profile with required fields
    if (role === 'partner') {
      const partner = new Partner({
        userId: user._id,
        businessName,
        aadharNumber,
        experience,
        services,
        verificationStatus: 'pending'
      });
      await partner.save();
    }

    // Send OTP via SMS and Email (mocked)
    await OTPService.sendOTP(phone, otp);
    await OTPService.sendEmailOTP(email, otp);

    res.status(201).json({
      message: 'User created successfully. Please verify your phone number with the OTP sent.',
      userId: user._id,
      otpSent: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        otpVerified: user.otpVerified
      }
    });
  } catch (error) {
    console.error('Signup error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

const verifyOTP = async (req, res) => {
  try {
    const { userId, otp } = req.body;

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify OTP
    const otpVerification = OTPService.verifyOTP(user.otp, user.otpExpiry, otp);
    
    if (!otpVerification.valid) {
      return res.status(400).json({ error: otpVerification.message });
    }

    // Mark OTP as verified and clear OTP data
    user.otpVerified = true;
    user.isVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    // Generate token
    const token = generateToken({ userId: user._id, role: user.role });

    res.json({
      message: 'OTP verified successfully. Account activated.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        otpVerified: user.otpVerified
      }
    });
  } catch (error) {
    console.error('OTP verification error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

const resendOTP = async (req, res) => {
  try {
    const { userId } = req.body;

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.otpVerified) {
      return res.status(400).json({ error: 'Account already verified' });
    }

    // Generate new OTP
    const otp = OTPService.generateOTP();
    const otpExpiry = OTPService.generateOTPExpiry();

    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();

    // Send OTP
    await OTPService.sendOTP(user.phone, otp);
    await OTPService.sendEmailOTP(user.email, otp);

    res.json({
      message: 'New OTP sent successfully',
      otpSent: true
    });
  } catch (error) {
    console.error('Resend OTP error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if OTP is verified
    if (!user.otpVerified) {
      return res.status(403).json({ 
        error: 'Account not verified. Please verify your account with OTP.',
        requiresOTPVerification: true,
        userId: user._id
      });
    }

    // Generate token with correct payload
    const token = generateToken({
      userId: user._id.toString(),
      role: user.role
    });

    console.log('Login successful for user:', user.email, 'ID:', user._id);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        otpVerified: user.otpVerified
      }
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'User not found with this email' });
    }

    // Generate OTP for password reset
    const otp = OTPService.generateOTP();
    const otpExpiry = OTPService.generateOTPExpiry();

    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();

    // Send OTP
    await OTPService.sendOTP(user.phone, otp);
    await OTPService.sendEmailOTP(user.email, otp);

    res.json({
      message: 'Password reset OTP sent successfully',
      userId: user._id,
      otpSent: true
    });
  } catch (error) {
    console.error('Forgot password error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { userId, otp, newPassword } = req.body;

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify OTP
    const otpVerification = OTPService.verifyOTP(user.otp, user.otpExpiry, otp);
    
    if (!otpVerification.valid) {
      return res.status(400).json({ error: otpVerification.message });
    }

    // Update password
    user.password = newPassword;
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    res.json({
      message: 'Password reset successfully',
      success: true
    });
  } catch (error) {
    console.error('Reset password error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -otp');

    let profile = { user };

    // If partner, include partner details
    if (user.role === 'partner') {
      const partner = await Partner.findOne({ userId: user._id });
      profile.partner = partner;
    }

    res.json(profile);
  } catch (error) {
    console.error('Get profile error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

// IMPORTANT: Make sure to export all functions
module.exports = { 
  signup, 
  verifyOTP, 
  resendOTP, 
  login, 
  forgotPassword, 
  resetPassword, 
  getProfile 
};