// controllers/adminController.js
const User = require('../models/User');
const Partner = require('../models/Partner');
const Inquiry = require('../models/Inquiry');

const getDashboardStats = async (req, res) => {
  try {
    const [totalClients, totalPartners, pendingVerifications, totalInquiries] = await Promise.all([
      User.countDocuments({ role: 'client' }),
      User.countDocuments({ role: 'partner' }),
      Partner.countDocuments({ verificationStatus: 'pending' }),
      Inquiry.countDocuments()
    ]);

    res.json({
      stats: {
        totalClients,
        totalPartners,
        pendingVerifications,
        totalInquiries
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getPendingVerifications = async (req, res) => {
  try {
    const pendingPartners = await Partner.find({
      verificationStatus: 'pending'
    }).populate('userId', 'name email phone');

    res.json({ partners: pendingPartners });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const verifyPartner = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, comment } = req.body;

    if (!['verified', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const partner = await Partner.findByIdAndUpdate(
      id,
      {
        verificationStatus: status,
        verificationComment: comment
      },
      { new: true }
    ).populate('userId', 'name email');

    if (!partner) {
      return res.status(404).json({ error: 'Partner not found' });
    }

    res.json({
      message: `Partner ${status} successfully`,
      partner
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getAllPartners = async (req, res) => {
  try {
    const partners = await Partner.find()
      .populate('userId', 'name email phone city')
      .sort({ createdAt: -1 });

    res.json({ partners });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const featurePartner = async (req, res) => {
  try {
    const { id } = req.params;
    const { featured } = req.body;

    const partner = await Partner.findByIdAndUpdate(
      id,
      { isFeatured: featured },
      { new: true }
    ).populate('userId', 'name email');

    if (!partner) {
      return res.status(404).json({ error: 'Partner not found' });
    }

    res.json({
      message: `Partner ${featured ? 'featured' : 'unfeatured'} successfully`,
      partner
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getAllInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find()
      .populate('clientId', 'name email')
      .sort({ createdAt: -1 });

    res.json({ inquiries });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getPendingVerifications,
  verifyPartner,
  getAllPartners,
  featurePartner,
  getAllInquiries
};