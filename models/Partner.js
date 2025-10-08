// models/Partner.js
const mongoose = require('mongoose');

const partnerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  businessName: {
    type: String,
    required: true
  },
  services: [{
    type: String,
    enum: ['wedding', 'maternity', 'portrait', 'event', 'commercial', 'fashion']
  }],
  experience: {
    type: Number,
    required: true
  },
  aadharNumber: {
    type: String,
    required: true
  },
  documents: [{
    type: String,
    url: String
  }],
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  verificationComment: String,
  rating: {
    type: Number,
    default: 0
  },
  totalBookings: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Partner', partnerSchema);