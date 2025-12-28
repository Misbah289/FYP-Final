// src/controllers/adminController.js
const { User, Role, Job, EmployerProfile } = require('../models');

// List all users with their roles (password excluded)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      include: [{ model: Role, attributes: ['name'] }],
      attributes: { exclude: ['password'] },
    });

    res.status(200).json({
      success: true,
      message: 'Users retrieved successfully.',
      data: users,
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// List all job postings (include employer details)
exports.getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.findAll({
      include: [
        {
          model: EmployerProfile,
          include: [{ model: User, attributes: ['email'] }],
        },
      ],
    });

    res.status(200).json({
      success: true,
      message: 'All jobs retrieved successfully.',
      data: jobs,
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// Deactivate a user (soft‑delete – assumes an `isActive` boolean column on User)
exports.deactivateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // If your User model uses a different flag (e.g., `deletedAt`), adjust accordingly.
    user.isActive = false;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'User deactivated successfully.',
      data: { id: user.id, isActive: user.isActive },
    });
  } catch (error) {
    console.error('Error deactivating user:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};