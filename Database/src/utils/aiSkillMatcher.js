/**
 * AI-Powered Skill Matcher using OpenAI GPT-4
 * Provides intelligent resume matching with detailed analysis
 */

const OpenAI = require('openai');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'your-api-key-here'
});

/**
 * Calculate AI-powered resume match score
 * @param {Object} resumeParse - Parsed resume data
 * @param {Object} job - Job posting data
 * @returns {Promise<Object>} Match score with detailed breakdown
 */
async function calculateAIMatchScore(resumeParse, job) {
  try {
    // Validate inputs
    if (!resumeParse || !job) {
      console.warn('⚠️ Missing resume or job data, returning default score');
      return getDefaultScore();
    }

    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your-api-key-here') {
      console.warn('⚠️ OpenAI API key not configured, falling back to basic matching');
      return fallbackToBasicMatching(resumeParse, job);
    }

    // Prepare candidate profile
    const candidateProfile = {
      skills: resumeParse.extractedSkills || [],
      experience: resumeParse.extractedExperience || [],
      education: resumeParse.extractedEducation || [],
      certifications: resumeParse.extractedCertifications || [],
      rawText: resumeParse.rawText || ''
    };

    // Prepare job requirements
    const jobRequirements = {
      title: job.title,
      description: job.description,
      category: job.category,
      experienceLevel: job.experienceLevel,
      location: job.location,
      type: job.type
    };

    // Create AI prompt for analysis
    const prompt = createMatchingPrompt(candidateProfile, jobRequirements);

    // Call OpenAI GPT-4 for analysis
    console.log('🤖 Calling OpenAI GPT-4 for resume analysis...');
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert HR professional and technical recruiter with deep knowledge of skill matching and candidate assessment. Provide objective, detailed analysis of candidate-job fit.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3, // Lower temperature for more consistent results
      max_tokens: 1500,
      response_format: { type: 'json_object' }
    });

    // Parse AI response
    const aiResponse = JSON.parse(completion.choices[0].message.content);
    console.log('✅ AI analysis completed');

    // Structure the response
    return {
      score: Math.min(Math.max(aiResponse.overallScore || 0, 0), 100),
      isEligible: (aiResponse.overallScore || 0) >= 80,
      breakdown: {
        skills: aiResponse.skillsScore || 0,
        experience: aiResponse.experienceScore || 0,
        education: aiResponse.educationScore || 0,
        keywords: aiResponse.keywordsScore || 0
      },
      analysis: {
        matchingSkills: aiResponse.matchingSkills || [],
        missingSkills: aiResponse.missingSkills || [],
        strengths: aiResponse.strengths || [],
        concerns: aiResponse.concerns || [],
        recommendation: aiResponse.recommendation || 'No recommendation available'
      },
      aiGenerated: true
    };

  } catch (error) {
    console.error('❌ Error in AI skill matching:', error.message);

    // If AI fails, fallback to basic matching
    console.warn('⚠️ Falling back to basic keyword matching');
    return fallbackToBasicMatching(resumeParse, job);
  }
}

/**
 * Create detailed prompt for GPT-4 analysis
 */
