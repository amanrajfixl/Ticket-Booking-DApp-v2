const User = require('../models/User.model');
const OrganizerRequest = require('../models/OrganizerRequest.model');

exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    
    const query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { walletAddress: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-nonce')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const count = await User.countDocuments(query);

    res.json({
      success: true,
      data: {
        users,
        totalPages: Math.ceil(count / limit),
        currentPage: page,
        total: count
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['attendee', 'organizer', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prevent changing admin wallet role
    if (user.walletAddress === process.env.ADMIN_WALLET_ADDRESS?.toLowerCase() && role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Cannot change admin wallet role' 
      });
    }

    user.role = role;
    await user.save();

    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ success: false, message: 'Failed to update user role' });
  }
};

exports.getOrganizerRequests = async (req, res) => {
  try {
    const { status = 'pending', page = 1, limit = 20 } = req.query;

    const query = status !== 'all' ? { status } : {};

    const requests = await OrganizerRequest.find(query)
      .populate('user', 'username email walletAddress avatar')
      .populate('reviewedBy', 'username')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const count = await OrganizerRequest.countDocuments(query);

    res.json({
      success: true,
      data: {
        requests,
        totalPages: Math.ceil(count / limit),
        currentPage: page,
        total: count
      }
    });
  } catch (error) {
    console.error('Get organizer requests error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch requests' });
  }
};

exports.reviewOrganizerRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status, reviewNote } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const request = await OrganizerRequest.findById(requestId).populate('user');
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ 
        success: false, 
        message: 'Request has already been reviewed' 
      });
    }

    request.status = status;
    request.reviewNote = reviewNote;
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    await request.save();

    // Update user role if approved
    if (status === 'approved') {
      const user = await User.findById(request.user._id);
      user.role = 'organizer';
      await user.save();
    }

    res.json({ success: true, data: request });
  } catch (error) {
    console.error('Review organizer request error:', error);
    res.status(500).json({ success: false, message: 'Failed to review request' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prevent deleting admin wallet
    if (user.walletAddress === process.env.ADMIN_WALLET_ADDRESS?.toLowerCase()) {
      return res.status(403).json({ 
        success: false, 
        message: 'Cannot delete admin wallet' 
      });
    }

    await User.findByIdAndDelete(userId);

    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete user' });
  }
};
