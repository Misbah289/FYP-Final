/**
 * Test Question Controller
 * Handles test question management
 */
const { TestQuestion, Test, Job, EmployerProfile } = require('../models');

/**
 * Add question to test
 */
exports.addQuestion = async (req, res) => {
  try {
    const { testId } = req.params;
    const userId = req.user.id;
    const { questionType, question, options, correctAnswer, points, timeLimit, order } = req.body;

    // Verify user owns the test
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

    const testQuestion = await TestQuestion.create({
      testId,
      questionType,
      question,
      options: options || null,
      correctAnswer,
      points: points || 1,
      timeLimit,
      order: order || 0
    });

    res.status(201).json({
      success: true,
      message: 'Question added successfully',
      data: testQuestion
    });
  } catch (error) {
    console.error('Error adding question:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding question',
      error: error.message
    });
  }
};

/**
 * Update question
 */
exports.updateQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    const userId = req.user.id;
    const updates = req.body;

    const question = await TestQuestion.findByPk(questionId, {
      include: [{
        model: Test,
        as: 'test',
        include: [{
          model: Job,
          as: 'job',
          include: [{
            model: EmployerProfile,
            as: 'employer',
            where: { userId }
          }]
        }]
      }]
    });

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found or access denied'
      });
    }

    await question.update(updates);

    res.json({
      success: true,
      message: 'Question updated successfully',
      data: question
    });
  } catch (error) {
    console.error('Error updating question:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating question',
      error: error.message
    });
  }
};

/**
 * Delete question
 */
exports.deleteQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    const userId = req.user.id;

    const question = await TestQuestion.findByPk(questionId, {
      include: [{
        model: Test,
        as: 'test',
        include: [{
          model: Job,
          as: 'job',
          include: [{
            model: EmployerProfile,
            as: 'employer',
            where: { userId }
          }]
        }]
      }]
    });

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found or access denied'
      });
    }

    await question.destroy();

    res.json({
      success: true,
      message: 'Question deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting question:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting question',
      error: error.message
    });
  }
};

/**
 * Get all questions for a test
 */
exports.getTestQuestions = async (req, res) => {
  try {
    const { testId } = req.params;

    const questions = await TestQuestion.findAll({
      where: { testId },
      order: [['order', 'ASC']]
    });

    // Hide correct answers for candidates
    if (req.user.role === 'candidate') {
      questions.forEach(q => {
        q.correctAnswer = undefined;
      });
    }

    res.json({
      success: true,
      data: questions
    });
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching questions',
      error: error.message
    });
  }
};