function createMatchingPrompt(candidateProfile, jobRequirements) {
  return `
Analyze the following candidate profile against the job requirements and provide a detailed skill match analysis.

**Candidate Profile:**
- Skills: ${JSON.stringify(candidateProfile.skills)}
- Experience: ${JSON.stringify(candidateProfile.experience)}
- Education: ${JSON.stringify(candidateProfile.education)}
- Certifications: ${JSON.stringify(candidateProfile.certifications)}
- Raw Text Summary: ${candidateProfile.rawText ? candidateProfile.rawText.substring(0, 1000) : 'Not available'}

**Job Requirements:**
- Job Title: ${jobRequirements.title}
- Description: ${jobRequirements.description}
- Category: ${jobRequirements.category || 'Not specified'}
- Experience Level: ${jobRequirements.experienceLevel || 'Not specified'}
- Type: ${jobRequirements.type}

**Analysis Required:**
Provide a comprehensive match analysis in JSON format with the following structure:

{
  "overallScore": <number 0-100>,
  "skillsScore": <number 0-100>,
  "experienceScore": <number 0-100>,
  "educationScore": <number 0-100>,
  "keywordsScore": <number 0-100>,
  "matchingSkills": ["skill1", "skill2", ...],
  "missingSkills": ["skill1", "skill2", ...],
  "strengths": ["strength1", "strength2", ...],
  "concerns": ["concern1", "concern2", ...],
  "recommendation": "<detailed recommendation string>",
  "reasoning": "<brief explanation of the overall score>"
}

**Scoring Guidelines:**
1. **Skills Score (40% weight):** 
   - Identify REQUIRED skills vs PREFERRED skills in the job description.
   - High score if all REQUIRED skills are present.
   - Bonus for PREFERRED skills.
   - Do not penalize heavily for missing minor/irrelevant skills.

2. **Experience Score (30% weight):** 
   - Evaluate years of experience vs required years.
   - Evaluate RELEVANCE of experience (e.g. "Senior" role requires senior experience).
   - If job description doesn't specify years, use the Experience Level (Junior=0-2, Mid=2-5, Senior=5+) as a guide.

3. **Education Score (15% weight):** 
   - Match degree level (Bachelor, Master, etc.).
   - Match field of study (CS, Marketing, etc.).
   - If "Preferred" is used, do not treat as mandatory.

4. **Keywords Score (15% weight):** 
   - Analyze how well the resume language aligns with the job description language.

**Overall Score Calculation:**
- 90-100: Exceptional fit, candidate exceeds requirements
- 80-89: Strong fit, candidate meets all key requirements
- 70-79: Good fit, candidate meets most requirements with minor gaps
- 60-69: Fair fit, candidate has potential but significant gaps exist
- Below 60: Poor fit, candidate lacks critical requirements

**Important:**
- Be objective and specific.
- If the candidate has the exact title and skills, score high (>80).
- If the candidate is overqualified, do not penalize (score high).
- Return ONLY valid JSON, no additional text.

Return the JSON analysis now:`;
}

/**
 * Fallback to basic keyword matching if AI is unavailable
 */
function fallbackToBasicMatching(resumeParse, job) {
  const { calculateResumeMatchScore } = require('./resumeMatchCalculator');
  const basicResult = calculateResumeMatchScore(resumeParse, job);

  return {
    ...basicResult,
    analysis: {
      matchingSkills: [],
      missingSkills: [],
      strengths: ['Resume processed successfully'],
      concerns: ['AI analysis unavailable, using basic matching'],
      recommendation: 'Basic keyword matching used. For detailed analysis, configure OpenAI API key.'
    },
    aiGenerated: false
  };
}

/**
 * Get default score when data is missing
 */
function getDefaultScore() {
  return {
    score: 0,
    isEligible: false,
    breakdown: {
      skills: 0,
      experience: 0,
      education: 0,
      keywords: 0
    },
    analysis: {
      matchingSkills: [],
      missingSkills: [],
      strengths: [],
      concerns: ['Incomplete resume data'],
      recommendation: 'Please upload a complete resume for accurate matching.'
    },
    aiGenerated: false
  };
}

/**
 * Calculate match score with retry logic
 */
async function calculateMatchScoreWithRetry(resumeParse, job, maxRetries = 2) {
  let lastError = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await calculateAIMatchScore(resumeParse, job);
      return result;
    } catch (error) {
      lastError = error;
      console.error(`❌ Attempt ${attempt} failed:`, error.message);

      if (attempt < maxRetries) {
        console.log(`🔄 Retrying... (${attempt}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt)); // Exponential backoff
      }
    }
  }

  // All retries failed, use fallback
  console.error('❌ All AI attempts failed:', lastError.message);
  return fallbackToBasicMatching(resumeParse, job);
}

module.exports = {
  calculateAIMatchScore,
  calculateMatchScoreWithRetry
};
