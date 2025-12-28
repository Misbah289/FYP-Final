/**
 * Test Attempt Controller
 * Handles secure test taking with anti-cheat features
 */
const { TestAttempt, TestAnswer, Test, TestQuestion, CandidateProfile, Application, ScreeningResult } = require('../models');
const { Op } = require('sequelize');

/**
 * Start a test attempt
 */
exports.startAttempt = async (req, res) => {
  try {
    const { testId, applicationId } = req.body;
    const userId = req.user.id;

    if (req.user.role !== 'candidate') {
      return res.status(403).json({
        success: false,
        message: 'Only candidates can take tests'
      });
    }

    const candidate = await CandidateProfile.findOne({ where: { userId } });
    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate profile not found'
      });
    }

    // Check if test exists and is active
    const test = await Test.findByPk(testId);
    if (!test || !test.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Test not found or inactive'
      });
    }

    // Check for existing in-progress attempt
    const existingAttempt = await TestAttempt.findOne({
      where: {
        testId,
        candidateId: candidate.id,
        status: 'in_progress'
      }
    });

    if (existingAttempt) {
      return res.json({
        success: true,
        message: 'Resuming existing attempt',
        data: existingAttempt
      });
    }

    // Resolve application automatically if missing
    let appId = applicationId || null;
    if (!appId) {
      const existingApp = await Application.findOne({ where: { candidateId: candidate.id, jobId: test.jobId } });
      if (existingApp) {
        appId = existingApp.id;
      }
    }

    // Get total questions
    const totalQuestions = await TestQuestion.count({ where: { testId } });

    // Create new attempt
    const attempt = await TestAttempt.create({
      testId,
      candidateId: candidate.id,
      applicationId: appId,
      status: 'in_progress',
      totalQuestions,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('user-agent')
    });

    res.status(201).json({
      success: true,
      message: 'Test attempt started',
      data: attempt
    });
  } catch (error) {
    console.error('Error starting test attempt:', error);
    res.status(500).json({
      success: false,
      message: 'Error starting test attempt',
      error: error.message
    });
  }
};

/**
 * Submit answer for a question
 */
exports.submitAnswer = async (req, res) => {
  try {
    const { attemptId, questionId, answer } = req.body;
    const userId = req.user.id;

    const candidate = await CandidateProfile.findOne({ where: { userId } });
    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate profile not found'
      });
    }

    const attempt = await TestAttempt.findByPk(attemptId, {
      where: { candidateId: candidate.id, status: 'in_progress' }
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: 'Test attempt not found or already submitted'
      });
    }

    const question = await TestQuestion.findByPk(questionId);
    if (!question || question.testId !== attempt.testId) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    // Check if answer already exists
    let testAnswer = await TestAnswer.findOne({
      where: { attemptId, questionId }
    });

    const isCorrect = answer.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase();
    const pointsEarned = isCorrect ? question.points : 0;

    if (testAnswer) {
      await testAnswer.update({
        answer,
        isCorrect,
        pointsEarned,
        answeredAt: new Date()
      });
    } else {
      testAnswer = await TestAnswer.create({
        attemptId,
        questionId,
        answer,
        isCorrect,
        pointsEarned,
        answeredAt: new Date()
      });

      // Update attempt counters
      await attempt.increment('answeredQuestions');
      if (isCorrect) {
        await attempt.increment('correctAnswers');
      }
    }

    res.json({
      success: true,
      message: 'Answer submitted',
      data: testAnswer
    });
  } catch (error) {
    console.error('Error submitting answer:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting answer',
      error: error.message
    });
  }
};

/**
 * Track security violations
 */
