// models/Inquiry.js
const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    enum: ['wedding', 'maternity', 'portrait', 'event', 'commercial', 'fashion'],
    required: true
  },
  eventDate: {
    type: Date,
    required: true
  },
  budget: {
    min: Number,
    max: Number
  },
  city: {
    type: String,
    required: true
  },
  description: String,
  referenceImageUrl: String,
  assignedPartners: [{
    partnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Partner'
    },
    assignedAt: {
      type: Date,
      default: Date.now
    },
    responded: {
      type: Boolean,
      default: false
    }
  }],
  status: {
    type: String,
    enum: ['new', 'responded', 'booked', 'closed'],
    default: 'new'
  },
  responses: [{
    partnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Partner'
    },
    message: String,
    quotedPrice: Number,
    respondedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Inquiry', inquirySchema);