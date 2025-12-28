/**
 * Resume Match Score Calculator
 * Calculates how well a candidate's resume matches a job posting
 */

/**
 * Calculate resume match score between candidate's resume and job description
 * @param {Object} resumeParse - Parsed resume data from ResumeParse model
 * @param {Object} job - Job object with description, title, category, experienceLevel
 * @returns {Object} { score: number (0-100), breakdown: object, isEligible: boolean }
 */
function calculateResumeMatchScore(resumeParse, job) {
  try {
    // Validate inputs
    if (!resumeParse || !job) {
      console.error('❌ Invalid inputs to calculateResumeMatchScore:', {
        hasResumeParse: !!resumeParse,
        hasJob: !!job
      });
      return {
        score: 0,
        breakdown: {
          skills: 0,
          experience: 0,
          education: 0,
          keywords: 0
        },
        isEligible: false
      };
    }

    console.log('🎯 Starting resume match calculation for job:', job.title);
    console.log('📋 Resume Parse Data:', {
      hasExtractedSkills: !!resumeParse.extractedSkills,
      extractedSkillsType: typeof resumeParse.extractedSkills,
      extractedSkillsIsArray: Array.isArray(resumeParse.extractedSkills),
      extractedSkillsValue: resumeParse.extractedSkills,
      hasExtractedEducation: !!resumeParse.extractedEducation,
      hasExtractedExperience: !!resumeParse.extractedExperience,
      hasRawText: !!resumeParse.rawText
    });
    console.log('📋 Job Data:', {
      title: job.title,
      description: job.description ? job.description.substring(0, 150) : 'No description',
      category: job.category,
      experienceLevel: job.experienceLevel,
      minExperienceYears: job.minExperienceYears,
      experienceYears: job.experienceYears
    });

    const breakdown = {
      skills: 0,
      experience: 0,
      education: 0,
      keywords: 0
    };

    // 1. Skills Match (40% weight)
    try {
      // Normalize extractedSkills - handle both JSONB array and string formats
      let skillsData = resumeParse.extractedSkills;

      // Sequelize automatically parses JSONB, but check anyway
      if (typeof skillsData === 'string') {
        try {
          // Try to parse as JSON first (in case it's a JSON string)
          skillsData = JSON.parse(skillsData);
        } catch (e) {
          // If not JSON, treat as comma-separated string
          skillsData = skillsData.split(',').map(s => s.trim()).filter(s => s.length > 0);
        }
      }

      // If it's null or undefined, set to empty array
      if (!skillsData) {
        skillsData = [];
      }

      // Ensure it's an array
      if (!Array.isArray(skillsData)) {
        skillsData = [String(skillsData)];
      }

      console.log('🔧 Normalized skills data:', {
        type: typeof skillsData,
        isArray: Array.isArray(skillsData),
        length: skillsData.length,
        sample: skillsData.slice(0, 10)
      });

      breakdown.skills = calculateSkillsMatch(skillsData, job);
      console.log(`  ✅ Skills: ${breakdown.skills}%`);
    } catch (error) {
      console.error('❌ Error calculating skills match:', error.message);
      console.error('❌ Error stack:', error.stack);
      breakdown.skills = 0;
    }

    // 2. Experience Match (30% weight)
    try {
      // Normalize extractedExperience - handle JSONB format
      let experienceData = resumeParse.extractedExperience;
      if (typeof experienceData === 'string') {
        try {
          experienceData = JSON.parse(experienceData);
        } catch (e) {
          experienceData = [];
        }
      }
      breakdown.experience = calculateExperienceMatch(experienceData, job);
      console.log(`  ✅ Experience: ${breakdown.experience}%`);
    } catch (error) {
      console.error('❌ Error calculating experience match:', error.message);
      breakdown.experience = 0;
    }

    // 3. Education Match (15% weight)
    try {
      // Normalize extractedEducation - handle JSONB format
      let educationData = resumeParse.extractedEducation;

      console.log('🎓 [EDUCATION MATCH] Raw education data:', {
        type: typeof educationData,
        isArray: Array.isArray(educationData),
        value: educationData
      });

      if (typeof educationData === 'string') {
        try {
          educationData = JSON.parse(educationData);
        } catch (e) {
          educationData = [];
        }
      }

      // Ensure it's an array
      if (!Array.isArray(educationData)) {
        if (educationData) {
          educationData = [educationData];
        } else {
          educationData = [];
        }
      }

      console.log('🎓 [EDUCATION MATCH] Normalized education data:', {
        isArray: Array.isArray(educationData),
        length: educationData.length,
        data: educationData
      });

      breakdown.education = calculateEducationMatch(educationData, job);
      console.log(`  ✅ Education: ${breakdown.education}%`);
    } catch (error) {
      console.error('❌ Error calculating education match:', error.message);
      console.error('❌ Error stack:', error.stack);
      breakdown.education = 0;
    }

    // 4. Keywords Match (15% weight)
    try {
      breakdown.keywords = calculateKeywordsMatch(resumeParse.rawText, job);
      console.log(`  Keywords: ${breakdown.keywords}%`);
    } catch (error) {
      console.error('❌ Error calculating keywords match:', error.message);
      breakdown.keywords = 0;
    }

    // Calculate weighted total score
    const score = Math.round(
      (breakdown.skills * 0.40) +
      (breakdown.experience * 0.30) +
      (breakdown.education * 0.15) +
      (breakdown.keywords * 0.15)
    );

    // Eligible if score >= 80%
    const isEligible = score >= 80;

    console.log(`✅ Final Match Score: ${score}% (Eligible: ${isEligible})`);

    return {
      score,
      breakdown,
      isEligible
    };
  } catch (error) {
    console.error('❌ Critical error in calculateResumeMatchScore:', error);
    return {
      score: 0,
      breakdown: {
        skills: 0,
        experience: 0,
        education: 0,
        keywords: 0
      },
      isEligible: false
    };
  }
}

