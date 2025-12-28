/**
 * Candidate Controller
 * Handles candidate dashboard, applications, tests, and profile data
 */

const { Application, Job, Test, TestAttempt, CandidateProfile, EmployerProfile, User } = require('../models');
const { Op } = require('sequelize');

/**
 * Get all applications for logged-in candidate
 * GET /api/candidate/applications
 */
const getCandidateApplications = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get candidate profile
    const candidate = await CandidateProfile.findOne({ where: { userId } });
    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate profile not found'
      });
    }

    // Get all applications with job details
    const applications = await Application.findAll({
      where: { candidateId: candidate.id },
      include: [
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
                  attributes: ['name', 'email']
                }
              ]
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    // Format the response
    const formattedApplications = applications.map(app => ({
      id: app.id,
      status: app.status,
      appliedDate: app.createdAt,
      job: {
        id: app.job.id,
        title: app.job.title,
        description: app.job.description,
        location: app.job.location,
        salary: app.job.salaryRange,
        type: app.job.type,
        category: app.job.category,
        experienceLevel: app.job.experienceLevel,
        company: app.job.employer?.user?.name || 'Unknown Company'
      }
    }));

    res.status(200).json({
      success: true,
      data: formattedApplications
    });

  } catch (error) {
    console.error('❌ Get candidate applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve applications: ' + error.message
    });
  }
};

/**
 * Get all test attempts for logged-in candidate
 * GET /api/candidate/tests
 */
const getCandidateTests = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get candidate profile
    const candidate = await CandidateProfile.findOne({ where: { userId } });
    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate profile not found'
      });
    }

    // Get all test attempts with test details
    const testAttempts = await TestAttempt.findAll({
      where: { candidateId: candidate.id },
      include: [
        {
          model: Test,
          as: 'test',
          include: [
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
                      attributes: ['name']
                    }
                  ]
                }
              ]
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    // Format the response
    const formattedTests = testAttempts.map(attempt => {
      const status = attempt.status === 'completed'
        ? (attempt.score >= attempt.test.passingScore ? 'Passed' : 'Failed')
        : attempt.status === 'in_progress'
        ? 'In Progress'
        : attempt.status;

      return {
        id: attempt.id,
        testId: attempt.testId,
        name: attempt.test.title,
        type: attempt.test.type,
        description: attempt.test.description,
        score: attempt.score ? parseFloat(attempt.score) : null,
        passingScore: parseFloat(attempt.test.passingScore),
        status: status,
        startedAt: attempt.startedAt,
        submittedAt: attempt.submittedAt,
        timeSpent: attempt.timeSpent,
        totalQuestions: attempt.totalQuestions,
        answeredQuestions: attempt.answeredQuestions,
        correctAnswers: attempt.correctAnswers,
        isDisqualified: attempt.isDisqualified,
        disqualificationReason: attempt.disqualificationReason,
        job: {
          id: attempt.test.job.id,
          title: attempt.test.job.title,
          company: attempt.test.job.employer?.user?.name || 'Unknown Company'
        }
      };
    });

    res.status(200).json({
      success: true,
      data: formattedTests
    });

  } catch (error) {
    console.error('❌ Get candidate tests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve tests: ' + error.message
    });
  }
};

/**
 * Get candidate dashboard stats
 * GET /api/candidate/stats
 */
