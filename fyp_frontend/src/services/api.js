/**
 * API Service - Centralized API configuration
 * Connects frontend to Node.js backend and Python service
 */

// API Base URLs
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
export const PYTHON_API_URL = process.env.REACT_APP_PYTHON_API_URL || 'http://localhost:8000/api';

/**
 * Get JWT token from localStorage
 */
export const getToken = () => {
  const userData = JSON.parse(localStorage.getItem('userData') || '{}');
  return userData.token || userData.accessToken || null;
};

/**
 * Get authorization headers
 */
export const getAuthHeaders = () => {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

/**
 * API Request wrapper with error handling
 */
export const apiRequest = async (url, options = {}) => {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...getAuthHeaders(),
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      // Attempt token refresh on 401
      if (response.status === 401 && (data?.message === 'Token has expired' || data?.message === 'Invalid token')) {
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        const refreshToken = userData?.refreshToken;
        if (refreshToken) {
          try {
            const r = await fetch(`${API_BASE_URL}/auth/refresh`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ refreshToken })
            });
            const rd = await r.json();
            if (r.ok && rd.success && rd.data?.accessToken) {
              const updated = { ...userData, accessToken: rd.data.accessToken };
              localStorage.setItem('userData', JSON.stringify(updated));
              const retry = await fetch(url, {
                ...options,
                headers: {
                  ...options.headers,
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${rd.data.accessToken}`
                }
              });
              const retryData = await retry.json();
              if (!retry.ok) throw new Error(retryData.message || 'Request failed');
              return retryData;
            }
          } catch {}
        }
      }
      throw new Error(data.message || 'Request failed');
    }

    return data;
  } catch (error) {
    const isJobs = url.startsWith(`${API_BASE_URL}/jobs`);
    const fallbackBase = API_BASE_URL.includes(':5050')
      ? API_BASE_URL.replace(':5050', ':5000')
      : API_BASE_URL.replace(':5000', ':5050');
    if (isJobs) {
      const fallbackUrl = url.replace(API_BASE_URL, fallbackBase);
      try {
        const response = await fetch(fallbackUrl, {
          ...options,
          headers: {
            ...getAuthHeaders(),
            ...options.headers,
          },
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || 'Request failed');
        }
        return data;
      } catch (e) {
        console.error('API Request Fallback Error:', e);
      }
    }
    console.error('API Request Error:', error);
    throw error;
  }
};

/**
 * Test API endpoints
 */
export const testAPI = {
  // Create test
  create: (testData) => apiRequest(`${API_BASE_URL}/tests`, {
    method: 'POST',
    body: JSON.stringify(testData),
  }),

  // Get job tests
  getJobTests: (jobId) => apiRequest(`${API_BASE_URL}/tests/job/${jobId}`),

  // Get test details
  getTest: (testId) => apiRequest(`${API_BASE_URL}/tests/${testId}`),

  // Update test
  update: (testId, updates) => apiRequest(`${API_BASE_URL}/tests/${testId}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  }),

  // Delete test
  delete: (testId) => apiRequest(`${API_BASE_URL}/tests/${testId}`, {
    method: 'DELETE',
  }),

  // Add question
  addQuestion: (testId, questionData) => apiRequest(`${API_BASE_URL}/tests/${testId}/questions`, {
    method: 'POST',
    body: JSON.stringify(questionData),
  }),

  // Get questions
  getQuestions: (testId) => apiRequest(`${API_BASE_URL}/tests/${testId}/questions`),

  // Update question
  updateQuestion: (questionId, updates) => apiRequest(`${API_BASE_URL}/tests/questions/${questionId}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  }),

  // Delete question
  deleteQuestion: (questionId) => apiRequest(`${API_BASE_URL}/tests/questions/${questionId}`, {
    method: 'DELETE',
  }),
};

/**
 * Test Attempt API endpoints
 */
export const testAttemptAPI = {
  // Start test attempt
  start: (testId, applicationId = null) => apiRequest(`${API_BASE_URL}/test-attempts/start`, {
    method: 'POST',
    body: JSON.stringify({ testId, applicationId }),
  }),

  // Submit answer
  submitAnswer: (attemptId, questionId, answer) => apiRequest(`${API_BASE_URL}/test-attempts/answer`, {
    method: 'POST',
    body: JSON.stringify({ attemptId, questionId, answer }),
  }),

  // Track violation
  trackViolation: (attemptId, violationType) => apiRequest(`${API_BASE_URL}/test-attempts/violation`, {
    method: 'POST',
    body: JSON.stringify({ attemptId, violationType }),
  }),

  // Submit test
  submit: (attemptId) => apiRequest(`${API_BASE_URL}/test-attempts/submit/${attemptId}`, {
    method: 'POST',
  }),

  // Get attempt details
  getAttempt: (attemptId) => apiRequest(`${API_BASE_URL}/test-attempts/${attemptId}`),
};

/**
 * Resume API endpoints
 */
export const resumeAPI = {
  upload: async (file) => {
    console.log('📤 [RESUME UPLOAD] Starting upload...');
    console.log('📄 [RESUME UPLOAD] File:', file.name, 'Size:', (file.size / 1024).toFixed(2) + ' KB');
    
    const formData = new FormData();
    formData.append('file', file);
    const token = getToken();
    
    console.log('🔗 [RESUME UPLOAD] API URL:', `${API_BASE_URL}/candidate/upload`);
    console.log('🔐 [RESUME UPLOAD] Token available:', !!token);
    
    try {
      const response = await fetch(`${API_BASE_URL}/candidate/upload`, {
        method: 'POST',
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: formData,
      });
      
      console.log('📡 [RESUME UPLOAD] Response status:', response.status, response.statusText);
      
      const data = await response.json();
      console.log('📦 [RESUME UPLOAD] Response data:', data);
      
      if (!response.ok) {
        console.error('❌ [RESUME UPLOAD] Upload failed:', data.message || 'Unknown error');
        throw new Error(data.message || 'Failed to upload resume');
      }
      
      // Log parsing status
      if (data.data && data.data.parse) {
        const parseStatus = data.data.parse.parseStatus;
        console.log('🔍 [RESUME UPLOAD] Parse status:', parseStatus);
        if (parseStatus === 'completed') {
          console.log('✅ [RESUME UPLOAD] Resume parsed successfully!');
          console.log('📊 [RESUME UPLOAD] Parsed data:', {
            skills: data.data.parse.extractedSkills,
            education: data.data.parse.extractedEducation,
            experience: data.data.parse.extractedExperience,
            confidence: data.data.parse.confidenceScore
          });
        } else if (parseStatus === 'failed') {
          console.error('❌ [RESUME UPLOAD] Parsing failed:', data.data.parse.parseError);
        }
      }
      
      return data;
    } catch (error) {
      console.error('❌ [RESUME UPLOAD] Network/Error:', error);
      throw error;
    }
  },
};

/**
 * Job API endpoints (if not already exists)
 */
export const jobAPI = {
  // Get all jobs
  getAll: () => apiRequest(`${API_BASE_URL}/jobs`),

  // Get job details
  getJob: (jobId) => apiRequest(`${API_BASE_URL}/jobs/${jobId}`),

  // Apply to job
  apply: (jobId, applicationData) => apiRequest(`${API_BASE_URL}/jobs/${jobId}/apply`, {
    method: 'POST',
    body: JSON.stringify(applicationData),
  }),
};

export default {
  API_BASE_URL,
  PYTHON_API_URL,
  getToken,
  getAuthHeaders,
  apiRequest,
  testAPI,
  testAttemptAPI,
  resumeAPI,
  jobAPI,
};