/**
 * Calculate skills match score
 * FIXED: Proper skill matching algorithm without arbitrary scores
 * Handles both string (comma-separated) and array formats
 */
function calculateSkillsMatch(extractedSkills, job) {
  // Normalize extractedSkills - handle both string and array formats
  let skillsArray = [];

  if (!extractedSkills) {
    console.warn('⚠️ No extracted skills found in resume');
    return 0;
  }

  // Convert string to array if needed
  if (typeof extractedSkills === 'string') {
    // Handle comma-separated string
    skillsArray = extractedSkills
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);
  } else if (Array.isArray(extractedSkills)) {
    skillsArray = extractedSkills.map(s => typeof s === 'string' ? s.trim() : String(s)).filter(s => s.length > 0);
  } else {
    console.warn('⚠️ Invalid extractedSkills format:', typeof extractedSkills);
    return 0;
  }

  if (skillsArray.length === 0) {
    console.warn('⚠️ No valid skills found after parsing');
    return 0;
  }

  // Extract skills from job description and title - include ALL job fields
  const jobText = `${job.title || ''} ${job.description || ''} ${job.category || ''} ${job.requiredSkills || ''} ${job.experienceLevel || ''} ${job.location || ''}`.toLowerCase();

  console.log('🔍 [SKILLS MATCH] Candidate has', skillsArray.length, 'skills:', skillsArray);
  console.log('📋 [SKILLS MATCH] Job text for skill extraction (first 300 chars):', jobText.substring(0, 300));
  console.log('📋 [SKILLS MATCH] Full job data:', {
    title: job.title,
    category: job.category,
    requiredSkills: job.requiredSkills,
    descriptionLength: job.description ? job.description.length : 0
  });

  // Comprehensive tech skills database (expanded)
  const techSkillsDatabase = [
    // Programming Languages
    'javascript', 'python', 'java', 'typescript', 'c++', 'c#', 'php', 'ruby',
    'go', 'rust', 'swift', 'kotlin', 'scala', 'r', 'perl', 'dart', 'elixir',

    // Frontend
    'react', 'vue', 'angular', 'nextjs', 'nuxt', 'svelte', 'jquery', 'redux',
    'html', 'css', 'sass', 'tailwind', 'bootstrap', 'webpack', 'vite',

    // Backend
    'node', 'nodejs', 'express', 'django', 'flask', 'fastapi', 'spring', 'laravel',
    'rails', 'asp.net', 'nest', 'graphql', 'rest', 'api', 'microservices',

    // Databases
    'sql', 'postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch', 'cassandra',
    'dynamodb', 'oracle', 'sqlite', 'mariadb', 'neo4j', 'firebase',

    // Cloud & DevOps
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'gitlab', 'github',
    'terraform', 'ansible', 'ci/cd', 'devops', 'linux', 'nginx', 'apache',

    // Testing
    'testing', 'junit', 'jest', 'mocha', 'pytest', 'selenium', 'cypress', 'puppeteer',
    'tdd', 'bdd', 'unit testing', 'integration testing',

    // Methodologies
    'agile', 'scrum', 'kanban', 'waterfall', 'lean', 'xp',

    // Other
    'git', 'machine learning', 'data science', 'ai', 'deep learning',
    'blockchain', 'iot', 'mobile', 'android', 'ios'
  ];

  // Step 1: Identify skills mentioned in job description
  let requiredSkillsInJob = [];

  // First, check if job has explicit required skills
  if (job.requiredSkills && Array.isArray(job.requiredSkills) && job.requiredSkills.length > 0) {
    requiredSkillsInJob = job.requiredSkills;
    console.log('🎯 Using explicit required skills from job:', requiredSkillsInJob);
  } else {
    // If not, try to extract from text using tech database
    techSkillsDatabase.forEach(skill => {
      if (jobText.includes(skill.toLowerCase())) {
        requiredSkillsInJob.push(skill);
      }
    });

    // Also extract any skills directly mentioned in candidate skills that appear in job
    const candidateSkillsLower = skillsArray.map(s => s.toLowerCase().trim());
    candidateSkillsLower.forEach(skill => {
      // Check if skill appears in job text
      if (jobText.includes(skill) && !requiredSkillsInJob.some(rs => rs.toLowerCase() === skill)) {
        requiredSkillsInJob.push(skill);
      }
    });

    // If STILL no skills found, use top keywords as proxy for skills (Dynamic Fallback)
    if (requiredSkillsInJob.length === 0) {
      console.log('⚠️ No specific skills found, using top keywords as required skills');
      const keywords = extractKeywords(jobText);
      requiredSkillsInJob = keywords.slice(0, 10); // Use top 10 keywords
    }
  }

  console.log('🎯 Job requires these skills:', requiredSkillsInJob);

  // If we absolutely can't find any requirements, give a default score based on candidate skill count
  if (requiredSkillsInJob.length === 0) {
    console.warn('⚠️ Could not extract required skills from job, using relevance scoring');
    // Count how many candidate skills are relevant tech skills
    let relevantCount = 0;
    candidateSkillsLower.forEach(skill => {
      if (techSkillsDatabase.some(ts => skill.includes(ts) || ts.includes(skill))) {
        relevantCount++;
      }
    });
    // Score based on number of relevant skills (max out at 10 skills = 100%)
    // If non-tech, just count total skills
    const score = relevantCount > 0 ? (relevantCount / 10) * 100 : Math.min((skillsArray.length / 5) * 100, 100);
    return Math.min(score, 100);
  }

  // Step 2: Match candidate skills against required skills
  let matchedSkills = 0;
  let partialMatches = 0;

  skillsArray.forEach(candidateSkill => {
    const candidateSkillLower = candidateSkill.toLowerCase().trim();

    // Check for exact or partial matches
    requiredSkillsInJob.forEach(requiredSkill => {
      const requiredSkillLower = requiredSkill.toLowerCase().trim();

      if (candidateSkillLower === requiredSkillLower) {
        matchedSkills += 1; // Exact match
      } else if (candidateSkillLower.includes(requiredSkillLower) ||
        requiredSkillLower.includes(candidateSkillLower)) {
        partialMatches += 0.5; // Partial match (e.g., "node" matches "nodejs")
      }
    });
  });

  const totalMatches = matchedSkills + partialMatches;
  console.log(`✅ Matched ${matchedSkills} skills exactly, ${partialMatches.toFixed(1)} partially out of ${requiredSkillsInJob.length} required`);

  // Calculate percentage based on how many required skills are matched
  const matchPercentage = requiredSkillsInJob.length > 0
    ? (totalMatches / requiredSkillsInJob.length) * 100
    : 0;

  // Cap at 100% but give bonus if they have MORE skills than required
  const bonusSkills = skillsArray.length - requiredSkillsInJob.length;
  const bonus = bonusSkills > 0 ? Math.min(bonusSkills * 2, 10) : 0;

  const finalScore = Math.min(Math.round(matchPercentage + bonus), 100);
  console.log(`📊 Skills Match Score: ${finalScore}% (${matchPercentage.toFixed(1)}% base + ${bonus}% bonus)`);

  return finalScore;
}