exports.trackViolation = async (req, res) => {
  try {
    const { attemptId, violationType } = req.body;
    const userId = req.user.id;

    const candidate = await CandidateProfile.findOne({ where: { userId } });
    const attempt = await TestAttempt.findByPk(attemptId, {
      where: { candidateId: candidate.id, status: 'in_progress' }
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: 'Test attempt not found'
      });
    }

    if (violationType === 'tab_switch') {
      await attempt.increment('tabSwitchCount');
      
      // Disqualify if too many tab switches (e.g., > 5)
      if (attempt.tabSwitchCount >= 5) {
        await attempt.update({
          isDisqualified: true,
          disqualificationReason: 'Excessive tab switching detected',
          status: 'disqualified'
        });
      }
    } else if (violationType === 'copy_paste') {
      await attempt.increment('copyPasteAttempts');
      
      // Disqualify on any copy-paste attempt
      await attempt.update({
        isDisqualified: true,
        disqualificationReason: 'Copy-paste detected',
        status: 'disqualified'
      });
    }

    res.json({
      success: true,
      message: 'Violation tracked',
      data: attempt
    });
  } catch (error) {
    console.error('Error tracking violation:', error);
    res.status(500).json({
      success: false,
      message: 'Error tracking violation',
      error: error.message
    });
  }
};

/**
 * Submit test attempt
 */
exports.submitAttempt = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const userId = req.user.id;

    const candidate = await CandidateProfile.findOne({ where: { userId } });
    const attempt = await TestAttempt.findByPk(attemptId, {
      where: { candidateId: candidate.id }
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: 'Test attempt not found'
      });
    }

    if (attempt.status !== 'in_progress') {
      return res.status(400).json({
        success: false,
        message: 'Test already submitted'
      });
    }

    // Calculate score
    const answers = await TestAnswer.findAll({ where: { attemptId } });
    const totalPoints = answers.reduce((sum, a) => sum + parseFloat(a.pointsEarned), 0);
    const maxPoints = answers.reduce((sum, a) => {
      return sum + (a.question ? a.question.points : 1);
    }, 0);

    const test = await Test.findByPk(attempt.testId);
    const score = maxPoints > 0 ? (totalPoints / maxPoints) * 100 : 0;
    const timeSpent = Math.floor((new Date() - attempt.startedAt) / 1000);

    await attempt.update({
      status: 'completed',
      submittedAt: new Date(),
      timeSpent,
      score: score.toFixed(2)
    });

    // Persist screening result for admin shortlist
    try {
      const jobId = test.jobId;
      const applicationId = attempt.applicationId;
      const candidateId = attempt.candidateId;

      if (applicationId) {
        const existing = await ScreeningResult.findOne({ where: { applicationId } });
        const resumeScoreVal = existing && existing.resumeScore != null ? parseFloat(existing.resumeScore) : null;
        const testScoreVal = parseFloat(score.toFixed(2));
        const overall = resumeScoreVal != null
          ? ((resumeScoreVal * 0.4) + (testScoreVal * 0.6)).toFixed(2)
          : testScoreVal.toFixed(2);
        const payload = {
          applicationId,
          candidateId,
          jobId,
          testScore: testScoreVal.toFixed(2),
          resumeScore: resumeScoreVal != null ? resumeScoreVal.toFixed(2) : null,
          overallScore: overall,
          isQualified: testScoreVal >= parseFloat(test.passingScore),
          status: 'screening',
          screeningDate: new Date()
        };
        if (existing) {
          await existing.update(payload);
        } else {
          await ScreeningResult.create(payload);
        }
      }
    } catch (e) {
      console.error('Failed to persist ScreeningResult:', e.message);
    }

    res.json({
      success: true,
      message: 'Test submitted successfully',
      data: {
        attempt,
        score: score.toFixed(2),
        passed: score >= test.passingScore
      }
    });
  } catch (error) {
    console.error('Error submitting attempt:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting attempt',
      error: error.message
    });
  }
};

/**
 * Get attempt details
 */
exports.getAttempt = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const userId = req.user.id;

    const attempt = await TestAttempt.findByPk(attemptId, {
      include: [{
        model: Test,
        as: 'test'
      }, {
        model: TestAnswer,
        as: 'answers',
        include: [{
          model: TestQuestion,
          as: 'question'
        }]
      }]
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: 'Attempt not found'
      });
    }

    // Verify access
    const candidate = await CandidateProfile.findOne({ where: { userId } });
    if (attempt.candidateId !== candidate.id && req.user.role !== 'admin' && req.user.role !== 'employer') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: attempt
    });
  } catch (error) {
    console.error('Error fetching attempt:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching attempt',
      error: error.message
    });
  }
};

