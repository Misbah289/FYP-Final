/**
 * Test Controller
 * Handles test creation, management, and retrieval
 */
const { Test, TestQuestion, Job, EmployerProfile, User } = require('../models');
const { Op } = require('sequelize');

/**
 * Create a new test for a job
 */
exports.createTest = async (req, res) => {
  try {
    const { jobId, type, title, description, passingScore, timeLimit } = req.body;
    const userId = req.user.id;

    // Verify user is employer and owns the job
    const employer = await EmployerProfile.findOne({ where: { userId } });
    if (!employer) {
      return res.status(403).json({
        success: false,
        message: 'Only employers can create tests'
      });
    }

    const job = await Job.findOne({
      where: { id: jobId, employerId: employer.id }
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found or access denied'
      });
    }

    const test = await Test.create({
      jobId,
      type: type || 'theory',
      title,
      description,
      passingScore: passingScore || 75.00,
      timeLimit,
      isActive: true
    });

    res.status(201).json({
      success: true,
      message: 'Test created successfully',
      data: test
    });
  } catch (error) {
    console.error('Error creating test:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating test',
      error: error.message
    });
  }
};

/**
 * Get all tests for a job
 */
exports.getJobTests = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id;

    // Check if user has access to this job
    const employer = await EmployerProfile.findOne({ where: { userId } });
    const job = await Job.findOne({
      where: { id: jobId },
      include: [{
        model: EmployerProfile,
        as: 'employer',
        where: employer ? { id: employer.id } : {}
      }]
    });

    if (!job && !req.user.role === 'admin') {
      return res.status(404).json({
        success: false,
        message: 'Job not found or access denied'
      });
    }

    const tests = await Test.findAll({
      where: { jobId },
      include: [{
        model: TestQuestion,
        as: 'questions',
        attributes: ['id', 'questionType', 'question', 'points', 'order']
      }],
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: tests
    });
  } catch (error) {
    console.error('Error fetching tests:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching tests',
      error: error.message
    });
  }
};

/**
 * Get test details
 */
exports.getTest = async (req, res) => {
  try {
    const { testId } = req.params;

    const test = await Test.findByPk(testId, {
      include: [{
        model: TestQuestion,
        as: 'questions',
        order: [['order', 'ASC']]
      }, {
        model: Job,
        as: 'job',
        include: [{
          model: EmployerProfile,
          as: 'employer'
        }]
      }]
    });

    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test not found'
      });
    }

    // For candidates, don't show correct answers
    if (req.user.role === 'candidate') {
      test.questions = test.questions.map(q => ({
        ...q.toJSON(),
        correctAnswer: undefined
      }));
    }

    res.json({
      success: true,
      data: test
    });
  } catch (error) {
    console.error('Error fetching test:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching test',
      error: error.message
    });
  }
};

/**
 * Update test
 */
exports.updateTest = async (req, res) => {
  try {
    const { testId } = req.params;
    const userId = req.user.id;
    const updates = req.body;

    const test = await Test.findByPk(testId, {
      include: [{
        model: Job,
        as: 'job',
        include: [{
          model: EmployerProfile,
          as: 'employer',
          where: { userId }
        }]
      }]
    });

    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test not found or access denied'
      });
    }

    await test.update(updates);

    res.json({
      success: true,
      message: 'Test updated successfully',
      data: test
    });
  } catch (error) {
    console.error('Error updating test:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating test',
      error: error.message
    });
  }
};

/**
 * Delete test
 */
exports.deleteTest = async (req, res) => {
  try {
    const { testId } = req.params;
    const userId = req.user.id;

    const test = await Test.findByPk(testId, {
      include: [{
        model: Job,
        as: 'job',
        include: [{
          model: EmployerProfile,
          as: 'employer',
          where: { userId }
        }]
      }]
    });

    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test not found or access denied'
      });
    }

    await test.destroy();

    res.json({
      success: true,
      message: 'Test deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting test:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting test',
      error: error.message
    });
  }
};