/**
 * Calculate experience match score
 * FIXED: No arbitrary scores, proper validation, handles edge cases
 */
function calculateExperienceMatch(extractedExperience, job) {
  try {
    // SAFETY: Validate inputs first
    if (!job) {
      console.warn('⚠️ No job data provided to experience matcher');
      return 0;
    }

    // Extract experience years from resume (default to 0 if missing)
    let resumeExp = 0;
    if (extractedExperience && Array.isArray(extractedExperience) && extractedExperience.length > 0) {
      extractedExperience.forEach(exp => {
        if (exp.duration) {
          // Try to extract years from duration string (e.g., "2 years", "2019-2021")
          const yearMatch = exp.duration.match(/(\d+)\s*(year|yr)/i);
          if (yearMatch) {
            resumeExp += parseInt(yearMatch[1]) || 0;
          }
        }
      });
    }

    // Extract job requirements (with safe defaults)
    // Try multiple fields for experience requirement
    let minExperienceRequired = parseInt(job.minExperienceYears) || 0;
    let idealExperienceYears = parseInt(job.experienceYears) || 0;

    // If not in dedicated fields, try to extract from description
    if (minExperienceRequired === 0 && job.description) {
      const descMatch = job.description.match(/(\d+)\s*(?:year|yr|years|yrs)/i);
      if (descMatch) {
        minExperienceRequired = parseInt(descMatch[1]) || 0;
        idealExperienceYears = minExperienceRequired + 2;
      }
    }

    // If still 0, set default based on experience level
    if (minExperienceRequired === 0) {
      const expLevel = (job.experienceLevel || '').toLowerCase();
      if (expLevel.includes('senior') || expLevel.includes('lead') || expLevel.includes('manager')) {
        minExperienceRequired = 5;
        idealExperienceYears = 8;
      } else if (expLevel.includes('mid') || expLevel.includes('middle')) {
        minExperienceRequired = 2;
        idealExperienceYears = 5;
      } else if (expLevel.includes('junior') || expLevel.includes('entry') || expLevel.includes('intern')) {
        minExperienceRequired = 0;
        idealExperienceYears = 2;
      }
    }

    if (idealExperienceYears === 0) {
      idealExperienceYears = minExperienceRequired + 3;
    }

    console.log(`💼 [EXPERIENCE MATCH] Candidate has ${resumeExp} years, job needs ${minExperienceRequired}-${idealExperienceYears}`);
    console.log(`💼 [EXPERIENCE MATCH] Job experience level: ${job.experienceLevel}`);

    // If job doesn't require experience, candidate gets full points
    if (minExperienceRequired === 0 && idealExperienceYears === 0) {
      return 100;
    }

    // If candidate has less than minimum required
    if (resumeExp < minExperienceRequired) {
      if (minExperienceRequired > 0) {
        // Give partial credit proportional to how close they are (max 50% if below minimum)
        return Math.round((resumeExp / minExperienceRequired) * 50);
      }
      return 0;
    }

    // If candidate meets minimum requirement
    if (resumeExp >= minExperienceRequired) {
      // If they have ideal or more experience, give full score
      if (resumeExp >= idealExperienceYears) {
        return 100;
      }

      // If they have between minimum and ideal, calculate proportionally
      const experienceRange = idealExperienceYears - minExperienceRequired;
      if (experienceRange > 0) {
        const additionalExperience = resumeExp - minExperienceRequired;
        const scoreAboveMinimum = (additionalExperience / experienceRange) * 50;
        return Math.round(50 + scoreAboveMinimum); // Score from 50-100
      }

      // Edge case: min and ideal are the same, and candidate meets it
      return 100;
    }

    return 0;
  } catch (error) {
    console.error('❌ Error calculating experience match:', error.message);
    return 0;
  }
}

