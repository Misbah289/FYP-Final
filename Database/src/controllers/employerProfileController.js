// src/controllers/employerProfileController.js
const { EmployerProfile } = require('../models');

// Create or update employer profile
exports.createOrUpdateEmployerProfile = async (req, res) => {
  try {
    const { companyName, website, location, description } = req.body;
    const userId = req.user.userId;

    if (!userId) {
      return res.status(400).json({ success: false, message: 'User ID not found.' });
    }

    let profile = await EmployerProfile.findOne({ where: { userId } });

    if (profile) {
      profile.companyName = companyName;
      profile.website = website;
      profile.location = location;
      profile.description = description;
      await profile.save();
    } else {
      profile = await EmployerProfile.create({
        userId,
        companyName,
        website,
        location,
        description,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Employer profile saved successfully.',
      data: profile,
    });
  } catch (error) {
    console.error('Error saving employer profile:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// Get employer profile for the logged‑in user
exports.getEmployerProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    const profile = await EmployerProfile.findOne({ where: { userId } });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Employer profile not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'Employer profile retrieved successfully.',
      data: profile,
    });
  } catch (error) {
    console.error('Error fetching employer profile:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};
