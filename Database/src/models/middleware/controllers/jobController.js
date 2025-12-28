// src/controllers/jobController.js
const { Job, EmployerProfile } = require('../models');

// Create a new job posting (employer only)
exports.createJob = async (req, res) => {
  try {
    const { title, description, location, salary, type } = req.body;
    const userId = req.user.id;

    // Find the employer profile linked to this user
    const employer = await EmployerProfile.findOne({ where: { userId } });
    if (!employer) {
      return res.status(404).json({ success: false, message: 'Employer profile not found.' });
    }

    const job = await Job.create({
      employerId: employer.id,
      title,
      description,
      location,
      salary,
      type,
    });

    res.status(201).json({
      success: true,
      message: 'Job posted successfully.',
      data: job,
    });
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// Get all jobs posted by the logged‑in employer
exports.getEmployerJobs = async (req, res) => {
  try {
    const userId = req.user.id;

    const employer = await EmployerProfile.findOne({ where: { userId } });
    if (!employer) {
      return res.status(404).json({ success: false, message: 'Employer profile not found.' });
    }

    const jobs = await Job.findAll({ where: { employerId: employer.id } });

    res.status(200).json({
      success: true,
      message: 'Employer jobs retrieved successfully.',
      data: jobs,
    });
  } catch (error) {
    console.error('Error fetching employer jobs:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};