/**
 * Calculate education match score
 * FIXED: No arbitrary scores, proper validation, handles edge cases
 */
function calculateEducationMatch(extractedEducation, job) {
  try {
    // SAFETY: Validate inputs first
    if (!job) {
      console.warn('⚠️ No job data provided to education matcher');
      return 0;
    }

    // If no education data, return 0 (not arbitrary 50)
    if (!extractedEducation || !Array.isArray(extractedEducation) || extractedEducation.length === 0) {
      console.warn('⚠️ No education data found in resume');
      return 0;
    }

    const jobDescription = (job.description || '').toLowerCase();
    const jobCategory = (job.category || '').toLowerCase();
    const jobTitle = (job.title || '').toLowerCase();
    const requiredEducation = (job.requiredEducation || '').toLowerCase();

    console.log('🎓 [EDUCATION MATCH] Job required education:', requiredEducation || 'Not specified');

    // Determine required education level - FIRST check requiredEducation field, then description
    let requiredLevel = 0; // 0=none, 1=bachelor, 2=master, 3=phd

    // Check requiredEducation field first (most reliable)
    if (requiredEducation) {
      if (requiredEducation.includes('phd') || requiredEducation.includes('doctorate')) {
        requiredLevel = 3;
      } else if (requiredEducation.includes('master')) {
        requiredLevel = 2;
      } else if (requiredEducation.includes('bachelor') || requiredEducation.includes('degree')) {
        requiredLevel = 1;
      } else if (requiredEducation.includes('associate')) {
        requiredLevel = 0.5; // Associate degree
      } else if (requiredEducation.includes('high school') || requiredEducation.includes('no requirement')) {
        requiredLevel = 0;
      }
    }

    // If not found in requiredEducation field, check description
    if (requiredLevel === 0 && jobDescription) {
      // Check for "preferred" vs "required" context is hard with regex, 
      // but we can check if "degree" is mentioned at all.

      if (jobDescription.includes('phd') || jobDescription.includes('doctorate')) {
        requiredLevel = 3;
      } else if (jobDescription.includes('master') || jobDescription.includes('msc') || jobDescription.includes('mba')) {
        // If it says "Master's preferred", we might want to treat it as Level 1 (Bachelor) required, Level 2 preferred.
        // For now, let's stick to Level 2 but be lenient in scoring.
        requiredLevel = 2;
      } else if (jobDescription.includes('bachelor') || jobDescription.includes('bsc') || jobDescription.includes('degree')) {
        requiredLevel = 1;
      }
    }

    // Determine candidate's highest education level
    let candidateLevel = 0;
    let relevantField = false;

    extractedEducation.forEach(edu => {
      const degree = (edu.degree || '').toLowerCase();
      const field = (edu.field || '').toLowerCase();

      // Determine degree level
      let degreeLevel = 0;
      if (degree.includes('phd') || degree.includes('doctorate')) {
        degreeLevel = 3;
      } else if (degree.includes('master') || degree.includes('msc') || degree.includes('mba')) {
        degreeLevel = 2;
      } else if (degree.includes('bachelor') || degree.includes('bsc') || degree.includes('bs')) {
        degreeLevel = 1;
      }

      // Track highest degree
      if (degreeLevel > candidateLevel) {
        candidateLevel = degreeLevel;
      }

      // Check field relevance
      if (field) {
        if (jobCategory.includes(field) || jobDescription.includes(field) || jobTitle.includes(field)) {
          relevantField = true;
        }
      }
    });

    console.log(`🎓 Education: Candidate has level ${candidateLevel}, job requires level ${requiredLevel}, relevant field: ${relevantField}`);

    // If no specific education requirement, give base score
    if (requiredLevel === 0) {
      // Having any education is a plus
      return candidateLevel > 0 ? 80 : 0;
    }

    // Calculate score based on education level match
    let score = 0;

    if (candidateLevel >= requiredLevel) {
      // Meets or exceeds requirement
      score = 70; // Base for meeting requirement
      // Bonus for exceeding requirement
      if (candidateLevel > requiredLevel) {
        score += (candidateLevel - requiredLevel) * 10;
      }
    } else if (candidateLevel > 0) {
      // Has some education but below requirement
      score = (candidateLevel / requiredLevel) * 60; // Max 60% if below requirement
    } else {
      // No education when required
      score = 0;
    }

    // Bonus for relevant field (up to 30%)
    if (relevantField) {
      score += 30;
    }

    return Math.min(Math.round(score), 100);
  } catch (error) {
    console.error('❌ Error calculating education match:', error.message);
    return 0;
  }
}

