import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FaArrowLeft, FaUser, FaEnvelope, FaPhone, FaFileAlt,
  FaStar, FaCheck, FaTimes, FaEye, FaFilter, FaSort, FaSpinner
} from 'react-icons/fa';
import { API_BASE_URL } from '../../services/api';

const JobApplications = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState('matchScore'); // matchScore, date, name
  const [filterStatus, setFilterStatus] = useState('all'); // all, eligible, not-eligible
  const [selectedApplication, setSelectedApplication] = useState(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (!userData || userData.role !== 'employer') {
      alert('Access denied. Employers only.');
      navigate('/login');
      return;
    }

    loadJobAndApplications();
  }, [jobId, navigate]);

  const loadJobAndApplications = async () => {
    setLoading(true);
    setError(null);

    try {
      const userData = JSON.parse(localStorage.getItem('userData'));
      const token = userData.accessToken || userData.token;

      // Fetch job details
      const jobRes = await fetch(`${API_BASE_URL}/jobs/${jobId}`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` })
        }
      });
      const jobData = await jobRes.json();

      if (jobRes.ok && jobData.success) {
        setJob(jobData.data);
      } else {
        setError('Failed to load job details');
        return;
      }

      // Fetch applications for this job
      const appsRes = await fetch(`${API_BASE_URL}/employer/jobs/${jobId}/applications`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` })
        }
      });
      const appsData = await appsRes.json();

      if (appsRes.ok && appsData.success) {
        setApplications(appsData.data || []);
      } else {
        // If endpoint doesn't exist yet, use mock data for demonstration
        console.warn('Applications endpoint not found, using fallback');
        setApplications([]);
      }
    } catch (err) {
      console.error('Error loading applications:', err);
      setError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  // Sort applications
  const sortedApplications = [...applications].sort((a, b) => {
    switch (sortBy) {
      case 'matchScore':
        return (b.resumeMatchScore || 0) - (a.resumeMatchScore || 0);
      case 'date':
        return new Date(b.createdAt) - new Date(a.createdAt);
      case 'name':
        return (a.candidate?.user?.name || '').localeCompare(b.candidate?.user?.name || '');
      default:
        return 0;
    }
  });

  // Filter applications
  const filteredApplications = sortedApplications.filter(app => {
    if (filterStatus === 'eligible') return app.isEligibleForTest;
    if (filterStatus === 'not-eligible') return !app.isEligibleForTest;
    return true; // 'all'
  });

  // Get match score color
  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-400 bg-green-500/20 border-green-500/30';
    if (score >= 80) return 'text-cyan-400 bg-cyan-500/20 border-cyan-500/30';
    if (score >= 70) return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
    return 'text-orange-400 bg-orange-500/20 border-orange-500/30';
  };

  // Get status badge color
  const getStatusColor = (status) => {
    const colors = {
      pending: 'text-blue-400 bg-blue-500/20 border-blue-500/30',
      reviewed: 'text-purple-400 bg-purple-500/20 border-purple-500/30',
      shortlisted: 'text-green-400 bg-green-500/20 border-green-500/30',
      rejected: 'text-red-400 bg-red-500/20 border-red-500/30',
      accepted: 'text-emerald-400 bg-emerald-500/20 border-emerald-500/30'
    };
    return colors[status] || colors.pending;
  };

  // Update application status
  const updateStatus = async (applicationId, newStatus) => {
    try {
      const userData = JSON.parse(localStorage.getItem('userData'));
      const token = userData.accessToken || userData.token;

      const res = await fetch(`${API_BASE_URL}/employer/applications/${applicationId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` })
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        // Update local state
        setApplications(prev =>
          prev.map(app =>
            app.id === applicationId ? { ...app, status: newStatus } : app
          )
        );
      } else {
        alert('Failed to update status');
      }
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Error updating status');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="text-6xl text-cyan-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400 text-lg">Loading applications...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 text-lg mb-4">{error}</p>
          <button
            onClick={() => navigate('/employer-dashboard')}
            className="bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-3 rounded-lg transition-all"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white px-4 py-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/employer-dashboard"
            className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 mb-4 transition-colors"
          >
            <FaArrowLeft /> Back to Dashboard
          </Link>

          {job && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 border border-cyan-500/20"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold text-white mb-2">{job.title}</h1>
                  <p className="text-gray-400">
                    {filteredApplications.length} {filterStatus === 'all' ? 'Total' : filterStatus === 'eligible' ? 'Eligible' : 'Not Eligible'} Applications
                  </p>
                </div>
                <div className="flex flex-wrap gap-4">
                  <div className="bg-gray-800/50 rounded-lg px-4 py-2 border border-gray-700">
                    <p className="text-xs text-gray-400">Avg Match Score</p>
                    <p className="text-2xl font-bold text-cyan-400">
                      {applications.length > 0
                        ? Math.round(applications.reduce((sum, app) => sum + (app.resumeMatchScore || 0), 0) / applications.length)
                        : 0}%
                    </p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg px-4 py-2 border border-gray-700">
                    <p className="text-xs text-gray-400">Eligible for Test</p>
                    <p className="text-2xl font-bold text-green-400">
                      {applications.filter(app => app.isEligibleForTest).length}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Filters & Sort */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gray-800 rounded-xl p-4 mb-6 border border-gray-700"
        >
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-2">
              <FaFilter className="text-cyan-400" />
              <span className="text-gray-300 font-medium">Filter:</span>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
              >
                <option value="all">All Candidates</option>
                <option value="eligible">Eligible for Test</option>
                <option value="not-eligible">Not Eligible</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <FaSort className="text-cyan-400" />
              <span className="text-gray-300 font-medium">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
              >
                <option value="matchScore">Match Score (Highest First)</option>
                <option value="date">Application Date (Newest First)</option>
                <option value="name">Name (A-Z)</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* Applications List */}
        {filteredApplications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-gray-800 rounded-2xl p-16 border border-gray-700 text-center"
          >
            <FaUser className="text-6xl text-gray-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-400 mb-2">No Applications Yet</h3>
            <p className="text-gray-500">
              {filterStatus !== 'all'
                ? 'No applications match the selected filter.'
                : 'Applications will appear here once candidates apply for this job.'}
            </p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {filteredApplications.map((app, index) => (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl border border-gray-700 hover:border-cyan-500/50 transition-all overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Candidate Info */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start gap-4">
                          {/* Avatar */}
                          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center text-white text-2xl font-bold">
                            {(app.candidate?.user?.name || 'U').charAt(0).toUpperCase()}
                          </div>

                          {/* Name & Contact */}
                          <div>
                            <h3 className="text-xl font-bold text-white mb-1">
                              {app.candidate?.user?.name || 'Unknown Candidate'}
                            </h3>
                            <div className="flex flex-wrap gap-3 text-sm text-gray-400">
                              <div className="flex items-center gap-1">
                                <FaEnvelope className="text-cyan-500" />
                                {app.candidate?.user?.email || 'N/A'}
                              </div>
                              {app.candidate?.phone && (
                                <div className="flex items-center gap-1">
                                  <FaPhone className="text-green-500" />
                                  {app.candidate.phone}
                                </div>
                              )}
                            </div>
                            {app.candidate?.currentPosition && (
                              <p className="text-gray-300 text-sm mt-1">
                                📍 {app.candidate.currentPosition}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Status Badge */}
                        <span className={`px-4 py-2 rounded-full text-sm font-medium border capitalize ${getStatusColor(app.status)}`}>
                          {app.status}
                        </span>
                      </div>

                      {/* Skills */}
                      {app.candidate?.skills && (
                        <div className="mb-4">
                          <p className="text-sm font-semibold text-gray-400 mb-2">Skills:</p>
                          <div className="flex flex-wrap gap-2">
                            {(typeof app.candidate.skills === 'string'
                              ? app.candidate.skills.split(',')
                              : app.candidate.skills
                            ).map((skill, idx) => (
                              <span
                                key={idx}
                                className="text-xs bg-cyan-500/20 text-cyan-300 px-3 py-1 rounded-full border border-cyan-500/30"
                              >
                                {skill.trim()}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Cover Letter Preview */}
                      {app.coverLetter && (
                        <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                          <p className="text-sm font-semibold text-gray-400 mb-2">Cover Letter:</p>
                          <p className="text-sm text-gray-300 line-clamp-2">{app.coverLetter}</p>
                        </div>
                      )}
                    </div>

                    {/* Score & Actions */}
                    <div className="lg:w-64 flex flex-col gap-4">
                      {/* Match Score */}
                      <div className={`rounded-xl p-4 border text-center ${getScoreColor(app.resumeMatchScore || 0)}`}>
                        <p className="text-sm font-semibold mb-1">Match Score</p>
                        <p className="text-4xl font-bold">{app.resumeMatchScore || 0}%</p>
                        {app.isEligibleForTest && (
                          <p className="text-xs mt-2 flex items-center justify-center gap-1">
                            <FaCheck /> Eligible for Test
                          </p>
                        )}
                      </div>

                      {/* Experience & Education */}
                      <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700 text-sm">
                        <div className="flex justify-between mb-2">
                          <span className="text-gray-400">Experience:</span>
                          <span className="text-white font-semibold">
                            {app.candidate?.totalExperience || 0} years
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Applied:</span>
                          <span className="text-white font-semibold">
                            {new Date(app.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => setSelectedApplication(app)}
                          className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg transition-all font-medium flex items-center justify-center gap-2"
                        >
                          <FaEye /> View Details
                        </button>

                        {app.status === 'pending' && (
                          <>
                            <button
                              onClick={() => updateStatus(app.id, 'shortlisted')}
                              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-all font-medium flex items-center justify-center gap-2"
                            >
                              <FaCheck /> Shortlist
                            </button>
                            <button
                              onClick={() => updateStatus(app.id, 'rejected')}
                              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-all font-medium flex items-center justify-center gap-2"
                            >
                              <FaTimes /> Reject
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Application Details Modal */}
      {selectedApplication && (
        <motion.div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setSelectedApplication(null)}
        >
          <motion.div
            className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-2xl border border-cyan-500/30 max-w-3xl w-full max-h-[90vh] overflow-y-auto p-8"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-bold text-white">
                {selectedApplication.candidate?.user?.name || 'Candidate Details'}
              </h2>
              <button
                onClick={() => setSelectedApplication(null)}
                className="text-gray-400 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>

            {/* Full Cover Letter */}
            {selectedApplication.coverLetter && (
              <div className="bg-gray-900/50 rounded-xl p-6 border border-cyan-500/20 mb-6">
                <h3 className="text-lg font-semibold text-cyan-400 mb-3">Cover Letter</h3>
                <p className="text-gray-300 whitespace-pre-wrap">{selectedApplication.coverLetter}</p>
              </div>
            )}

            {/* Education */}
            {selectedApplication.candidate?.education && Array.isArray(selectedApplication.candidate.education) && selectedApplication.candidate.education.length > 0 && (
              <div className="bg-gray-900/50 rounded-xl p-6 border border-cyan-500/20 mb-6">
                <h3 className="text-lg font-semibold text-cyan-400 mb-3">Education</h3>
                {selectedApplication.candidate.education.map((edu, idx) => (
                  <div key={idx} className="mb-3 last:mb-0">
                    <p className="text-white font-semibold">{edu.degree || edu.title}</p>
                    <p className="text-gray-400 text-sm">{edu.institution || edu.school}</p>
                    <p className="text-gray-500 text-xs">{edu.year || edu.graduationYear}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Experience */}
            {selectedApplication.candidate?.experience && Array.isArray(selectedApplication.candidate.experience) && selectedApplication.candidate.experience.length > 0 && (
              <div className="bg-gray-900/50 rounded-xl p-6 border border-cyan-500/20 mb-6">
                <h3 className="text-lg font-semibold text-cyan-400 mb-3">Work Experience</h3>
                {selectedApplication.candidate.experience.map((exp, idx) => (
                  <div key={idx} className="mb-4 last:mb-0">
                    <p className="text-white font-semibold">{exp.title || exp.position}</p>
                    <p className="text-gray-400 text-sm">{exp.company}</p>
                    <p className="text-gray-500 text-xs mb-1">{exp.duration || exp.period}</p>
                    {exp.description && <p className="text-gray-300 text-sm">{exp.description}</p>}
                  </div>
                ))}
              </div>
            )}

            {/* Resume Link */}
            {selectedApplication.candidate?.resumeUrl && (
              <div className="bg-gray-900/50 rounded-xl p-6 border border-cyan-500/20">
                <a
                  href={selectedApplication.candidate.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-3 rounded-lg transition-all font-medium"
                >
                  <FaFileAlt /> Download Resume
                </a>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default JobApplications;
