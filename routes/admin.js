// routes/admin.js
const express = require('express');
const {
  getDashboardStats,
  getPendingVerifications,
  verifyPartner,
  getAllPartners,
  featurePartner,
  getAllInquiries
} = require('../controllers/adminController');
const { authenticate, authorize, requireAdminOTPVerification } = require('../middlewares/auth');

const router = express.Router();

router.get('/stats', authenticate, authorize('admin'), requireAdminOTPVerification, getDashboardStats);
router.get('/verifications', authenticate, authorize('admin'), requireAdminOTPVerification, getPendingVerifications);
router.put('/verify/:id', authenticate, authorize('admin'), requireAdminOTPVerification, verifyPartner);
router.get('/partners', authenticate, authorize('admin'), requireAdminOTPVerification, getAllPartners);
router.put('/partners/:id/feature', authenticate, authorize('admin'), requireAdminOTPVerification, featurePartner);
router.get('/inquiries', authenticate, authorize('admin'), requireAdminOTPVerification, getAllInquiries);

module.exports = router;