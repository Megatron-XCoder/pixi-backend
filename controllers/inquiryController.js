// controllers/inquiryController.js
const Inquiry = require('../models/Inquiry');
const Partner = require('../models/Partner');
const User = require('../models/User');

const createInquiry = async (req, res) => {
  try {
    const { category, eventDate, budget, city, description, referenceImageUrl } = req.body;

    const inquiry = new Inquiry({
      clientId: req.user._id,
      category,
      eventDate,
      budget,
      city,
      description,
      referenceImageUrl
    });

    await inquiry.save();

    // Find matching partners
    const matchingPartners = await Partner.find({
      services: category,
      verificationStatus: 'verified',
      isActive: true
    }).populate('userId', 'city');

    // Filter by city and assign to partners
    const relevantPartners = matchingPartners.filter(partner =>
      partner.userId.city && partner.userId.city.toLowerCase() === city.toLowerCase()
    );

    if (relevantPartners.length > 0) {
      inquiry.assignedPartners = relevantPartners.slice(0, 5).map(partner => ({
        partnerId: partner._id,
        assignedAt: new Date()
      }));
      await inquiry.save();
      
      console.log(`Assigned inquiry ${inquiry._id} to ${relevantPartners.length} partners`);
    } else {
      console.log(`No matching verified partners found for category: ${category}, city: ${city}`);
    }

    res.status(201).json({
      message: 'Inquiry created successfully',
      inquiry,
      assignedPartnersCount: relevantPartners.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getClientInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find({ clientId: req.user._id })
      .populate('assignedPartners.partnerId', 'businessName')
      .sort({ createdAt: -1 });

    res.json({ inquiries });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getInquiryById = async (req, res) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id)
      .populate('clientId', 'name email phone')
      .populate('assignedPartners.partnerId', 'businessName')
      .populate('responses.partnerId', 'businessName');

    if (!inquiry) {
      return res.status(404).json({ error: 'Inquiry not found' });
    }

    res.json({ inquiry });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { createInquiry, getClientInquiries, getInquiryById };