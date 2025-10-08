// routes/partner.js
const express = require('express');
const {
  updatePartnerProfile,
  getAssignedLeads,
  respondToLead,
  getPartnerProfile,
  debugPartnerInfo
} = require('../controllers/partnerController');
const {
  addPortfolioItem,
  getPortfolio,
  updatePortfolioItem,
  deletePortfolioItem,
  reorderPortfolio
} = require('../controllers/portfolioController');
const { authenticate, authorize } = require('../middlewares/auth');

const router = express.Router();

// Partner profile routes
router.get('/profile', authenticate, authorize('partner'), getPartnerProfile);
router.put('/profile', authenticate, authorize('partner'), updatePartnerProfile);
router.get('/debug', authenticate, authorize('partner'), debugPartnerInfo);

// Lead management routes
router.get('/leads', authenticate, authorize('partner'), getAssignedLeads);
router.post('/leads/:inquiryId/respond', authenticate, authorize('partner'), respondToLead);

// Portfolio routes
router.post('/portfolio', authenticate, authorize('partner'), addPortfolioItem);
router.get('/portfolio', authenticate, authorize('partner'), getPortfolio);
router.put('/portfolio/reorder', authenticate, authorize('partner'), reorderPortfolio);
router.put('/portfolio/:id', authenticate, authorize('partner'), updatePortfolioItem);
router.delete('/portfolio/:id', authenticate, authorize('partner'), deletePortfolioItem);

module.exports = router;