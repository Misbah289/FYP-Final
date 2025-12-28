import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import {
  FaUser, FaEnvelope, FaPhone, FaFileAlt, FaFilePdf, FaArrowLeft,
  FaPaperPlane, FaCheckCircle, FaCloudUploadAlt, FaSpinner
} from 'react-icons/fa';
import { jobAPI, resumeAPI, API_BASE_URL } from '../services/api';

// Import default jobs (fallback)
const defaultJobs = [
  { id: 1, title: 'Web Developer', company: 'Tech Solutions Inc.' },
  { id: 2, title: 'IT Project Manager', company: 'Digital Innovations' },
  { id: 3, title: 'Data Scientist', company: 'AI Solutions Ltd' },
  { id: 4, title: 'Software Developer', company: 'Tech Innovations' }
];

const JobApplication = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();

  // State
  const [job, setJob] = useState(null);
  const [currentStep, setCurrentStep] = useState(1); // 1: Upload, 2: Form, 3: Success
  const [resumeFile, setResumeFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    currentPosition: '',
    totalExperience: '',
    education: '',
    bio: '',
    skills: '',
    coverLetter: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [matchScoreData, setMatchScoreData] = useState(null);
  const [error, setError] = useState(null);

  // Debug: Log formData changes
  useEffect(() => {
    console.log('📊 [JOB APPLICATION] FormData changed:', formData);
  }, [formData]);

  // Load job and candidate profile on mount
  useEffect(() => {
    // Check if user is logged in and is a candidate
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (!userData || userData.role === 'employer') {
      alert('Please login as a candidate to apply for jobs');
      navigate('/login');
      return;
    }

    // Load candidate profile to pre-fill form (in case they skip resume upload)
    const profile = JSON.parse(localStorage.getItem('candidateProfile'));
    if (profile) {
      // Determine education level from profile if available
      let educationLevel = '';
      if (profile.education && Array.isArray(profile.education) && profile.education.length > 0) {
        const degrees = profile.education.map(e => (e.degree || '').toLowerCase());
        if (degrees.some(d => d.includes('phd') || d.includes('doctorate'))) {
          educationLevel = "PhD";
        } else if (degrees.some(d => d.includes('master') || d.includes('msc') || d.includes('mba'))) {
          educationLevel = "Master's Degree";
        } else if (degrees.some(d => d.includes('bachelor') || d.includes('bsc') || d.includes('bs'))) {
          educationLevel = "Bachelor's Degree";
        } else if (degrees.some(d => d.includes('associate'))) {
          educationLevel = "Associate Degree";
        } else if (degrees.some(d => d.includes('high school') || d.includes('matric'))) {
          educationLevel = "High School";
        }
      }

      setFormData(prev => ({
        ...prev,
        fullName: profile.name || prev.fullName || '',
        email: profile.email || userData.email || prev.email || '',
        phone: profile.phone || prev.phone || '',
        address: profile.address || prev.address || '',
        currentPosition: profile.currentPosition || prev.currentPosition || '',
        totalExperience: profile.totalExperience || prev.totalExperience || '',
        education: educationLevel || prev.education || '',
        bio: profile.bio || prev.bio || '',
        skills: Array.isArray(profile.skills) ? profile.skills.join(', ') : (profile.skills || prev.skills || '')
      }));
    } else {
      // If no profile, at least set name and email from userData
      setFormData(prev => ({
        ...prev,
        fullName: prev.fullName || userData.name || '',
        email: prev.email || userData.email || ''
      }));
    }

    // Load job data
    const loadJob = async () => {
      try {
        const data = await jobAPI.getJob(jobId);
        if (data && data.success) {
          setJob(data.data);
          return;
        }
      } catch (err) {
        console.error('Error loading job:', err);
      }

      // Fallback to default jobs
      const storedJobs = JSON.parse(localStorage.getItem('postedJobs')) || [];
      const allJobs = [...defaultJobs, ...storedJobs];
      const foundJob = allJobs.find(j => j.id === parseInt(jobId));
      if (foundJob) {
        setJob(foundJob);
      } else {
        navigate('/job-market');
      }
    };
    loadJob();
  }, [jobId, navigate]);

  // Handle resume file selection
  const handleResumeSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!validTypes.includes(file.type)) {
        setError('Please upload a PDF, DOC, or DOCX file');
        return;
      }
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      setResumeFile(file);
      setError(null);
    }
  };

  // Handle resume upload and parsing
  const handleResumeUpload = async () => {
    if (!resumeFile) {
      setError('Please select a resume file first');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const result = await resumeAPI.upload(resumeFile);
      console.log('📦 [JOB APPLICATION] Full API response:', result);

      if (result.success) {
        console.log('✅ [JOB APPLICATION] Upload successful, checking parse data...');
        console.log('📦 [JOB APPLICATION] Full result:', JSON.stringify(result, null, 2));
        console.log('📦 [JOB APPLICATION] Full result.data:', result.data);
        console.log('📦 [JOB APPLICATION] result.data keys:', result.data ? Object.keys(result.data) : 'result.data is null/undefined');

        // Get user data for name and email
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        console.log('👤 [JOB APPLICATION] User data:', userData);

        // Check if parse data exists - try multiple possible paths
        const parseData = result.data?.parse || result.data?.data?.parse || null;
        console.log('🔍 [JOB APPLICATION] Parse data:', parseData);
        console.log('🔍 [JOB APPLICATION] Parse data type:', typeof parseData);
        console.log('🔍 [JOB APPLICATION] Parse data keys:', parseData ? Object.keys(parseData) : 'parseData is null/undefined');

        // Try to load candidate profile for additional info (phone, address, etc.)
        let candidateProfile = null;
        try {
          const profileResponse = await fetch(`${API_BASE_URL}/candidate/profile`, {
            headers: {
              'Authorization': `Bearer ${userData.accessToken || userData.token}`
            }
          });
          if (profileResponse.ok) {
            const profileData = await profileResponse.json();
            if (profileData.success && profileData.data) {
              candidateProfile = profileData.data;
              console.log('✅ [JOB APPLICATION] Candidate profile loaded:', candidateProfile);
            }
          }
        } catch (err) {
          console.warn('⚠️ [JOB APPLICATION] Could not load candidate profile:', err);
        }

        // Initialize form data with user data and profile data
        let newFormData = {
          fullName: userData.name || '',
          email: userData.email || '',
          phone: candidateProfile?.phone || '',
          address: candidateProfile?.address || '',
          currentPosition: candidateProfile?.currentPosition || '',
          totalExperience: candidateProfile?.totalExperience || '',
          bio: candidateProfile?.bio || '',
          skills: '',
          coverLetter: formData.coverLetter || '' // Preserve existing cover letter
        };

        console.log('📋 [JOB APPLICATION] Initial form data:', newFormData);

        // If parsing was successful, extract and use parsed data
        if (parseData) {
          console.log('✅ [JOB APPLICATION] Parse data found!');
          console.log('📊 [JOB APPLICATION] Parse status:', parseData.parseStatus);
          console.log('📊 [JOB APPLICATION] Full parse data object:', JSON.stringify(parseData, null, 2));

          // Check parse status
          if (parseData.parseStatus !== 'completed') {
            console.warn('⚠️ [JOB APPLICATION] Parse status is not completed:', parseData.parseStatus);
            if (parseData.parseError) {
              console.warn('❌ [JOB APPLICATION] Parse error:', parseData.parseError);
            }
          }

          // Extract Name from parsed data (if available) or use userData
          if (parseData.extractedName) {
            newFormData.fullName = parseData.extractedName;
            console.log('👤 [JOB APPLICATION] Extracted name:', newFormData.fullName);
          } else {
            console.log('⚠️ [JOB APPLICATION] No extractedName in parse data');
          }

          // Extract Email from parsed data (if available)
          if (parseData.extractedEmail) {
            newFormData.email = parseData.extractedEmail;
            console.log('📧 [JOB APPLICATION] Extracted email:', newFormData.email);
          } else {
            console.log('⚠️ [JOB APPLICATION] No extractedEmail in parse data');
          }

          // Extract Phone from parsed data (if available)
          if (parseData.extractedPhone) {
            newFormData.phone = parseData.extractedPhone;
            console.log('📞 [JOB APPLICATION] Extracted phone:', newFormData.phone);
          } else {
            console.log('⚠️ [JOB APPLICATION] No extractedPhone in parse data, using profile:', candidateProfile?.phone);
          }

          // Extract Skills - handle string (comma-separated) or array
          if (parseData.extractedSkills !== null && parseData.extractedSkills !== undefined) {
            console.log('🔍 [JOB APPLICATION] extractedSkills exists!');
            console.log('🔍 [JOB APPLICATION] extractedSkills type:', typeof parseData.extractedSkills);
            console.log('🔍 [JOB APPLICATION] extractedSkills value:', parseData.extractedSkills);
            console.log('🔍 [JOB APPLICATION] Is array?', Array.isArray(parseData.extractedSkills));

            if (Array.isArray(parseData.extractedSkills)) {
              newFormData.skills = parseData.extractedSkills.join(', ');
              console.log('💼 [JOB APPLICATION] Skills from array:', newFormData.skills);
            } else if (typeof parseData.extractedSkills === 'string') {
              // If it's a comma-separated string, clean it up
              newFormData.skills = parseData.extractedSkills.split(',').map(s => s.trim()).filter(s => s).join(', ');
              console.log('💼 [JOB APPLICATION] Skills from string:', newFormData.skills);
            } else {
              console.warn('⚠️ [JOB APPLICATION] extractedSkills is neither array nor string:', parseData.extractedSkills);
              // Try to convert to string anyway
              newFormData.skills = String(parseData.extractedSkills);
            }
          } else {
            console.warn('⚠️ [JOB APPLICATION] No extractedSkills in parse data (null/undefined)');
          }

          // Extract Education - determine highest education level for dropdown
          let educationLevel = '';
          let educationText = '';
          if (parseData.extractedEducation) {
            try {
              // If it's a JSON string, parse it first
              let education = parseData.extractedEducation;
              if (typeof education === 'string') {
                try {
                  education = JSON.parse(education);
                } catch (e) {
                  // If parsing fails, use as string
                  educationText = education;
                }
              }

              if (Array.isArray(education) && education.length > 0) {
                // Determine highest education level
                let highestLevel = 0;
                const uniqueEducation = [];
                const seen = new Set();

                for (const e of education) {
                  const degree = (typeof e === 'string' ? e : (e.degree || '')).toLowerCase();

                  // Determine education level
                  if (degree.includes('phd') || degree.includes('doctorate')) {
                    if (highestLevel < 5) {
                      highestLevel = 5;
                      educationLevel = "PhD";
                    }
                  } else if (degree.includes('master') || degree.includes('msc') || degree.includes('mba')) {
                    if (highestLevel < 4) {
                      highestLevel = 4;
                      educationLevel = "Master's Degree";
                    }
                  } else if (degree.includes('bachelor') || degree.includes('bsc') || degree.includes('bs')) {
                    if (highestLevel < 3) {
                      highestLevel = 3;
                      educationLevel = "Bachelor's Degree";
                    }
                  } else if (degree.includes('associate')) {
                    if (highestLevel < 2) {
                      highestLevel = 2;
                      educationLevel = "Associate Degree";
                    }
                  } else if (degree.includes('high school') || degree.includes('matric')) {
                    if (highestLevel < 1) {
                      highestLevel = 1;
                      educationLevel = "High School";
                    }
                  }

                  // Format for text display
                  if (typeof e === 'string') {
                    if (!seen.has(e.toLowerCase())) {
                      uniqueEducation.push(e);
                      seen.add(e.toLowerCase());
                    }
                  } else {
                    const eduStr = `${e.degree || ''} ${e.institution || ''} ${e.field || ''} ${e.year || ''}`.trim();
                    if (eduStr && !seen.has(eduStr.toLowerCase())) {
                      uniqueEducation.push(eduStr);
                      seen.add(eduStr.toLowerCase());
                    }
                  }
                }
                educationText = uniqueEducation.filter(e => e.length > 0).join('; ');
                console.log('🎓 [JOB APPLICATION] Extracted education level:', educationLevel);
                console.log('🎓 [JOB APPLICATION] Extracted education text:', educationText);
              }
            } catch (err) {
              console.warn('⚠️ [JOB APPLICATION] Error parsing education:', err);
            }
          }

          // Set education level in form data
          if (educationLevel) {
            newFormData.education = educationLevel;
          }

          // Extract Experience - format as text for bio
          let experienceText = '';
          if (parseData.extractedExperience) {
            try {
              // If it's a JSON string, parse it first
              let experience = parseData.extractedExperience;
              if (typeof experience === 'string') {
                try {
                  experience = JSON.parse(experience);
                } catch (e) {
                  // If parsing fails, use as string
                  experienceText = experience;
                }
              }

              if (Array.isArray(experience) && experience.length > 0) {
                experienceText = experience.map(ex => {
                  if (typeof ex === 'string') return ex;
                  return `${ex.title || ex.role || ''} at ${ex.company || ''} ${ex.duration || ''}`.trim();
                }).filter(ex => ex.length > 0).join('; ');
                console.log('💼 [JOB APPLICATION] Extracted experience:', experienceText);
              }
            } catch (err) {
              console.warn('⚠️ [JOB APPLICATION] Error parsing experience:', err);
            }
          }

          // Update bio if we have education or experience
          if (educationText || experienceText) {
            const bioParts = [];
            if (educationText) bioParts.push(`Education: ${educationText}`);
            if (experienceText) bioParts.push(`Experience: ${experienceText}`);
            if (bioParts.length > 0 && !newFormData.bio) {
              newFormData.bio = bioParts.join('\n\n');
            }
          }

          // Create parsed data object for display
          const parsed = {
            name: newFormData.fullName,
            email: newFormData.email,
            phone: newFormData.phone,
            address: newFormData.address,
            currentPosition: newFormData.currentPosition,
            totalExperience: newFormData.totalExperience,
            skills: newFormData.skills,
            education: educationText,
            experience: experienceText,
            bio: newFormData.bio,
            parseStatus: 'completed'
          };

          setParsedData(parsed);
        } else if (parseData) {
          // Parse data exists but status might not be completed - still try to extract what we can
          console.warn('⚠️ [JOB APPLICATION] Parse data exists but status is not completed');
          console.warn('⚠️ [JOB APPLICATION] Parse status:', parseData.parseStatus);

          // Still try to extract skills if available
          if (parseData.extractedSkills) {
            if (Array.isArray(parseData.extractedSkills)) {
              newFormData.skills = parseData.extractedSkills.join(', ');
            } else if (typeof parseData.extractedSkills === 'string') {
              newFormData.skills = parseData.extractedSkills.split(',').map(s => s.trim()).filter(s => s).join(', ');
            }
            console.log('💼 [JOB APPLICATION] Extracted skills even though status not completed:', newFormData.skills);
          }

          if (parseData.parseError) {
            console.warn('❌ [JOB APPLICATION] Parse error:', parseData.parseError);
          }
        } else {
          console.warn('⚠️ [JOB APPLICATION] No parse data found in response');
          console.warn('⚠️ [JOB APPLICATION] result.data structure:', result.data);
        }

        // Update form data - this will trigger re-render
        console.log('📝 [JOB APPLICATION] Final form data to set:', JSON.stringify(newFormData, null, 2));
        console.log('📝 [JOB APPLICATION] Skills value specifically:', newFormData.skills);

        // Use functional update to ensure state is properly set
        setFormData(prevFormData => {
          const updated = {
            ...prevFormData,
            ...newFormData
          };
          console.log('🔄 [JOB APPLICATION] State update - previous:', prevFormData);
          console.log('🔄 [JOB APPLICATION] State update - new:', updated);
          return updated;
        });

        console.log('✅ [JOB APPLICATION] Form auto-filled successfully!');

        // Small delay to ensure state is updated before moving to next step
        setTimeout(() => {
          setCurrentStep(2);
        }, 100);
      } else {
        setError(result.message || 'Failed to upload resume');
      }
    } catch (err) {
      console.error('❌ [JOB APPLICATION] Resume upload error:', err);
      setError(err.message || 'Failed to upload resume. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  // Handle form field changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle form submission (apply to job)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const resp = await jobAPI.apply(jobId, {
        coverLetter: formData.coverLetter,
        education: formData.education, // Send education field for matching
        skills: formData.skills, // Send skills for matching
        experience: formData.totalExperience // Send experience (years) for matching
      });

      if (resp && resp.success) {
        // Show success toast message
        toast.success('🎉 Job application submitted successfully!', {
          duration: 4000,
          position: 'top-right',
          style: {
            background: '#10b981',
            color: '#fff',
            padding: '16px',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: '500',
          },
        });

        // Store match score data and show success
        setMatchScoreData(resp.data);
        setCurrentStep(3);
      } else {
        const errorMsg = resp.message || 'Failed to submit application';
        setError(errorMsg);
        toast.error(errorMsg, {
          duration: 4000,
          position: 'top-right',
        });
      }
    } catch (err) {
      console.error('Application error:', err);
      const errorMsg = err.message || 'Error submitting application';
      setError(errorMsg);
      toast.error(errorMsg, {
        duration: 4000,
        position: 'top-right',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle skip resume upload
  const handleSkipResume = () => {
    setCurrentStep(2);
  };

  // Handle finish and go to dashboard
  const handleFinish = () => {
    navigate('/candidate-dashboard');
  };

  if (!job) return null;

  // Step indicator component
  const StepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      {[
        { num: 1, label: 'Upload Resume' },
        { num: 2, label: 'Review & Submit' },
        { num: 3, label: 'Complete' }
      ].map((step, idx) => (
        <React.Fragment key={step.num}>
          <div className="flex flex-col items-center">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all ${currentStep > step.num
                ? 'bg-green-500 text-white'
                : currentStep === step.num
                  ? 'bg-cyan-500 text-white ring-4 ring-cyan-500/30'
                  : 'bg-gray-700 text-gray-400'
              }`}>
              {currentStep > step.num ? <FaCheckCircle /> : step.num}
            </div>
            <span className={`text-sm mt-2 font-medium ${currentStep >= step.num ? 'text-cyan-400' : 'text-gray-500'
              }`}>
              {step.label}
            </span>
          </div>
          {idx < 2 && (
            <div className={`w-16 h-1 mx-2 mb-6 transition-all ${currentStep > step.num ? 'bg-green-500' : 'bg-gray-700'
              }`} />
          )}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white px-4 py-10">
      <Toaster />
      <motion.div
        className="max-w-4xl mx-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Back Button */}
        <Link
          to={`/job/${jobId}`}
          className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 mb-6 transition-colors"
        >
          <FaArrowLeft /> Back to Job Details
        </Link>

        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-2xl border border-cyan-500/20 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-cyan-600 to-blue-600 p-6">
            <h1 className="text-3xl font-bold text-white mb-2">Apply for {job.title || job.jobTitle}</h1>
            <p className="text-cyan-100">{job.company}</p>
          </div>

          {/* Step Indicator */}
          <div className="p-8 pb-4">
            <StepIndicator />
          </div>

          {/* Error Message */}
          {error && (
            <motion.div
              className="mx-8 mb-4 p-4 bg-red-900/30 border border-red-500/50 rounded-lg text-red-300"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <strong>Error:</strong> {error}
            </motion.div>
          )}

          {/* Step Content */}
          <div className="p-8 pt-4">
            <AnimatePresence mode="wait">
              {/* STEP 1: Upload Resume */}
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="max-w-2xl mx-auto">
                    <h2 className="text-2xl font-bold text-cyan-400 mb-2 text-center">Upload Your Resume</h2>
                    <p className="text-gray-400 text-center mb-8">
                      Upload your resume and our AI will automatically extract your information
                    </p>

                    <div className="bg-gray-800/50 rounded-xl p-8 border border-cyan-500/20">
                      <div className="border-2 border-dashed border-cyan-500/50 hover:border-cyan-500 rounded-xl p-12 transition-all text-center">
                        <FaCloudUploadAlt className="text-7xl text-cyan-500 mx-auto mb-4" />

                        <label className="cursor-pointer">
                          <span className="inline-block bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white px-8 py-4 rounded-lg font-bold text-lg transition-all shadow-lg">
                            Choose Resume File
                          </span>
                          <input
                            type="file"
                            onChange={handleResumeSelect}
                            accept=".pdf,.doc,.docx"
                            className="hidden"
                          />
                        </label>

                        {resumeFile && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-6"
                          >
                            <div className="inline-flex items-center gap-3 bg-green-900/30 border border-green-500/50 text-green-400 px-6 py-3 rounded-lg">
                              <FaCheckCircle className="text-xl" />
                              <span className="font-medium">{resumeFile.name}</span>
                              <span className="text-sm text-gray-400">({(resumeFile.size / 1024).toFixed(1)} KB)</span>
                            </div>
                          </motion.div>
                        )}

                        <p className="text-gray-400 text-sm mt-6">
                          Supported formats: PDF, DOC, DOCX (Max 5MB)
                        </p>
                      </div>

                      <div className="flex gap-4 mt-8">
                        <button
                          onClick={handleResumeUpload}
                          disabled={!resumeFile || isUploading}
                          className={`flex-1 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white rounded-lg font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-3 ${(!resumeFile || isUploading) ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                        >
                          {isUploading ? (
                            <>
                              <FaSpinner className="animate-spin" />
                              Uploading & Parsing...
                            </>
                          ) : (
                            <>
                              <FaCloudUploadAlt />
                              Upload Resume
                            </>
                          )}
                        </button>
                        <button
                          onClick={handleSkipResume}
                          disabled={isUploading}
                          className="px-8 py-4 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-all"
                        >
                          Skip
                        </button>
                      </div>

                      <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4 mt-6">
                        <p className="text-sm text-gray-300">
                          <strong className="text-blue-400">💡 Why upload your resume?</strong><br />
                          Our AI will automatically fill the application form with your details, saving you time and ensuring accuracy.
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 2: Review & Edit Form */}
              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <h2 className="text-2xl font-bold text-cyan-400 mb-2 text-center">Review Your Information</h2>
                  <p className="text-gray-400 text-center mb-6">
                    {parsedData ? 'Review and edit the information extracted from your resume' : 'Fill in your application details'}
                  </p>

                  {parsedData && (
                    <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4 mb-6">
                      <p className="text-green-400 flex items-center gap-2 mb-1">
                        <FaCheckCircle /> Resume successfully parsed! Form pre-filled with your data.
                      </p>
                      <p className="text-gray-300 text-sm">
                        ✏️ All fields are editable - feel free to update any information before submitting.
                      </p>
                      {/* Debug info - remove in production */}
                      {process.env.NODE_ENV === 'development' && (
                        <details className="mt-2 text-xs">
                          <summary className="cursor-pointer text-gray-400">Debug: Parsed Data</summary>
                          <pre className="mt-2 p-2 bg-gray-900 rounded text-gray-300 overflow-auto max-h-40">
                            {JSON.stringify(parsedData, null, 2)}
                          </pre>
                          <summary className="cursor-pointer text-gray-400 mt-2">Debug: Current Form Data</summary>
                          <pre className="mt-2 p-2 bg-gray-900 rounded text-gray-300 overflow-auto max-h-40">
                            {JSON.stringify(formData, null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Personal Information */}
                    <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
                      <h3 className="text-xl font-semibold text-cyan-400 mb-4">Personal Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">Full Name *</label>
                          <input
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                            placeholder="John Doe"
                          />
                        </div>
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">Email *</label>
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                            placeholder="john@example.com"
                          />
                        </div>
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">Phone *</label>
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                            placeholder="+92 300 1234567"
                          />
                        </div>
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">Current Position</label>
                          <input
                            type="text"
                            name="currentPosition"
                            value={formData.currentPosition}
                            onChange={handleChange}
                            className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                            placeholder="Software Engineer"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Professional Information */}
                    <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
                      <h3 className="text-xl font-semibold text-cyan-400 mb-4">Professional Details</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">Skills</label>
                          <input
                            type="text"
                            name="skills"
                            value={formData.skills}
                            onChange={handleChange}
                            className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                            placeholder="JavaScript, React, Node.js, Python"
                          />
                          <p className="text-gray-500 text-xs mt-1">Separate skills with commas</p>
                        </div>
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">Total Experience (years)</label>
                          <input
                            type="number"
                            name="totalExperience"
                            value={formData.totalExperience}
                            onChange={handleChange}
                            className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                            placeholder="5"
                            min="0"
                          />
                        </div>
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">Education Level *</label>
                          <select
                            name="education"
                            value={formData.education}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                          >
                            <option value="">Select your highest education level</option>
                            <option value="High School">High School</option>
                            <option value="Associate Degree">Associate Degree</option>
                            <option value="Bachelor's Degree">Bachelor's Degree</option>
                            <option value="Master's Degree">Master's Degree</option>
                            <option value="PhD">PhD</option>
                          </select>
                          <p className="text-gray-500 text-xs mt-1">Required for matching with job requirements</p>
                        </div>
                      </div>
                    </div>

                    {/* Cover Letter */}
                    <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
                      <label className="block mb-2 text-lg font-semibold text-cyan-400 flex items-center gap-2">
                        <FaFileAlt /> Cover Letter *
                      </label>
                      <textarea
                        name="coverLetter"
                        value={formData.coverLetter}
                        onChange={handleChange}
                        required
                        rows="8"
                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all resize-none"
                        placeholder="Tell us why you're the perfect fit for this role...

Include:
• Why you're interested in this position
• Your relevant experience and skills
• What you can bring to the team"
                      />
                      <p className="text-gray-400 text-sm mt-2">
                        {formData.coverLetter.length} characters
                      </p>
                    </div>

                    {/* Terms */}
                    <div className="bg-blue-900/20 border border-blue-500/30 rounded-xl p-4">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          required
                          className="mt-1 w-5 h-5 text-cyan-500 focus:ring-cyan-500 border-gray-600 rounded"
                        />
                        <span className="text-gray-300 text-sm">
                          I confirm that the information provided is accurate and I agree to the Terms of Service and Privacy Policy.
                        </span>
                      </label>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-4 pt-4">
                      <button
                        type="button"
                        onClick={() => setCurrentStep(1)}
                        disabled={isSubmitting}
                        className="px-8 py-4 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-bold transition-all"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`flex-1 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white rounded-lg font-bold text-lg shadow-lg shadow-cyan-500/30 transition-all flex items-center justify-center gap-2 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
                          }`}
                      >
                        {isSubmitting ? (
                          <>
                            <FaSpinner className="animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            <FaPaperPlane />
                            Submit Application
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}

              {/* STEP 3: Success with Match Score */}
              {currentStep === 3 && matchScoreData && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                  className="max-w-2xl mx-auto text-center"
                >
                  <div className="mb-8">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                      className={`inline-flex items-center justify-center w-32 h-32 rounded-full ${matchScoreData.isEligibleForTest
                          ? 'bg-green-500/20 border-8 border-green-500'
                          : 'bg-yellow-500/20 border-8 border-yellow-500'
                        } mb-6`}
                    >
                      <span className={`text-5xl font-bold ${matchScoreData.isEligibleForTest ? 'text-green-400' : 'text-yellow-400'
                        }`}>
                        {matchScoreData.matchScore}%
                      </span>
                    </motion.div>
                    <h2 className="text-4xl font-bold text-white mb-3">
                      Application Submitted Successfully!
                    </h2>
                    <p className="text-cyan-400 text-xl">
                      Resume Match Score: {matchScoreData.matchScore}%
                    </p>
                  </div>

                  <div className={`rounded-xl p-6 mb-6 ${matchScoreData.isEligibleForTest
                      ? 'bg-green-900/20 border border-green-500/30'
                      : 'bg-yellow-900/20 border border-yellow-500/30'
                    }`}>
                    <p className={`text-xl font-semibold mb-3 ${matchScoreData.isEligibleForTest ? 'text-green-400' : 'text-yellow-400'
                      }`}>
                      {matchScoreData.isEligibleForTest ? '✅ Eligible for Assessment Test!' : '⚠️ Not Eligible for Assessment Test'}
                    </p>
                    <p className="text-gray-300">
                      {matchScoreData.isEligibleForTest
                        ? 'Congratulations! Your resume matches the job requirements with a score of 80% or higher. You are eligible to take the assessment test for this position.'
                        : 'Your resume match score is below 80%. You need a minimum score of 80% to be eligible for the assessment test. Consider updating your resume with more relevant skills and experience.'}
                    </p>
                  </div>

                  {/* Score Breakdown */}
                  {matchScoreData.matchBreakdown && (
                    <div className="bg-gray-800/50 rounded-xl p-6 mb-6 border border-cyan-500/20 text-left">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-cyan-400">Score Breakdown</h3>
                        {matchScoreData.aiGenerated && (
                          <span className="text-xs bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full border border-purple-500/30">
                            🤖 AI Powered
                          </span>
                        )}
                      </div>
                      <div className="space-y-3">
                        {Object.entries(matchScoreData.matchBreakdown).map(([key, value]) => (
                          <div key={key} className="flex justify-between items-center">
                            <span className="text-gray-300 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>
                            <div className="flex items-center gap-3">
                              <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all"
                                  style={{ width: `${value}%` }}
                                />
                              </div>
                              <span className="text-white font-semibold w-12 text-right">{value}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* AI Analysis Details */}
                  {matchScoreData.matchAnalysis && (
                    <div className="space-y-4 mb-8 text-left">
                      {matchScoreData.matchAnalysis.matchingSkills?.length > 0 && (
                        <div className="bg-green-900/20 rounded-xl p-4 border border-green-500/30">
                          <h4 className="text-sm font-semibold text-green-400 mb-2">✅ Matching Skills</h4>
                          <div className="flex flex-wrap gap-2">
                            {matchScoreData.matchAnalysis.matchingSkills.map((skill, idx) => (
                              <span key={idx} className="text-xs bg-green-500/20 text-green-300 px-3 py-1 rounded-full">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {matchScoreData.matchAnalysis.missingSkills?.length > 0 && (
                        <div className="bg-orange-900/20 rounded-xl p-4 border border-orange-500/30">
                          <h4 className="text-sm font-semibold text-orange-400 mb-2">⚠️ Skills to Develop</h4>
                          <div className="flex flex-wrap gap-2">
                            {matchScoreData.matchAnalysis.missingSkills.map((skill, idx) => (
                              <span key={idx} className="text-xs bg-orange-500/20 text-orange-300 px-3 py-1 rounded-full">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {matchScoreData.matchAnalysis.recommendation && (
                        <div className="bg-cyan-900/20 rounded-xl p-4 border border-cyan-500/30">
                          <h4 className="text-sm font-semibold text-cyan-400 mb-2">💡 Recommendation</h4>
                          <p className="text-sm text-gray-300">{matchScoreData.matchAnalysis.recommendation}</p>
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    onClick={handleFinish}
                    className="w-full py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white rounded-lg font-bold text-lg shadow-lg transition-all"
                  >
                    Go to Dashboard
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default JobApplication;
