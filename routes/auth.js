// routes/auth.js
const express = require('express');
const router = express.Router();
const { 
  signup, 
  verifyOTP, 
  resendOTP, 
  login, 
  forgotPassword, 
  resetPassword, 
  getProfile 
} = require('../controllers/authController');
const { authenticate } = require('../middlewares/auth');
const { 
  validateSignup, 
  validateLogin, 
  validateOTP, 
  validateResendOTP, 
  validateForgotPassword, 
  validateResetPassword 
} = require('../middlewares/validation');

// Public routes
router.post('/signup', validateSignup, signup);
router.post('/verify-otp', validateOTP, verifyOTP);
router.post('/resend-otp', validateResendOTP, resendOTP);
router.post('/login', validateLogin, login);
router.post('/forgot-password', validateForgotPassword, forgotPassword);
router.post('/reset-password', validateResetPassword, resetPassword);

// Protected routes
router.get('/profile', authenticate, getProfile);

module.exports = router;