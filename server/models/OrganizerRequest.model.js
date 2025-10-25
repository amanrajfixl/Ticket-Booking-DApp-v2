const mongoose = require('mongoose');

const organizerRequestSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  organizationName: {
    type: String,
    required: true
  },
  organizationType: {
    type: String,
    enum: ['individual', 'company', 'nonprofit', 'community'],
    required: true
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    zipCode: String
  },
  contactEmail: {
    type: String,
    required: true
  },
  contactPhone: String,
  website: String,
  socialLinks: {
    twitter: String,
    linkedin: String,
    instagram: String,
    facebook: String
  },
  documents: [{
    name: String,
    url: String
  }],
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewNote: String,
  reviewedAt: Date
}, {
  timestamps: true
});

module.exports = mongoose.model('OrganizerRequest', organizerRequestSchema);
