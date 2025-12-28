const { TestAttempt, TestAnswer, Test, TestQuestion, CandidateProfile, SkillScore } = require('../models');

const scoreWithOpenAI = async ({ jobCategory, questionText, candidateAnswer, reference }) => {
  try {
    if (!process.env.OPENAI_API_KEY) return { score: null, feedback: null };
    const prompt = `Evaluate this answer for a ${jobCategory} position.\nQuestion: ${questionText}\nCandidate's Answer: ${candidateAnswer}\nReference Solution: ${reference}\nProvide score (0-100) and feedback as JSON { score, feedback }`;
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: 'You are an assistant that outputs strict JSON only.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.2
      })
    });
    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || '';
    const json = JSON.parse(text);
    const score = typeof json.score === 'number' ? Math.max(0, Math.min(100, json.score)) : null;
    const feedback = typeof json.feedback === 'string' ? json.feedback : null;
    return { score, feedback };
  } catch {
    return { score: null, feedback: null };
  }
};

exports.submit = async (req, res) => {
  try {
    const { session_id, question_id, answer, job_category } = req.body;
    const userId = req.user.id;

    const candidate = await CandidateProfile.findOne({ where: { userId } });
    if (!candidate) return res.status(404).json({ success: false, message: 'Candidate profile not found' });

    const attempt = await TestAttempt.findByPk(session_id);
    if (!attempt || attempt.candidateId !== candidate.id || attempt.status !== 'in_progress') {
      return res.status(404).json({ success: false, message: 'Test session not found or closed' });
    }

    const test = await Test.findByPk(attempt.testId);
    // Expiration check
    if (test?.timeLimit && attempt.startedAt) {
      const elapsedSec = Math.floor((Date.now() - new Date(attempt.startedAt).getTime()) / 1000);
      const limitSec = (parseInt(test.timeLimit, 10) || 0) * 60;
      if (limitSec > 0 && elapsedSec > limitSec) {
        await attempt.update({ status: 'expired', submittedAt: new Date(), timeSpent: elapsedSec });
        return res.status(403).json({ success: false, message: 'Test expired due to time limit' });
      }
    }

    const question = await TestQuestion.findByPk(question_id);
    if (!question || question.testId !== attempt.testId) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    let isCorrect = null;
    let pointsEarned = 0;
    let feedback = null;
    const weight = (question.questionType === 'coding') ? 1.5 : (question.questionType === 'essay' ? 1.25 : 1.0);

    if (question.questionType === 'multiple_choice' || question.questionType === 'true_false') {
      isCorrect = (String(answer).trim().toLowerCase() === String(question.correctAnswer).trim().toLowerCase());
      pointsEarned = isCorrect ? (question.points * weight) : 0;
    } else {
      const { score, feedback: fb } = await scoreWithOpenAI({
        jobCategory: job_category || 'General',
        questionText: question.question,
        candidateAnswer: String(answer || ''),
        reference: String(question.correctAnswer || '')
      });
      feedback = fb;
      if (typeof score === 'number') {
        pointsEarned = Math.round((score / 100) * (question.points * weight) * 100) / 100;
        isCorrect = score >= 70;
      } else {
        isCorrect = false;
        pointsEarned = 0;
      }
    }

    let testAnswer = await TestAnswer.findOne({ where: { attemptId: attempt.id, questionId: question.id } });
    if (testAnswer) {
      await testAnswer.update({ answer, isCorrect, pointsEarned, answeredAt: new Date() });
    } else {
      testAnswer = await TestAnswer.create({ attemptId: attempt.id, questionId: question.id, answer, isCorrect, pointsEarned, answeredAt: new Date() });
      await attempt.increment('answeredQuestions');
      if (isCorrect) await attempt.increment('correctAnswers');
    }

    const questions = await TestQuestion.findAll({ where: { testId: attempt.testId }, order: [['order', 'ASC'], ['id', 'ASC']] });
    const answeredIds = new Set((await TestAnswer.findAll({ where: { attemptId: attempt.id }, attributes: ['questionId'] })).map(a => a.questionId));
    const next = questions.find(q => !answeredIds.has(q.id));

    res.json({
      success: true,
      score_for_question: pointsEarned,
      feedback: feedback || (isCorrect ? 'Correct' : 'Not correct'),
      next_question: next ? {
        id: next.id,
        question_type: next.questionType,
        question_text: next.question,
        options: next.options || null,
        difficulty_level: null
      } : null,
      test_complete: !next
    });
  } catch (error) {
    console.error('Error in submit:', error);
    res.status(500).json({ success: false, message: 'Error submitting answer' });
  }
};

exports.results = async (req, res) => {
  try {
    const { session_id } = req.params;
    const attempt = await TestAttempt.findByPk(session_id);
    if (!attempt) return res.status(404).json({ success: false, message: 'Session not found' });
    const test = await Test.findByPk(attempt.testId);
    const questions = await TestQuestion.findAll({ where: { testId: attempt.testId } });
    const answers = await TestAnswer.findAll({ where: { attemptId: attempt.id } });
    const qMap = new Map(questions.map(q => [q.id, q]));
    const totalPoints = questions.reduce((sum, q) => {
      const weight = (q.questionType === 'coding') ? 1.5 : (q.questionType === 'essay' ? 1.25 : 1.0);
      return sum + ((q.points || 0) * weight);
    }, 0);
    const earned = answers.reduce((sum, a) => sum + parseFloat(a.pointsEarned || 0), 0);
    const percentage = totalPoints > 0 ? Math.round((earned / totalPoints) * 10000) / 100 : 0;
    const passed = percentage >= parseFloat(test.passingScore || 70);
    // Skill breakdown by question category
    const perCategoryTotals = {};
    const perCategoryEarned = {};
    for (const q of questions) {
      const key = q.category || 'General';
      const w = (q.questionType === 'coding') ? 1.5 : (q.questionType === 'essay' ? 1.25 : 1.0);
      perCategoryTotals[key] = (perCategoryTotals[key] || 0) + ((q.points || 0) * w);
    }
    for (const a of answers) {
      const q = qMap.get(a.questionId);
      if (!q) continue;
      const key = q.category || 'General';
      perCategoryEarned[key] = (perCategoryEarned[key] || 0) + parseFloat(a.pointsEarned || 0);
    }
    const breakdown = Object.keys(perCategoryTotals).map(k => {
      const tot = perCategoryTotals[k] || 0;
      const earn = perCategoryEarned[k] || 0;
      const pct = tot > 0 ? Math.round((earn / tot) * 10000) / 100 : 0;
      return { skill: k, score: pct };
    });

    // Persist SkillScore
    try {
      const candidateId = attempt.candidateId;
      for (const item of breakdown) {
        await SkillScore.create({
          candidateId,
          skillName: item.skill,
          scorePercentage: item.score,
          testDate: new Date(),
          attemptNumber: null
        });
      }
    } catch {}

    await attempt.update({ status: 'completed', submittedAt: new Date(), score: percentage, timeSpent: attempt.timeSpent || null });
    res.json({ success: true, total_score: percentage, percentage: `${percentage}%`, passed, skill_breakdown: breakdown });
  } catch (error) {
    console.error('Error in results:', error);
    res.status(500).json({ success: false, message: 'Error fetching results' });
  }
};

exports.retry = async (req, res) => {
  try {
    // Simply signal client to start a new test by calling /api/test/start again
    res.json({ success: true, message: 'Retry available. Start a new test.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error initiating retry' });
  }
};
