const { Test, TestQuestion, EmployerProfile, Job, CandidateProfile } = require('../models');

const callOpenAI = async (category, numQuestions) => {
  try {
    if (!process.env.OPENAI_API_KEY) return null;
    const prompt = `Generate ${numQuestions} multiple choice questions for ${category}. Return JSON with fields: question, options (array of 4), correctAnswer, points (1-5).`;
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
    const content = data.choices?.[0]?.message?.content;
    const json = JSON.parse(content);
    if (Array.isArray(json)) return json;
    if (Array.isArray(json.questions)) return json.questions;
    return null;
  } catch (e) {
    return null;
  }
};

const fallbackQuestions = (category, n) => {
  const base = [
    {
      question: `Which statement about ${category} is TRUE?`,
      options: ['It is a runtime', 'It is a library', 'It is a pattern', 'It is a protocol'],
      correctAnswer: 'It is a library',
      points: 2
    },
    {
      question: `Choose the best practice in ${category}.`,
      options: ['No tests', 'Global state everywhere', 'Use linting', 'Ignore errors'],
      correctAnswer: 'Use linting',
      points: 2
    },
    {
      question: `Identify a common tool used in ${category}.`,
      options: ['Photoshop', 'npm', 'SQLite', 'Kubernetes'],
      correctAnswer: 'npm',
      points: 2
    },
    {
      question: `What is the primary language often used in ${category}?`,
      options: ['Ruby', 'JavaScript', 'Haskell', 'COBOL'],
      correctAnswer: 'JavaScript',
      points: 2
    },
    {
      question: `Which option best describes a unit test?`,
      options: ['UI mockup', 'Database index', 'Small, isolated test', 'Deployment script'],
      correctAnswer: 'Small, isolated test',
      points: 2
    }
  ];
  return base.slice(0, n);
};

exports.start = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;
    const { category = 'Frontend', jobId, numQuestions = 5, passingScore = 80 } = req.body;

    if (req.user.role !== 'candidate') {
      return res.status(403).json({ success: false, message: 'Only candidates can start AI tests' });
    }

    const candidate = await CandidateProfile.findOne({ where: { userId } });
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate profile not found' });
    }

    if (!jobId) {
      return res.status(400).json({ success: false, message: 'jobId is required' });
    }
    const job = await Job.findByPk(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Create test header
    let defaultPassing = passingScore;
    let defaultTime = 30;
    try {
      const { CategoryConfig } = require('../models');
      const cfg = await CategoryConfig.findOne({ where: { category } });
      if (cfg && cfg.isActive) {
        defaultPassing = cfg.passingScore || defaultPassing;
        defaultTime = cfg.timeLimit || defaultTime;
      }
    } catch {}

    const test = await Test.create({
      jobId,
      type: 'theory',
      title: `AI Generated Test - ${category}`,
      description: `Auto-generated questions for ${category}`,
      passingScore: defaultPassing,
      timeLimit: defaultTime,
      isActive: true
    });

    // Generate questions (OpenAI or fallback)
    let questions = await callOpenAI(category, numQuestions);
    if (!questions) questions = fallbackQuestions(category, numQuestions);

    let order = 1;
    for (const q of questions) {
      await TestQuestion.create({
        testId: test.id,
        questionType: 'multiple_choice',
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        points: q.points || 1,
        order: order++,
        category,
        difficultyLevel: 'medium'
      });
    }

    res.status(201).json({ success: true, message: 'AI test created', data: { testId: test.id } });
  } catch (error) {
    console.error('Error starting AI test:', error);
    res.status(500).json({ success: false, message: 'Error starting AI test' });
  }
};
