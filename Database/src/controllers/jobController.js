// src/controllers/jobController.js
const { Job, EmployerProfile, CandidateProfile, Application, ScreeningResult, ResumeParse } = require('../models');
const { calculateResumeMatchScore } = require('../utils/resumeMatchCalculator');
const { calculateMatchScoreWithRetry } = require('../utils/aiSkillMatcher');

// Create a new job posting (employer only)
exports.createJob = async (req, res) => {
  try {
    const { title, description, location, salary, type, category, experienceLevel, requiredEducation, applicationDeadline } = req.body;
    const userId = req.user.userId;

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
      salaryRange: salary,
      type,
      category,
      experienceLevel,
      requiredEducation,
      applicationDeadline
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

exports.applyToJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { coverLetter, education } = req.body; // Receive education from form
    const userId = req.user.userId;

    console.log('📋 [JOB APPLICATION] Form data received:', {
      hasEducation: !!education,
      education: education
    });

    const job = await Job.findByPk(jobId);
    if (!job || job.status !== 'active') {
      return res.status(404).json({ success: false, message: 'Job not found or closed.' });
    }

    console.log('📋 [JOB APPLICATION] Job Details:', {
      id: job.id,
      title: job.title,
      description: job.description ? job.description.substring(0, 200) : 'No description',
      category: job.category,
      experienceLevel: job.experienceLevel,
      minExperienceYears: job.minExperienceYears,
      experienceYears: job.experienceYears,
      requiredSkills: job.requiredSkills
    });

    const candidate = await CandidateProfile.findOne({ where: { userId } });
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate profile not found.' });
    }

    console.log('👤 [JOB APPLICATION] Candidate Profile:', {
      candidateId: candidate.id,
      userId: userId
    });

    let application = await Application.findOne({ where: { jobId: job.id, candidateId: candidate.id } });
    if (!application) {
      application = await Application.create({
        jobId: job.id,
        candidateId: candidate.id,
        status: 'pending',
        coverLetter: coverLetter || null
      });
      console.log('✅ [JOB APPLICATION] New application created:', application.id);
    } else {
      await application.update({ coverLetter: coverLetter || application.coverLetter });
      console.log('✅ [JOB APPLICATION] Existing application updated:', application.id);
    }

    const latestParse = await ResumeParse.findOne({
      where: { candidateId: candidate.id },
      order: [['parsedAt', 'DESC']]
    });

    if (!latestParse) {
      console.warn('⚠️ [JOB APPLICATION] No resume parse found for candidate');
    } else {
      console.log('📄 [JOB APPLICATION] Latest Resume Parse Found:', {
        parseId: latestParse.id,
        parseStatus: latestParse.parseStatus,
        hasExtractedSkills: !!latestParse.extractedSkills,
        hasExtractedEducation: !!latestParse.extractedEducation,
        hasExtractedExperience: !!latestParse.extractedExperience,
        hasRawText: !!latestParse.rawText
      });
    }

    let resumeScore = null;
    let matchScore = 0;
    let isEligibleForTest = false;
    let matchBreakdown = null;
    let matchAnalysis = null;
    let aiGenerated = false;

    // ------------------------------------------------------------------
    // NEW LOGIC: Use Form Data for Scoring (User Override)
    // ------------------------------------------------------------------

    // 1. Get data from form (req.body)
    // Note: 'education' is already extracted above
    const { skills, experience } = req.body;

    console.log('📝 [JOB APPLICATION] Using Form Data for Scoring:', {
      skills: skills,
      experience: experience,
      education: education
    });

    // 2. Construct "Virtual" Resume Parse from Form Data
    // This ensures the user's edits in the form are what counts for the score
    const resumeParseForMatching = {
      // Use form data if available, otherwise fallback to parsed data (if any)
      extractedSkills: skills ? skills.split(',').map(s => s.trim()) : (latestParse?.extractedSkills || []),
      extractedExperience: experience ? [{ title: "Experience from Form", duration: experience + " years" }] : (latestParse?.extractedExperience || []),
      extractedEducation: education ? [{ degree: education }] : (latestParse?.extractedEducation || []),
      rawText: latestParse?.rawText || '' // Keep raw text for keyword matching if needed
    };

    console.log('🤖 [JOB APPLICATION] Virtual Resume Constructed:', JSON.stringify(resumeParseForMatching, null, 2));

    if (resumeParseForMatching) {
      console.log('🤖 [JOB APPLICATION] Starting resume matching for job:', job.title);

      const matchResult = await calculateMatchScoreWithRetry(resumeParseForMatching, job);

      matchScore = matchResult.score;
      isEligibleForTest = matchResult.isEligible;
      matchBreakdown = matchResult.breakdown;
      matchAnalysis = matchResult.analysis;
      aiGenerated = matchResult.aiGenerated;

      resumeScore = matchScore; // Score is now based on form data

      console.log(`✅ [JOB APPLICATION] Match score calculated: ${matchScore}% (AI: ${aiGenerated ? 'Yes' : 'No'})`);
      console.log(`📊 [JOB APPLICATION] Match Breakdown:`, matchBreakdown);
      console.log(`🎯 [JOB APPLICATION] Is Eligible: ${isEligibleForTest}`);
    } else {
      console.warn('⚠️ [JOB APPLICATION] No data available for matching');
    }

    // Update application with match score
    await application.update({
      resumeMatchScore: matchScore,
      isEligibleForTest: isEligibleForTest
    });

    const existing = await ScreeningResult.findOne({ where: { applicationId: application.id } });
    const overall = resumeScore != null ? resumeScore.toFixed(2) : matchScore.toFixed(2);
    const payload = {
      applicationId: application.id,
      candidateId: candidate.id,
      jobId: job.id,
      testScore: null,
      resumeScore: resumeScore != null ? resumeScore.toFixed(2) : matchScore.toFixed(2),
      overallScore: overall,
      isQualified: isEligibleForTest,
      status: 'screening',
      screeningDate: new Date()
    };
    if (existing) {
      await existing.update(payload);
    } else {
      await ScreeningResult.create(payload);
    }

    if (latestParse) {
      await latestParse.update({ applicationId: application.id });
    }

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully.',
      data: {
        applicationId: application.id,
        matchScore: matchScore,
        isEligibleForTest: isEligibleForTest,
        matchBreakdown: matchBreakdown,
        matchAnalysis: matchAnalysis,
        aiGenerated: aiGenerated
      }
    });
  } catch (error) {
    console.error('Error applying to job:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// Get all jobs posted by the logged‑in employer
exports.getEmployerJobs = async (req, res) => {
  try {
    const userId = req.user.userId;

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

// Get all applications for a specific job (employer only)
exports.getJobApplications = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.userId;

    // Verify the employer owns this job
    const employer = await EmployerProfile.findOne({ where: { userId } });
    if (!employer) {
      return res.status(404).json({ success: false, message: 'Employer profile not found.' });
    }

    const job = await Job.findOne({
      where: { id: jobId, employerId: employer.id }
    });

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found or access denied.' });
    }

    // Fetch all applications for this job with candidate details
    const applications = await Application.findAll({
      where: { jobId: job.id },
      include: [
        {
          model: CandidateProfile,
          as: 'candidate',
          include: [
            {
              model: require('../models').User,
              as: 'user',
              attributes: ['id', 'name', 'email']
            }
          ]
        },
        {
          model: ScreeningResult,
          as: 'screeningResult',
          required: false
        }
      ],
      order: [['resumeMatchScore', 'DESC'], ['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      message: 'Applications retrieved successfully.',
      data: applications
    });
  } catch (error) {
    console.error('Error fetching job applications:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// Update application status (employer only)
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;
    const userId = req.user.userId;

    // Validate status
    const validStatuses = ['pending', 'reviewed', 'shortlisted', 'rejected', 'accepted'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }

    // Verify the employer owns the job this application belongs to
    const employer = await EmployerProfile.findOne({ where: { userId } });
    if (!employer) {
      return res.status(404).json({ success: false, message: 'Employer profile not found.' });
    }

    const application = await Application.findOne({
      where: { id: applicationId },
      include: [{
        model: Job,
        as: 'job',
        where: { employerId: employer.id }
      }]
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found or access denied.' });
    }

    // Update application status
    await application.update({ status });

    // Also update screening result status if exists
    const screeningResult = await ScreeningResult.findOne({
      where: { applicationId: application.id }
    });

    if (screeningResult) {
      let screeningStatus = 'screening';
      if (status === 'shortlisted') screeningStatus = 'shortlisted';
      if (status === 'rejected') screeningStatus = 'rejected';
      if (status === 'accepted') screeningStatus = 'hired';

      await screeningResult.update({ status: screeningStatus });
    }

    res.status(200).json({
      success: true,
      message: 'Application status updated successfully.',
      data: application
    });
  } catch (error) {
    console.error('Error updating application status:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};
