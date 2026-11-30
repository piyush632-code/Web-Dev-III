const User = require('../models/User');
const Note = require('../models/Note');

/**
 * @desc    Get all users (Admin only)
 * @route   GET /api/admin/users
 */
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.status(200).json({
      totalUsers: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};

/**
 * @desc    Get system statistics (Admin only)
 * @route   GET /api/admin/system-stats
 */
exports.getSystemStats = async (req, res) => {
  try {
    const [userCount, noteCount] = await Promise.all([
      User.countDocuments(),
      Note.countDocuments(),
    ]);

    res.status(200).json({
      systemStatus: 'Optimal',
      timestamp: new Date().toISOString(),
      counts: {
        totalUsers: userCount,
        totalNotes: noteCount,
      },
      rbacRoleVerified: req.user.role,
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};
