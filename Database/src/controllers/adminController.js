// src/controllers/adminController.js
const { User, Role, Job, EmployerProfile, ScreeningResult, CandidateProfile, CategoryConfig, TestQuestion } = require('../models');
const { Op } = require('sequelize');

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

exports.getShortlistedCandidates = async (req, res) => {
  try {
    const minScore = Number(req.query.minScore || 80);
    const results = await ScreeningResult.findAll({
      where: { overallScore: { [Op.gte]: minScore } },
      include: [
        { model: CandidateProfile, as: 'candidate' },
        { model: Job, as: 'job' }
      ],
      order: [['overall_score', 'DESC']]
    });

    res.json({ success: true, data: results });
  } catch (error) {
    console.error('Error fetching shortlisted candidates:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// Category defaults: get all
exports.getCategoryConfigs = async (req, res) => {
  try {
    const rows = await CategoryConfig.findAll({ order: [['category', 'ASC']] });
    res.json({ success: true, data: rows });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// Upsert category config
exports.upsertCategoryConfig = async (req, res) => {
  try {
    const { category, passingScore, timeLimit, isActive } = req.body;
    if (!category) return res.status(400).json({ success: false, message: 'category is required' });
    const [row] = await CategoryConfig.findOrCreate({ where: { category }, defaults: { category, passingScore, timeLimit, isActive } });
    await row.update({
      passingScore: passingScore != null ? passingScore : row.passingScore,
      timeLimit: timeLimit != null ? timeLimit : row.timeLimit,
      isActive: isActive != null ? isActive : row.isActive
    });
    res.json({ success: true, data: row });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// Admin Question Bank CRUD
exports.listQuestions = async (req, res) => {
  try {
    const { category } = req.query;
    const where = category ? { category } : {};
    const rows = await TestQuestion.findAll({ where, order: [['updated_at', 'DESC']] });
    res.json({ success: true, data: rows });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

exports.createQuestion = async (req, res) => {
  try {
    const { questionType, question, options, correctAnswer, points, timeLimit, order, category, difficultyLevel } = req.body;
    const row = await TestQuestion.create({
      testId: 0,
      questionType,
      question,
      options: options || null,
      correctAnswer,
      points: points || 1,
      timeLimit,
      order: order || 0,
      category: category || null,
      difficultyLevel: difficultyLevel || null
    });
    res.status(201).json({ success: true, data: row });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

exports.updateQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const row = await TestQuestion.findByPk(id);
    if (!row) return res.status(404).json({ success: false, message: 'Question not found' });
    const payload = req.body;
    await row.update(payload);
    res.json({ success: true, data: row });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

exports.deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const row = await TestQuestion.findByPk(id);
    if (!row) return res.status(404).json({ success: false, message: 'Question not found' });
    await row.destroy();
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// ========================
// ADMIN RESUME MANAGEMENT
// ========================

const { ResumeParse, Application } = require('../models');
const path = require('path');
const fs = require('fs');

/**
 * Get all resumes with candidate and application details
 * GET /api/admin/resumes
 */
exports.getAllResumes = async (req, res) => {
  try {
    const { page = 1, limit = 50, status } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (status) {
      whereClause.parseStatus = status;
    }

    const resumes = await ResumeParse.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: CandidateProfile,
          as: 'candidate',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'name', 'email']
            }
          ]
        },
        {
          model: Application,
          as: 'application',
          required: false,
          include: [
            {
              model: Job,
              as: 'job',
              attributes: ['id', 'title', 'company']
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.status(200).json({
      success: true,
      message: 'All resumes retrieved successfully.',
      data: resumes.rows,
      pagination: {
        total: resumes.count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(resumes.count / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching resumes for admin:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * Get specific resume by ID (admin can view any)
 * GET /api/admin/resumes/:id
 */
exports.getResumeById = async (req, res) => {
  try {
    const { id } = req.params;

    const resume = await ResumeParse.findOne({
      where: { id },
      include: [
        {
          model: CandidateProfile,
          as: 'candidate',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'name', 'email', 'createdAt']
            }
          ]
        },
        {
          model: Application,
          as: 'application',
          required: false,
          include: [
            {
              model: Job,
              as: 'job',
              attributes: ['id', 'title', 'company', 'description']
            }
          ]
        }
      ]
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Check if file exists
    let fileExists = false;
    if (resume.filePath) {
      fileExists = fs.existsSync(resume.filePath);
    }

    res.status(200).json({
      success: true,
      data: { ...resume.toJSON(), fileExists }
    });
  } catch (error) {
    console.error('Error fetching resume by ID for admin:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * Delete resume (admin only)
 * DELETE /api/admin/resumes/:id
 */
exports.deleteResume = async (req, res) => {
  try {
    const { id } = req.params;

    const resume = await ResumeParse.findByPk(id);
    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Delete file from disk
    if (resume.filePath && fs.existsSync(resume.filePath)) {
      try {
        fs.unlinkSync(resume.filePath);
        console.log('✅ Resume file deleted:', resume.filePath);
      } catch (err) {
        console.warn('⚠️ Could not delete resume file:', err.message);
      }
    }

    // Delete database record
    await resume.destroy();

    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting resume:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * Get all applications with candidate and job details
 * GET /api/admin/applications
 */
exports.getAllApplications = async (req, res) => {
  try {
    const { page = 1, limit = 50, status } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (status) {
      whereClause.status = status;
    }

    const applications = await Application.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: CandidateProfile,
          as: 'candidate',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'name', 'email']
            }
          ]
        },
        {
          model: Job,
          as: 'job',
          include: [
            {
              model: EmployerProfile,
              as: 'employer',
              include: [
                {
                  model: User,
                  as: 'user',
                  attributes: ['id', 'name', 'email']
                }
              ]
            }
          ]
        },
        {
          model: ScreeningResult,
          as: 'screeningResult',
          required: false
        }
      ],
      order: [['resumeMatchScore', 'DESC'], ['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.status(200).json({
      success: true,
      message: 'All applications retrieved successfully.',
      data: applications.rows,
      pagination: {
        total: applications.count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(applications.count / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching applications for admin:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};
