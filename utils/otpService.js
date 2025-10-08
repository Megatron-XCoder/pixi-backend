// utils/otpService.js
const crypto = require('crypto');

class OTPService {
  // Generate a 6-digit OTP
  static generateOTP() {
    // In test mode, return predictable OTP
    if (process.env.NODE_ENV === 'test' || process.env.MOCK_OTP === 'true') {
      return '123456';
    }
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Generate OTP expiry time (5 minutes from now)
  static generateOTPExpiry() {
    return new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
  }

  // Mock SMS sending service
  static async sendOTP(phone, otp) {
    console.log(`📱 [MOCK SMS] Sending OTP to ${phone}: ${otp}`);
    console.log(`📱 [MOCK SMS] Message: Your Pixisphere verification code is: ${otp}. Valid for 5 minutes.`);
    
    // In production, integrate with real SMS service like Twilio, AWS SNS, etc.
    // Example:
    // await twilioClient.messages.create({
    //   body: `Your Pixisphere verification code is: ${otp}. Valid for 5 minutes.`,
    //   from: process.env.TWILIO_PHONE_NUMBER,
    //   to: phone
    // });
    
    return true;
  }

  // Mock email sending service for OTP
  static async sendEmailOTP(email, otp) {
    console.log(`📧 [MOCK EMAIL] Sending OTP to ${email}: ${otp}`);
    console.log(`📧 [MOCK EMAIL] Subject: Pixisphere - Verification Code`);
    console.log(`📧 [MOCK EMAIL] Body: Your verification code is: ${otp}. This code will expire in 5 minutes.`);
    
    // In production, integrate with real email service like SendGrid, AWS SES, etc.
    return true;
  }

  // Verify if OTP is valid and not expired
  static verifyOTP(userOTP, userOTPExpiry, providedOTP) {
    if (!userOTP || !userOTPExpiry) {
      return { valid: false, message: 'No OTP found. Please request a new OTP.' };
    }

    if (new Date() > userOTPExpiry) {
      return { valid: false, message: 'OTP has expired. Please request a new OTP.' };
    }

    if (userOTP !== providedOTP) {
      return { valid: false, message: 'Invalid OTP. Please check and try again.' };
    }

    return { valid: true, message: 'OTP verified successfully.' };
  }

  // Generate a secure random token for password reset
  static generateResetToken() {
    return crypto.randomBytes(32).toString('hex');
  }
}

module.exports = OTPService;