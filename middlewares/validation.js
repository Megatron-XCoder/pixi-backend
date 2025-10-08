// middlewares/validation.js
  const { body, validationResult } = require('express-validator');

  const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }
    next();
  };

  const validateSignup = [
    body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('phone').isMobilePhone().withMessage('Please provide a valid phone number'),
    body('role').isIn(['client', 'partner', 'admin']).withMessage('Invalid role'),

    // Conditional validation for partner role
    body('businessName')
      .if(body('role').equals('partner'))
      .notEmpty()
      .withMessage('Business name is required for partners'),

    body('aadharNumber')
      .if(body('role').equals('partner'))
      .isLength({ min: 12, max: 12 })
      .withMessage('Valid 12-digit Aadhar number is required for partners'),

    body('experience')
      .if(body('role').equals('partner'))
      .isInt({ min: 0 })
      .withMessage('Experience in years is required for partners'),

    body('services')
      .if(body('role').equals('partner'))
      .isArray({ min: 1 })
      .withMessage('At least one service is required for partners')
      .custom((services) => {
        const validServices = ['wedding', 'maternity', 'portrait', 'event', 'commercial', 'fashion'];
        const invalidServices = services.filter(service => !validServices.includes(service));
        if (invalidServices.length > 0) {
          throw new Error(`Invalid services: ${invalidServices.join(', ')}`);
        }
        return true;
      }),

    handleValidationErrors
  ];

  const validateLogin = [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
    handleValidationErrors
  ];

  const validateInquiry = [
    body('category').isIn(['wedding', 'maternity', 'portrait', 'event', 'commercial', 'fashion']).withMessage('Invalid category'),
    body('eventDate').isISO8601().withMessage('Please provide a valid date'),
    body('city').trim().isLength({ min: 2 }).withMessage('City is required'),
    body('budget.min').optional().isNumeric().withMessage('Budget min must be a number'),
    body('budget.max').optional().isNumeric().withMessage('Budget max must be a number'),
    handleValidationErrors
  ];

  const validateOTP = [
    body('userId').isMongoId().withMessage('Valid user ID is required'),
    body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
    handleValidationErrors
  ];

  const validateResendOTP = [
    body('userId').isMongoId().withMessage('Valid user ID is required'),
    handleValidationErrors
  ];

  const validateForgotPassword = [
    body('email').isEmail().withMessage('Please provide a valid email'),
    handleValidationErrors
  ];

  const validateResetPassword = [
    body('userId').isMongoId().withMessage('Valid user ID is required'),
    body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
    handleValidationErrors
  ];

  module.exports = {
    validateSignup,
    validateLogin,
    validateOTP,
    validateResendOTP,
    validateForgotPassword,
    validateResetPassword,
    validateInquiry,
    handleValidationErrors
  };