const User = require('../models/User.model');
const { generateNonce, generateUsername, verifySignature, generateToken, generateSignMessage } = require('../utils/auth.utils');

exports.getNonce = async (req, res) => {
  try {
    const { walletAddress } = req.body;

    if (!walletAddress) {
      return res.status(400).json({ success: false, message: 'Wallet address is required' });
    }

    const normalizedAddress = walletAddress.toLowerCase();
    let user = await User.findOne({ walletAddress: normalizedAddress });

    const nonce = generateNonce();

    if (!user) {
      // New user - create temporary record
      user = await User.create({
        walletAddress: normalizedAddress,
        username: generateUsername(normalizedAddress),
        nonce
      });
    } else {
      // Existing user - update nonce
      user.nonce = nonce;
      await user.save();
    }

    const message = generateSignMessage(nonce, normalizedAddress);

    res.json({
      success: true,
      data: {
        nonce,
        message,
        isNewUser: !user.createdAt || (Date.now() - user.createdAt < 1000)
      }
    });
  } catch (error) {
    console.error('Get nonce error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate nonce' });
  }
};

exports.verifySignature = async (req, res) => {
  try {
    const { walletAddress, signature } = req.body;

    if (!walletAddress || !signature) {
      return res.status(400).json({ 
        success: false, 
        message: 'Wallet address and signature are required' 
      });
    }

    const normalizedAddress = walletAddress.toLowerCase();
    const user = await User.findOne({ walletAddress: normalizedAddress });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const message = generateSignMessage(user.nonce, normalizedAddress);
    const isValid = verifySignature(message, signature, normalizedAddress);

    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Invalid signature' });
    }

    // Check if admin wallet
    if (normalizedAddress === process.env.ADMIN_WALLET_ADDRESS?.toLowerCase() && user.role !== 'admin') {
      user.role = 'admin';
      await user.save();
    }

    // Generate new nonce for next login
    user.nonce = generateNonce();
    await user.save();

    const token = generateToken(user._id);

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user._id,
          walletAddress: user.walletAddress,
          username: user.username,
          email: user.email,
          bio: user.bio,
          avatar: user.avatar,
          role: user.role,
          isVerified: user.isVerified,
          socialLinks: user.socialLinks
        }
      }
    });
  } catch (error) {
    console.error('Verify signature error:', error);
    res.status(500).json({ success: false, message: 'Authentication failed' });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-nonce');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Convert to plain object and ensure arrays exist
    const userData = user.toObject();
    userData.eventsAttended = userData.eventsAttended || [];
    userData.eventsOrganized = userData.eventsOrganized || [];

    res.json({ success: true, data: userData });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch user data' });
  }
};
