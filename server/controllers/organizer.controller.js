const User = require('../models/User.model');

exports.getOrganizerProfile = async (req, res) => {
  try {
    const { identifier } = req.params;
    
    const organizer = await User.findOne({
      $or: [
        { username: identifier },
        { walletAddress: identifier.toLowerCase() }
      ],
      role: { $in: ['organizer', 'admin'] }
    })
      .select('-nonce')
      .populate('eventsOrganized', 'name date location attendees');

    if (!organizer) {
      return res.status(404).json({ success: false, message: 'Organizer not found' });
    }

    res.json({ success: true, data: organizer });
  } catch (error) {
    console.error('Get organizer profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch organizer profile' });
  }
};

exports.getAllOrganizers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    
    const query = { role: { $in: ['organizer', 'admin'] } };
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const organizers = await User.find(query)
      .select('-nonce')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const count = await User.countDocuments(query);

    res.json({
      success: true,
      data: {
        organizers,
        totalPages: Math.ceil(count / limit),
        currentPage: page,
        total: count
      }
    });
  } catch (error) {
    console.error('Get all organizers error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch organizers' });
  }
};
