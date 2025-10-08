// controllers/partnerController.js
const Partner = require('../models/Partner');
const Inquiry = require('../models/Inquiry');
const Portfolio = require('../models/Portfolio');

const updatePartnerProfile = async (req, res) => {
  try {
    const partner = await Partner.findOne({ userId: req.user._id });
    if (!partner) {
      return res.status(404).json({ error: 'Partner profile not found' });
    }

    const updates = req.body;
    Object.keys(updates).forEach(key => {
      partner[key] = updates[key];
    });

    await partner.save();
    res.json({ message: 'Profile updated successfully', partner });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getAssignedLeads = async (req, res) => {
  try {
    const partner = await Partner.findOne({ userId: req.user._id });
    if (!partner) {
      return res.status(404).json({ error: 'Partner profile not found' });
    }

    const leads = await Inquiry.find({
      'assignedPartners.partnerId': partner._id
    }).populate('clientId', 'name email phone city');

    res.json({ leads });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const respondToLead = async (req, res) => {
  try {
    const { inquiryId } = req.params;
    const { message, quotedPrice } = req.body;

    const partner = await Partner.findOne({ userId: req.user._id });
    if (!partner) {
      return res.status(404).json({ error: 'Partner profile not found' });
    }

    const inquiry = await Inquiry.findById(inquiryId);
    if (!inquiry) {
      return res.status(404).json({ error: 'Inquiry not found' });
    }

    // Check if partner is assigned to this inquiry
    const isAssigned = inquiry.assignedPartners.some(
      ap => ap.partnerId.toString() === partner._id.toString()
    );

    if (!isAssigned) {
      console.log(`Partner ${partner._id} not assigned to inquiry ${inquiryId}`);
      console.log('Assigned partners:', inquiry.assignedPartners.map(ap => ap.partnerId.toString()));
      return res.status(403).json({ error: 'Not authorized to respond to this inquiry' });
    }

    // Check if partner already responded
    const existingResponse = inquiry.responses.find(
      response => response.partnerId.toString() === partner._id.toString()
    );

    if (existingResponse) {
      return res.status(400).json({ error: 'You have already responded to this inquiry' });
    }

    // Add response
    inquiry.responses.push({
      partnerId: partner._id,
      message,
      quotedPrice
    });

    // Update assignment status
    const assignmentIndex = inquiry.assignedPartners.findIndex(
      ap => ap.partnerId.toString() === partner._id.toString()
    );
    inquiry.assignedPartners[assignmentIndex].responded = true;

    // Update inquiry status
    inquiry.status = 'responded';

    await inquiry.save();

    res.json({ message: 'Response submitted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getPartnerProfile = async (req, res) => {
  try {
    const partner = await Partner.findOne({ userId: req.user._id })
      .populate('userId', 'name email phone city');

    if (!partner) {
      return res.status(404).json({ error: 'Partner profile not found' });
    }

    res.json({ partner });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const debugPartnerInfo = async (req, res) => {
  try {
    const partner = await Partner.findOne({ userId: req.user._id });
    if (!partner) {
      return res.status(404).json({ error: 'Partner profile not found' });
    }

    const inquiries = await Inquiry.find({
      'assignedPartners.partnerId': partner._id
    });

    res.json({
      partnerId: partner._id,
      verificationStatus: partner.verificationStatus,
      assignedInquiries: inquiries.length,
      inquiryIds: inquiries.map(inq => inq._id)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  updatePartnerProfile,
  getAssignedLeads,
  respondToLead,
  getPartnerProfile,
  debugPartnerInfo
};