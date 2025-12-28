import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaBriefcase, FaCheckCircle, FaClock, FaTimesCircle, FaTrophy, FaBell, FaChartLine, FaEdit, FaEye, FaDownload } from 'react-icons/fa';
import ResumeUpload from '../../components/candidate/ResumeUpload';
import { calculateCandidateProfileCompletion } from '../../utils/profileUtils';
import axios from 'axios';

export default function CandidateDashboard() {
  const [loading, setLoading] = useState(true);
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [testResults, setTestResults] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({
    applicationCount: 0,
    testAttemptCount: 0,
    avgScore: 0
  });
  const [userData, setUserData] = useState(null);
  const [completion, setCompletion] = useState(0);
  const navigate = useNavigate();

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('userData'));
    const profile = JSON.parse(localStorage.getItem('candidateProfile'));

    if (!storedUser || storedUser.role !== 'candidate') {
      navigate('/login');
      return;
    }

    // Check if profile exists and has minimum required fields
    if (
      !profile ||
      !profile.contact ||
      !profile.topSkills ||
      profile.topSkills.length === 0
    ) {
      navigate('/candidate-profile');
      return;
    }

    const percent = calculateCandidateProfileCompletion(profile);
    setCompletion(percent);
    setUserData(storedUser);

    // Load dashboard data
    loadDashboardData();
  }, [navigate, API_URL]);

  const loadDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const headers = {
        'Authorization': `Bearer ${token}`
      };

      // Fetch all data in parallel
      const [applicationsRes, testsRes, statsRes, recommendationsRes] = await Promise.all([
        axios.get(`${API_URL}/api/candidate/applications`, { headers }),
        axios.get(`${API_URL}/api/candidate/tests`, { headers }),
        axios.get(`${API_URL}/api/candidate/stats`, { headers }),
        axios.get(`${API_URL}/api/candidate/recommendations`, { headers })
      ]);

      // Set applications
      if (applicationsRes.data.success) {
        setAppliedJobs(applicationsRes.data.data);
      }

      // Set test results
      if (testsRes.data.success) {
        setTestResults(testsRes.data.data);
      }

      // Set stats
      if (statsRes.data.success) {
        setStats({
          applicationCount: statsRes.data.data.applicationCount,
          testAttemptCount: statsRes.data.data.testAttemptCount,
          avgScore: statsRes.data.data.avgScore
        });
        setNotifications(statsRes.data.data.notifications || []);
      }

      // Set recommendations
      if (recommendationsRes.data.success) {
        setRecommendations(recommendationsRes.data.data);
      }

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('userData');
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!userData || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <p className="text-gray-400 text-lg">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const dashboardStats = [
    { label: 'Applied Jobs', value: stats.applicationCount, icon: FaBriefcase, color: 'from-cyan-500 to-blue-500' },
    { label: 'Tests Taken', value: stats.testAttemptCount, icon: FaTrophy, color: 'from-blue-500 to-purple-500' },
    { label: 'Avg Score', value: stats.avgScore ? `${stats.avgScore}%` : 'N/A', icon: FaChartLine, color: 'from-purple-500 to-pink-500' },
    { label: 'Profile', value: completion + '%', icon: FaCheckCircle, color: 'from-green-500 to-emerald-500' },
  ];

  const getStatusIcon = (status) => {
    const statusLower = status?.toLowerCase() || '';
    if (statusLower.includes('interview') || statusLower === 'shortlisted') {
      return <FaClock className="text-yellow-500" />;
    } else if (statusLower === 'reviewed' || statusLower === 'under review') {
      return <FaEye className="text-blue-500" />;
    } else if (statusLower === 'pending' || statusLower === 'applied') {
      return <FaCheckCircle className="text-cyan-500" />;
    } else if (statusLower === 'rejected') {
      return <FaTimesCircle className="text-red-500" />;
    } else if (statusLower === 'accepted') {
      return <FaCheckCircle className="text-green-500" />;
    }
    return <FaClock className="text-gray-500" />;
  };

  const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase() || '';
    if (statusLower.includes('interview') || statusLower === 'shortlisted') {
      return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    } else if (statusLower === 'reviewed' || statusLower === 'under review') {
      return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    } else if (statusLower === 'pending' || statusLower === 'applied') {
      return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30';
    } else if (statusLower === 'rejected') {
      return 'bg-red-500/20 text-red-400 border-red-500/30';
    } else if (statusLower === 'accepted') {
      return 'bg-green-500/20 text-green-400 border-green-500/30';
    }
    return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const getRelativeTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays < 30) return `${diffDays} days ago`;
    return formatDate(dateString);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 px-4 py-10">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Greeting Section */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            Welcome Back, {userData.name?.split(" ")[0] || 'Candidate'}! 👋
          </h1>
          <p className="text-gray-400 mt-2 text-lg">Here's what's happening with your job search</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {dashboardStats.map((stat, index) => (
            <motion.div
              key={index}
              className="bg-gray-800 rounded-2xl p-6 border border-gray-700 hover:border-cyan-500/50 transition-colors duration-200"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">{stat.label}</p>
                  <p className="text-3xl font-bold text-white mt-2">{stat.value}</p>
                </div>
                <div className={`p-4 rounded-xl bg-gradient-to-br ${stat.color}`}>
                  <stat.icon className="text-2xl text-white" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      {/* Profile Completion Bar */}
      <motion.div
        className="bg-gray-800 rounded-2xl p-6 border border-gray-700"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-semibold text-white">Profile Completion</h3>
            <Link
              to="/candidate/edit-profile"
              className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <FaEdit /> Edit Profile
            </Link>
          </div>
          <div className="bg-gray-700 rounded-full h-4 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"
              initial={{ width: 0 }}
              animate={{ width: `${completion}%` }}
              transition={{ duration: 1, delay: 0.5 }}
            ></motion.div>
          </div>
          <p className="text-gray-400 text-sm mt-2">{completion}% Complete</p>
        </motion.div>

        {/* Resume Upload Section */}
        <Section title="Resume Management" icon={FaDownload}>
          <ResumeUpload />
        </Section>

        {/* Applied Jobs Section */}
        <Section title="Applied Jobs" icon={FaBriefcase}>
          {appliedJobs.length ? (
            <div className="space-y-4">
              {appliedJobs.map((application) => (
                <motion.div
                  key={application.id}
                  className="bg-gray-700/30 border border-gray-600 rounded-xl p-5 hover:border-cyan-500/50 transition-all"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                  whileHover={{ x: 5 }}
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start gap-3">
                        <div className="mt-1">
                          {getStatusIcon(application.status)}
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-white">{application.job.title}</h3>
                          <p className="text-gray-400 text-sm">{application.job.company}</p>
                          <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-400">
                            <span className="flex items-center gap-1">
                              📍 {application.job.location || 'Not specified'}
                            </span>
                            <span className="flex items-center gap-1">
                              💰 {application.job.salary || 'Not specified'}
                            </span>
                            <span className="flex items-center gap-1">
                              📅 Applied: {formatDate(application.appliedDate)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div>
                      <span className={`px-4 py-2 rounded-full text-sm font-medium border ${getStatusColor(application.status)}`}>
                        {application.status}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <EmptyState message="No job applications yet." action="Browse Jobs" link="/job-market" />
          )}
        </Section>

        {/* Test Results Section */}
        <Section title="Assessment Results" icon={FaTrophy}>
          {testResults.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {testResults.map((test) => (
                <motion.div
                  key={test.id}
                  className="bg-gradient-to-br from-gray-700/50 to-gray-800/50 border border-gray-600 rounded-xl p-5 hover:border-cyan-500/50 transition-all"
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  whileHover={{ scale: 1.05 }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <FaTrophy className="text-2xl text-yellow-500" />
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      test.score >= 90 ? 'bg-green-500/20 text-green-400' :
                      test.score >= 75 ? 'bg-blue-500/20 text-blue-400' :
                      test.score >= 60 ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {test.status}
                    </span>
                  </div>
                  <h3 className="font-semibold text-white mb-2">{test.name}</h3>
                  <p className="text-gray-400 text-xs mb-3">{test.job.company}</p>
                  <div className="flex items-center justify-between">
                    <p className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                      {test.score !== null ? `${test.score}%` : 'N/A'}
                    </p>
                    <p className="text-sm text-gray-400">{formatDate(test.submittedAt || test.startedAt)}</p>
                  </div>
                  {test.score !== null && (
                    <div className="mt-2 text-xs text-gray-400">
                      {test.correctAnswers}/{test.totalQuestions} correct
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          ) : (
            <EmptyState message="No test attempts yet." />
          )}
        </Section>

        {/* Job Recommendations Section */}
        <Section title="Recommended For You" icon={FaChartLine}>
          {recommendations.length ? (
            <div className="space-y-4">
              {recommendations.slice(0, 5).map((job) => (
                <motion.div
                  key={job.id}
                  className="bg-gradient-to-r from-cyan-900/20 to-blue-900/20 border border-cyan-500/30 rounded-xl p-5 hover:border-cyan-500 transition-all"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start gap-3">
                        <div className="bg-gradient-to-br from-cyan-500 to-blue-500 rounded-lg p-3">
                          <FaBriefcase className="text-white text-xl" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-lg font-semibold text-white">{job.title}</h3>
                            <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs font-semibold rounded-full">
                              {job.matchScore}% Match
                            </span>
                          </div>
                          <p className="text-gray-400 text-sm mb-2">{job.company}</p>
                          <div className="flex flex-wrap gap-3 text-sm text-gray-400">
                            <span>📍 {job.location || 'Not specified'}</span>
                            <span>💰 {job.salary || 'Not specified'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <Link
                      to={`/job/${job.id}`}
                      className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-6 py-3 rounded-lg transition-all font-medium text-center"
                    >
                      View & Apply
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <EmptyState message="No recommendations at the moment. Complete your profile to get personalized recommendations." />
          )}
        </Section>

        {/* Notifications Section */}
        <Section title="Recent Notifications" icon={FaBell}>
          {notifications.length ? (
            <div className="space-y-3">
              {notifications.map((note) => (
                <motion.div
                  key={note.id}
                  className={`rounded-xl p-4 border-l-4 ${
                    note.type === 'success' ? 'bg-green-900/20 border-green-500' :
                    note.type === 'error' ? 'bg-red-900/20 border-red-500' :
                    note.type === 'warning' ? 'bg-yellow-900/20 border-yellow-500' :
                    'bg-blue-900/20 border-blue-500'
                  }`}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex justify-between items-start gap-3">
                    <p className="text-gray-200 flex-1">{note.message}</p>
                    <span className="text-gray-400 text-xs whitespace-nowrap">{getRelativeTime(note.date)}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <EmptyState message="No notifications." />
          )}
        </Section>
      </div>
    </div>
  );
}

// Reusable Section Component
function Section({ title, icon: Icon, children }) {
  return (
    <motion.section
      className="bg-gray-800 rounded-2xl p-6 border border-gray-700"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
    >
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
        {Icon && <Icon className="text-cyan-400" />}
        {title}
      </h2>
      {children}
    </motion.section>
  );
}

// Empty State Component
function EmptyState({ message, action, link }) {
  return (
    <div className="text-center py-12">
      <p className="text-gray-400 mb-4 text-lg">{message}</p>
      {action && link && (
        <Link
          to={link}
          className="inline-block bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-6 py-3 rounded-lg transition-all font-medium"
        >
          {action}
        </Link>
      )}
    </div>
  );
}
