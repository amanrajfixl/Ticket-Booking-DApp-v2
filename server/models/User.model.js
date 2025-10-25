const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  walletAddress: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  username: {
    type: String,
    required: true,
    unique: true
  },
  email: {
    type: String,
    sparse: true
  },
  bio: {
    type: String,
    maxlength: 500
  },
  avatar: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    enum: ['attendee', 'organizer', 'admin'],
    default: 'attendee'
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  socialLinks: {
    twitter: String,
    linkedin: String,
    website: String
  },
  eventsAttended: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event'
  }],
  eventsOrganized: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event'
  }],
  nonce: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

userSchema.index({ walletAddress: 1 });
userSchema.index({ username: 1 });

module.exports = mongoose.model('User', userSchema);
