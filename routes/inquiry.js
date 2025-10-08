// routes/inquiry.js
const express = require('express');
const {
  createInquiry,
  getClientInquiries,
  getInquiryById
} = require('../controllers/inquiryController');
const { authenticate, authorize } = require('../middlewares/auth');
const { validateInquiry } = require('../middlewares/validation');

const router = express.Router();

router.post('/', authenticate, authorize('client'), validateInquiry, createInquiry);
router.get('/', authenticate, authorize('client'), getClientInquiries);
router.get('/:id', authenticate, getInquiryById);

module.exports = router;