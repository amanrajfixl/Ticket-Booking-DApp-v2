const User = require('../models/User.model');
const OrganizerRequest = require('../models/OrganizerRequest.model');
const cloudinary = require('../config/cloudinary');

exports.updateProfile = async (req, res) => {
  try {
    const { username, email, bio, socialLinks } = req.body;
    const user = await User.findById(req.user._id);

    if (username && username !== user.username) {
      const existingUser = await User.findOne({ username });
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'Username already taken' });
      }
      user.username = username;
    }

    if (email) user.email = email;
    if (bio) user.bio = bio;
    if (socialLinks) user.socialLinks = { ...user.socialLinks, ...socialLinks };

    await user.save();

    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
};

exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'ticketchain/avatars',
      transformation: [{ width: 400, height: 400, crop: 'fill' }]
    });

    const user = await User.findById(req.user._id);
    user.avatar = result.secure_url;
    await user.save();

    res.json({ success: true, data: { avatar: result.secure_url } });
  } catch (error) {
    console.error('Upload avatar error:', error);
    res.status(500).json({ success: false, message: 'Failed to upload avatar' });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const { identifier } = req.params;
    
    const user = await User.findOne({
      $or: [
        { username: identifier },
        { walletAddress: identifier.toLowerCase() }
      ]
    }).select('-nonce');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Convert to plain object and ensure arrays exist
    const userData = user.toObject();
    userData.eventsAttended = userData.eventsAttended || [];
    userData.eventsOrganized = userData.eventsOrganized || [];

    res.json({ success: true, data: userData });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch profile' });
  }
};

exports.requestOrganizerRole = async (req, res) => {
  try {
    const {
      organizationName,
      organizationType,
      description,
      address,
      contactEmail,
      contactPhone,
      website,
      socialLinks
    } = req.body;

    // Check if user already has pending request
    const existingRequest = await OrganizerRequest.findOne({
      user: req.user._id,
      status: 'pending'
    });

    if (existingRequest) {
      return res.status(400).json({ 
        success: false, 
        message: 'You already have a pending organizer request' 
      });
    }

    // Check if user is already an organizer
    if (req.user.role === 'organizer' || req.user.role === 'admin') {
      return res.status(400).json({ 
        success: false, 
        message: 'You are already an organizer' 
      });
    }

    const request = await OrganizerRequest.create({
      user: req.user._id,
      organizationName,
      organizationType,
      description,
      address,
      contactEmail,
      contactPhone,
      website,
      socialLinks
    });

    res.status(201).json({ success: true, data: request });
  } catch (error) {
    console.error('Request organizer role error:', error);
    res.status(500).json({ success: false, message: 'Failed to submit request' });
  }
};

exports.getMyOrganizerRequest = async (req, res) => {
  try {
    const request = await OrganizerRequest.findOne({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('reviewedBy', 'username');

    res.json({ success: true, data: request });
  } catch (error) {
    console.error('Get organizer request error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch request' });
  }
};
