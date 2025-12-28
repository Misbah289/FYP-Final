import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaBriefcase, FaBuilding, FaMapMarkerAlt, FaDollarSign, FaClock, FaFileAlt, FaPlus } from 'react-icons/fa';
import { API_BASE_URL, getAuthHeaders } from '../../services/api';

const PostJob = () => {
  const [formData, setFormData] = useState({
    jobTitle: '',
    company: '',
    location: '',
    salary: '',
    jobType: 'full-time',
    description: '',
    requirements: '',
    benefits: '',
    category: '',
    experienceLevel: '',
    requiredEducation: '',
    applicationDeadline: ''
  });

  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('userData'));
    const profile = JSON.parse(localStorage.getItem('employerProfile'));
    
    if (!user || user.role !== 'employer') {
      navigate('/login');
      return;
    }

    // Pre-fill company name from profile if available
    if (profile && profile.companyName) {
      setFormData(prev => ({
        ...prev,
        company: profile.companyName
      }));
    }
  }, [navigate]);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.jobTitle || !formData.company || !formData.location || !formData.salary || !formData.description) {
      alert('Please fill in all required fields!');
      return;
    }
    try {
      // Check if user is authenticated
      const user = JSON.parse(localStorage.getItem('userData') || '{}');
      if (!user.accessToken && !user.token) {
        alert('Please login first to post a job');
        navigate('/login');
        return;
      }

      const payload = {
        title: formData.jobTitle,
        description: formData.description,
        location: formData.location,
        salary: formData.salary,
        type: formData.jobType,
        category: formData.category,
        experienceLevel: formData.experienceLevel,
        requiredEducation: formData.requiredEducation,
        applicationDeadline: formData.applicationDeadline || null
      };

      const headers = getAuthHeaders();
      console.log('Posting job with headers:', { ...headers, Authorization: headers.Authorization ? 'Bearer ***' : 'Missing' });

      const response = await fetch(`${API_BASE_URL}/employer/job`, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      
      if (!response.ok) {
        if (response.status === 401) {
          alert('Session expired. Please login again.');
          localStorage.removeItem('userData');
          navigate('/login');
          return;
        }
        throw new Error(data.message || `Failed to post job (${response.status})`);
      }

      if (!data.success) {
        throw new Error(data.message || 'Failed to post job');
      }

      alert('Job posted successfully!');
      navigate('/employer-dashboard');
    } catch (err) {
      console.error('Post job error:', err);
      if (err.message.includes('Failed to fetch') || err.message.includes('ERR_CONNECTION_REFUSED')) {
        alert('Cannot connect to server. Please make sure the backend is running on port 5000.');
      } else {
        alert(err.message || 'Failed to post job. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-12 px-4">
      <motion.div 
        className="max-w-4xl mx-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-2xl border border-cyan-500/20 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-cyan-600 to-blue-600 p-6">
            <h2 className="text-3xl font-bold text-center text-white flex items-center justify-center gap-3">
              <FaPlus className="text-white" />
              Post a New Job
            </h2>
            <p className="text-center text-cyan-100 mt-2">Find the perfect candidate for your team</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {/* Job Title */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <label className="block mb-2 text-lg font-semibold text-cyan-400 flex items-center gap-2">
                <FaBriefcase /> Job Title *
              </label>
              <input
                type="text"
                name="jobTitle"
                value={formData.jobTitle}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                placeholder="e.g., Senior Frontend Developer"
              />
            </div>

            {/* Company Name */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <label className="block mb-2 text-lg font-semibold text-cyan-400 flex items-center gap-2">
                <FaBuilding /> Company Name *
              </label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                placeholder="Your company name"
              />
            </div>

            {/* Location & Job Type */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
                <label className="block mb-2 text-lg font-semibold text-cyan-400 flex items-center gap-2">
                  <FaMapMarkerAlt /> Location *
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                  placeholder="e.g., Karachi, Pakistan"
                />
              </div>

              <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
                <label className="block mb-2 text-lg font-semibold text-cyan-400 flex items-center gap-2">
                  <FaClock /> Job Type *
                </label>
                <select
                  name="jobType"
                  value={formData.jobType}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                >
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                  <option value="remote">Remote</option>
                </select>
              </div>
              <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
                <label className="block mb-2 text-lg font-semibold text-cyan-400">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500"
                >
                  <option value="">Select</option>
                  <option>Web Developer</option>
                  <option>Python Developer</option>
                  <option>AI Engineer</option>
                  <option>Data Scientist</option>
                  <option>UI/UX Designer</option>
                </select>
              </div>
              <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
                <label className="block mb-2 text-lg font-semibold text-cyan-400">Experience Level</label>
                <select
                  name="experienceLevel"
                  value={formData.experienceLevel}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500"
                >
                  <option value="">Select</option>
                  <option>Entry</option>
                  <option>Mid</option>
                  <option>Senior</option>
                </select>
              </div>
              <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
                <label className="block mb-2 text-lg font-semibold text-cyan-400">Required Education</label>
                <select
                  name="requiredEducation"
                  value={formData.requiredEducation}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500"
                >
                  <option value="">Select</option>
                  <option>High School</option>
                  <option>Associate Degree</option>
                  <option>Bachelor's Degree</option>
                  <option>Master's Degree</option>
                  <option>PhD</option>
                  <option>No Requirement</option>
                </select>
              </div>
              <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
                <label className="block mb-2 text-lg font-semibold text-cyan-400">Application Deadline</label>
                <input
                  type="date"
                  name="applicationDeadline"
                  value={formData.applicationDeadline}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Salary */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <label className="block mb-2 text-lg font-semibold text-cyan-400 flex items-center gap-2">
                <FaDollarSign /> Salary Range *
              </label>
              <input
                type="text"
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                placeholder="e.g., $60,000 - $80,000 per year"
              />
            </div>

            {/* Job Description */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <label className="block mb-2 text-lg font-semibold text-cyan-400 flex items-center gap-2">
                <FaFileAlt /> Job Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                rows="6"
                placeholder="Describe the role, responsibilities, and what makes this position exciting..."
              ></textarea>
            </div>

            {/* Requirements */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <label className="block mb-2 text-lg font-semibold text-cyan-400">
                Requirements & Qualifications
              </label>
              <textarea
                name="requirements"
                value={formData.requirements}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                rows="5"
                placeholder="List the required skills, experience, and qualifications (one per line)&#10;e.g.,&#10;- 3+ years of experience with React&#10;- Strong understanding of JavaScript&#10;- Experience with REST APIs"
              ></textarea>
            </div>

            {/* Benefits */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <label className="block mb-2 text-lg font-semibold text-cyan-400">
                Benefits & Perks (Optional)
              </label>
              <textarea
                name="benefits"
                value={formData.benefits}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                rows="4"
                placeholder="What benefits and perks do you offer?&#10;e.g.,&#10;- Health insurance&#10;- Flexible working hours&#10;- Professional development budget"
              ></textarea>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="flex-1 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white rounded-lg font-bold text-lg shadow-lg shadow-cyan-500/30 transition-all flex items-center justify-center gap-2"
              >
                <FaPlus /> Post Job
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => navigate('/employer-dashboard')}
                className="px-8 py-4 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-bold text-lg transition-all"
              >
                Cancel
              </motion.button>
            </div>

            {/* Help Text */}
            <div className="bg-blue-900/20 border border-blue-500/30 rounded-xl p-4 text-sm text-gray-300">
              <p className="font-semibold text-cyan-400 mb-2">💡 Tips for a great job posting:</p>
              <ul className="space-y-1 ml-4">
                <li>• Be clear and specific about the role and expectations</li>
                <li>• Highlight what makes your company unique</li>
                <li>• Include salary range to attract qualified candidates</li>
                <li>• List both required and preferred qualifications</li>
              </ul>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default PostJob;