/**
 * Calculate keywords match score
 * FIXED: No arbitrary scores, proper validation, handles edge cases
 */
function calculateKeywordsMatch(rawText, job) {
  try {
    // SAFETY: Validate inputs first
    if (!job) {
      console.warn('⚠️ No job data provided to keywords matcher');
      return 0;
    }

    // If no resume text, return 0 (not arbitrary 40)
    if (!rawText) {
      console.warn('⚠️ No resume text found');
      return 0;
    }

    const resumeText = rawText.toLowerCase();
    const jobTitle = (job.title || '').toLowerCase();
    const jobDescription = (job.description || '').toLowerCase();
    const jobText = `${jobTitle} ${jobDescription}`;

    // Extract important keywords from job
    const keywords = extractKeywords(jobText);

    console.log(`🔑 Keywords: Found ${keywords.length} important keywords in job description`);

    // If no keywords extracted, can't match
    if (keywords.length === 0) {
      console.warn('⚠️ No keywords extracted from job description');
      return 0;
    }

    // Count how many keywords appear in resume
    let matchCount = 0;
    keywords.forEach(keyword => {
      if (resumeText.includes(keyword)) {
        matchCount++;
      }
    });

    console.log(`✅ Keywords: Matched ${matchCount} out of ${keywords.length} keywords`);

    // Calculate percentage (no arbitrary base scores)
    const matchPercentage = (matchCount / keywords.length) * 100;

    return Math.min(Math.round(matchPercentage), 100);
  } catch (error) {
    console.error('❌ Error calculating keywords match:', error.message);
    return 0;
  }
}

/**
 * Extract important keywords from text
 */
function extractKeywords(text) {
  // Remove common words
  const stopWords = ['the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'but', 'in', 'with', 'to', 'for', 'of', 'as', 'by', 'from'];

  // Split into words and filter
  const words = text
    .match(/\b[a-z]+\b/g) || []
      .filter(word => word.length > 3 && !stopWords.includes(word));

  // Count frequency
  const frequency = {};
  words.forEach(word => {
    frequency[word] = (frequency[word] || 0) + 1;
  });

  // Get top keywords (appearing more than once)
  const keywords = Object.keys(frequency)
    .filter(word => frequency[word] > 1)
    .sort((a, b) => frequency[b] - frequency[a])
    .slice(0, 20); // Top 20 keywords

  return keywords;
}

module.exports = {
  calculateResumeMatchScore
};
