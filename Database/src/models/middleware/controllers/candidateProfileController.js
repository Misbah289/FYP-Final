// src/controllers/candidateProfileController.js
const { CandidateProfile } = require('../models');

// Create or update candidate profile
exports.createOrUpdateCandidateProfile = async (req, res) => {
  try {
    const { phone, skills, experience, education } = req.body;
    const userId = req.user.id;

    if (!userId) {
      return res.status(400).json({ success: false, message: 'User ID not found.' });
    }

    let profile = await CandidateProfile.findOne({ where: { userId } });

    if (profile) {
      profile.phone = phone;
      profile.skills = skills;
      profile.experience = experience;
      profile.education = education;
      await profile.save();
    } else {
      profile = await CandidateProfile.create({
        userId,
        phone,
        skills,
        experience,
        education,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Candidate profile saved successfully.',
      data: profile,
    });
  } catch (error) {
    console.error('Error saving candidate profile:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// Get candidate profile for the logged‑in user
exports.getCandidateProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const profile = await CandidateProfile.findOne({ where: { userId } });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Candidate profile not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'Candidate profile retrieved successfully.',
      data: profile,
    });
  } catch (error) {
    console.error('Error fetching candidate profile:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// Upload resume (PDF/DOC/DOCX) and store the path in the profile
exports.uploadResume = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    // Path relative to the server root (useful for serving later)
    const resumePath = `/uploads/resumes/${req.file.filename}`;

    let profile = await CandidateProfile.findOne({ where: { userId } });

    if (profile) {
      profile.resumePath = resumePath;
      await profile.save();
    } else {
      // Create a minimal profile if it does not exist yet
      profile = await CandidateProfile.create({
        userId,
        resumePath,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Resume uploaded successfully.',
      data: { resumePath },
    });
  } catch (error) {
    console.error('Error uploading resume:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};