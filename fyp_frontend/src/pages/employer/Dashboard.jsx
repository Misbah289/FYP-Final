import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaBriefcase, FaUsers, FaChartLine, FaEye, FaPlus, FaMapMarkerAlt, FaDollarSign, FaClock, FaEdit, FaTrash } from 'react-icons/fa';
import { API_BASE_URL } from '../../services/api';

const EmployerDashboard = () => {
  const [postedJobs, setPostedJobs] = useState([]);
  const [userData, setUserData] = useState(null);
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalViews: 0,
    totalApplications: 0,
    activeJobs: 0
  });
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('userData'));
    const profile = JSON.parse(localStorage.getItem('employerProfile'));

    // Guard: Redirect if not logged in or wrong role
    if (!user || user.role !== 'employer') {
      navigate('/login');
      return;
    }

    // Guard: Redirect if profile not filled
    if (!profile || !profile.companyName || !profile.contactEmail || !profile.address) {
      navigate('/employer-profile');
      return;
    }

    setUserData(user);

    // Load posted jobs for this employer (local fallback)
    const jobs = JSON.parse(localStorage.getItem('postedJobs')) || [];
    const employerJobs = jobs.filter(job => job.employerEmail === user.email);
    setPostedJobs(employerJobs);

    // Fetch from backend
    (async () => {
      try {
        const token = user.accessToken || user.token;
        const res = await fetch(`${API_BASE_URL}/employer/jobs`, {
          headers: {
            ...(token && { Authorization: `Bearer ${token}` })
          }
        });
        const data = await res.json();
        if (res.ok && data.success && Array.isArray(data.data)) {
          const normalized = data.data.map(j => ({
            jobTitle: j.title,
            company: j.employer?.companyName || '',
            location: j.location,
            salary: j.salaryRange || j.salary,
            jobType: j.type,
            category: j.category,
            experienceLevel: j.experienceLevel,
            applicationDeadline: j.applicationDeadline,
            id: j.id,
            datePosted: new Date(j.createdAt).toLocaleDateString()
          }));
          setPostedJobs(prev => [...normalized, ...prev]);
          setStats(s => ({
            ...s,
            totalJobs: normalized.length + employerJobs.length,
            activeJobs: normalized.length + employerJobs.length
          }));
        }
      } catch (err) {
        console.error('Failed to fetch employer jobs', err);
      }
    })();

    // Calculate stats (with some dummy data for demonstration)
    setStats({
      totalJobs: employerJobs.length,
      totalViews: employerJobs.length * 45 + Math.floor(Math.random() * 50), // Simulate views
      totalApplications: employerJobs.length * 12 + Math.floor(Math.random() * 20), // Simulate applications
      activeJobs: employerJobs.length
    });
  }, [navigate]);

  const deleteJob = (jobToDelete) => {
    if (window.confirm('Are you sure you want to delete this job posting?')) {
      const jobs = JSON.parse(localStorage.getItem('postedJobs')) || [];
      const updatedJobs = jobs.filter(job => 
        !(job.jobTitle === jobToDelete.jobTitle && 
          job.employerEmail === jobToDelete.employerEmail &&
          job.datePosted === jobToDelete.datePosted)
      );
      localStorage.setItem('postedJobs', JSON.stringify(updatedJobs));
      
      // Refresh the page
      window.location.reload();
    }
  };

  if (!userData) return null;

  const statCards = [
    { 
      label: 'Total Jobs Posted', 
      value: stats.totalJobs, 
      icon: FaBriefcase, 
      color: 'from-cyan-500 to-blue-500',
      bgColor: 'bg-cyan-500/10'
    },
    { 
      label: 'Total Views', 
      value: stats.totalViews, 
      icon: FaEye, 
      color: 'from-blue-500 to-purple-500',
      bgColor: 'bg-blue-500/10'
    },
    { 
      label: 'Applications', 
      value: stats.totalApplications, 
      icon: FaUsers, 
      color: 'from-purple-500 to-pink-500',
      bgColor: 'bg-purple-500/10'
    },
    { 
      label: 'Active Jobs', 
      value: stats.activeJobs, 
      icon: FaChartLine, 
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-500/10'
    },
  ];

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
            Welcome Back, {userData.name?.split(" ")[0] || 'Employer'}! 👋
          </h1>
          <p className="text-gray-400 mt-2 text-lg">Manage your job postings and track applications</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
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

        {/* Quick Actions */}
        <motion.div 
          className="bg-gradient-to-r from-cyan-900/30 to-blue-900/30 rounded-2xl p-6 border border-cyan-500/30"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Ready to hire?</h3>
              <p className="text-gray-300">Post a new job and find the perfect candidate</p>
            </div>
            <Link
              to="/post-job"
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-8 py-4 rounded-xl font-bold flex items-center gap-3 transition-all shadow-lg shadow-cyan-500/30"
            >
              <FaPlus /> Post New Job
            </Link>
          </div>
        </motion.div>

        {/* Posted Jobs Section */}
        <motion.section 
          className="bg-gray-800 rounded-2xl p-6 border border-gray-700"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
        >
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <FaBriefcase className="text-cyan-400" />
            Your Job Postings
          </h2>

          {postedJobs.length === 0 ? (
            <div className="text-center py-16">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
              >
                <FaBriefcase className="text-6xl text-gray-600 mx-auto mb-4" />
              </motion.div>
              <p className="text-gray-400 text-lg mb-6">You haven't posted any jobs yet.</p>
              <Link
                to="/post-job"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-8 py-3 rounded-lg transition-all font-medium"
              >
                <FaPlus /> Post Your First Job
              </Link>
            </div>
          ) : (
            <div className="grid gap-6">
              {postedJobs.map((job, index) => (
                <motion.div
                  key={index}
                  className="bg-gradient-to-br from-gray-700 to-gray-800 rounded-xl border border-gray-600 hover:border-cyan-500/50 transition-colors duration-200 overflow-hidden"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.08 }}
                >
                  <div className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                      {/* Job Info */}
                      <div className="flex-1">
                        <div className="flex items-start gap-4 mb-4">
                          <div className="bg-gradient-to-br from-cyan-500 to-blue-500 rounded-lg p-3">
                            <FaBriefcase className="text-white text-2xl" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h3 className="text-xl font-semibold text-white mb-1">{job.jobTitle}</h3>
                                <p className="text-gray-400 text-sm">{job.company}</p>
                              </div>
                              <span className={`px-4 py-2 rounded-full text-sm font-medium border ${
                                job.jobType === 'full-time' ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' :
                                job.jobType === 'part-time' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                                'bg-purple-500/20 text-purple-400 border-purple-500/30'
                              }`}>
                                {job.jobType.charAt(0).toUpperCase() + job.jobType.slice(1).replace('-', ' ')}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Job Details */}
                        <div className="flex flex-wrap gap-4 text-sm text-gray-300 mb-4">
                          <div className="flex items-center gap-2">
                            <FaMapMarkerAlt className="text-cyan-400" />
                            <span>{job.location}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <FaDollarSign className="text-green-400" />
                            <span>{job.salary}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <FaClock className="text-yellow-400" />
                            <span>Posted: {job.datePosted}</span>
                          </div>
                          {job.category && (
                            <div className="flex items-center gap-2">
                              <span className="text-cyan-400">🏷️</span>
                              <span>{job.category}</span>
                            </div>
                          )}
                          {job.experienceLevel && (
                            <div className="flex items-center gap-2">
                              <span className="text-purple-400">🎯</span>
                              <span>{job.experienceLevel}</span>
                            </div>
                          )}
                          {job.applicationDeadline && (
                            <div className="flex items-center gap-2">
                              <span className="text-blue-400">⏳</span>
                              <span>Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}</span>
                            </div>
                          )}
                        </div>

                        {/* Job Description */}
                        <p className="text-gray-300 text-sm line-clamp-2 mb-4">
                          {job.description}
                        </p>

                        {/* Stats for this job */}
                        <div className="flex gap-4 text-sm">
                          <div className="bg-gray-900/50 px-4 py-2 rounded-lg">
                            <span className="text-gray-400">Views: </span>
                            <span className="text-white font-semibold">{Math.floor(Math.random() * 50) + 30}</span>
                          </div>
                          <div className="bg-gray-900/50 px-4 py-2 rounded-lg">
                            <span className="text-gray-400">Applications: </span>
                            <span className="text-white font-semibold">{Math.floor(Math.random() * 15) + 5}</span>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex lg:flex-col gap-3">
                        <Link
                          to={`/employer/jobs/${job.id}/applications`}
                          className="flex-1 lg:flex-none"
                        >
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-6 py-3 rounded-lg transition-all font-medium flex items-center justify-center gap-2"
                          >
                            <FaUsers /> View Applicants
                          </motion.button>
                        </Link>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => alert('Edit feature coming soon!')}
                          className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-lg transition-all font-medium flex items-center justify-center gap-2"
                        >
                          <FaEdit />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => deleteJob(job)}
                          className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg transition-all font-medium flex items-center justify-center gap-2"
                        >
                          <FaTrash />
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.section>

        {/* Tips Section */}
        <motion.div 
          className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-2xl p-6 border border-blue-500/30"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h3 className="text-xl font-bold text-white mb-4">💡 Tips for Better Job Postings</h3>
          <ul className="space-y-2 text-gray-300">
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-1">•</span>
              <span>Include clear job responsibilities and requirements</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-1">•</span>
              <span>Specify salary range to attract qualified candidates</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-1">•</span>
              <span>Highlight company culture and benefits</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-1">•</span>
              <span>Respond to applications promptly</span>
            </li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
};

export default EmployerDashboard;