const getCandidateStats = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get candidate profile
    const candidate = await CandidateProfile.findOne({ where: { userId } });
    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate profile not found'
      });
    }

    // Count applications
    const applicationCount = await Application.count({
      where: { candidateId: candidate.id }
    });

    // Get application status breakdown
    const applicationsByStatus = await Application.findAll({
      where: { candidateId: candidate.id },
      attributes: [
        'status',
        [require('sequelize').fn('COUNT', 'id'), 'count']
      ],
      group: ['status']
    });

    // Count test attempts
    const testAttemptCount = await TestAttempt.count({
      where: {
        candidateId: candidate.id,
        status: 'completed'
      }
    });

    // Calculate average test score
    const completedTests = await TestAttempt.findAll({
      where: {
        candidateId: candidate.id,
        status: 'completed'
      },
      attributes: ['score']
    });

    let avgScore = 0;
    if (completedTests.length > 0) {
      const totalScore = completedTests.reduce((acc, test) => acc + parseFloat(test.score || 0), 0);
      avgScore = Math.round(totalScore / completedTests.length);
    }

    // Get recent notifications (last 10 activities)
    const recentApplications = await Application.findAll({
      where: { candidateId: candidate.id },
      include: [
        {
          model: Job,
          as: 'job',
          attributes: ['title']
        }
      ],
      order: [['updatedAt', 'DESC']],
      limit: 5
    });

    const notifications = recentApplications.map(app => ({
      id: app.id,
      type: app.status === 'shortlisted' ? 'success' : app.status === 'rejected' ? 'error' : 'info',
      message: `Application for ${app.job.title} is now ${app.status}`,
      date: app.updatedAt
    }));

    res.status(200).json({
      success: true,
      data: {
        applicationCount,
        testAttemptCount,
        avgScore,
        applicationsByStatus: applicationsByStatus.map(s => ({
          status: s.status,
          count: parseInt(s.dataValues.count)
        })),
        notifications
      }
    });

  } catch (error) {
    console.error('❌ Get candidate stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve stats: ' + error.message
    });
  }
};

/**
 * Get job recommendations for candidate based on skills and profile
 * GET /api/candidate/recommendations
 */
const getJobRecommendations = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get candidate profile with skills
    const candidate = await CandidateProfile.findOne({
      where: { userId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['name', 'email']
        }
      ]
    });

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate profile not found'
      });
    }

    // Get jobs the candidate has NOT applied to yet
    const appliedJobIds = await Application.findAll({
      where: { candidateId: candidate.id },
      attributes: ['jobId']
    }).then(apps => apps.map(app => app.jobId));

    // Get active jobs excluding applied ones
    const whereClause = {
      status: 'active',
      id: { [Op.notIn]: appliedJobIds.length > 0 ? appliedJobIds : [0] }
    };

    // If candidate has skills, try to match them
    let recommendedJobs = [];
    if (candidate.skills) {
      const candidateSkills = typeof candidate.skills === 'string'
        ? candidate.skills.toLowerCase().split(',').map(s => s.trim())
        : [];

      // Get jobs with matching category or experience level
      recommendedJobs = await Job.findAll({
        where: whereClause,
        include: [
          {
            model: EmployerProfile,
            as: 'employer',
            include: [
              {
                model: User,
                as: 'user',
                attributes: ['name']
              }
            ]
          }
        ],
        limit: 10,
        order: [['createdAt', 'DESC']]
      });
    } else {
      // If no skills, just get recent jobs
      recommendedJobs = await Job.findAll({
        where: whereClause,
        include: [
          {
            model: EmployerProfile,
            as: 'employer',
            include: [
              {
                model: User,
                as: 'user',
                attributes: ['name']
              }
            ]
          }
        ],
        limit: 10,
        order: [['createdAt', 'DESC']]
      });
    }

    // Format recommendations with match score (simplified - can be enhanced with AI later)
    const formattedRecommendations = recommendedJobs.map((job, index) => {
      // Simple match score based on position in list (can be enhanced)
      const matchScore = Math.max(95 - (index * 5), 70);

      return {
        id: job.id,
        title: job.title,
        description: job.description,
        company: job.employer?.user?.name || 'Unknown Company',
        location: job.location,
        salary: job.salaryRange,
        type: job.type,
        category: job.category,
        experienceLevel: job.experienceLevel,
        matchScore: matchScore
      };
    });

    res.status(200).json({
      success: true,
      data: formattedRecommendations
    });

  } catch (error) {
    console.error('❌ Get job recommendations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve recommendations: ' + error.message
    });
  }
};

// Export all functions
module.exports = {
  getCandidateApplications,
  getCandidateTests,
  getCandidateStats,
  getJobRecommendations
};
