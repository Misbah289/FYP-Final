import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaUsers, FaBriefcase, FaChartBar, FaUserTie, FaUserGraduate, FaShieldAlt } from 'react-icons/fa';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalEmployers: 0,
    totalCandidates: 0,
    totalJobs: 0
  });
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('userData'));

    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }

    const allUsers = JSON.parse(localStorage.getItem('allUsers')) || [];
    const allJobs = JSON.parse(localStorage.getItem('postedJobs')) || [];

    setUsers(allUsers);
    setJobs(allJobs);

    // Calculate stats
    setStats({
      totalUsers: allUsers.length,
      totalEmployers: allUsers.filter(u => u.role === 'employer').length,
      totalCandidates: allUsers.filter(u => u.role === 'candidate').length,
      totalJobs: allJobs.length
    });
  }, [navigate]);

  const statCards = [
    { 
      label: 'Total Users', 
      value: stats.totalUsers, 
      icon: FaUsers, 
      color: 'from-cyan-500 to-blue-500' 
    },
    { 
      label: 'Employers', 
      value: stats.totalEmployers, 
      icon: FaUserTie, 
      color: 'from-blue-500 to-purple-500' 
    },
    { 
      label: 'Candidates', 
      value: stats.totalCandidates, 
      icon: FaUserGraduate, 
      color: 'from-purple-500 to-pink-500' 
    },
    { 
      label: 'Total Jobs', 
      value: stats.totalJobs, 
      icon: FaBriefcase, 
      color: 'from-green-500 to-emerald-500' 
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white px-4 py-10">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent flex items-center justify-center gap-3">
            <FaShieldAlt className="text-cyan-400" />
            Admin Dashboard
          </h1>
          <p className="text-gray-400 mt-2 text-lg">System Overview & Management</p>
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

        {/* Main Content Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Users Panel */}
          <motion.section 
            className="bg-gray-800 rounded-2xl p-6 border border-gray-700"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="text-2xl font-bold text-cyan-400 mb-6 flex items-center gap-2">
              <FaUsers /> Registered Users
            </h3>
            {users.length === 0 ? (
              <div className="text-center py-12">
                <FaUsers className="text-5xl text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No users registered yet.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {users.map((u, i) => (
                  <motion.div
                    key={i}
                    className="bg-gray-700/30 border border-gray-600 rounded-xl p-4 hover:border-cyan-500/50 transition-all"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-white">{u.name}</h4>
                        <p className="text-sm text-gray-400">{u.email}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        u.role === 'employer' ? 'bg-blue-500/20 text-blue-400' :
                        u.role === 'candidate' ? 'bg-green-500/20 text-green-400' :
                        'bg-purple-500/20 text-purple-400'
                      }`}>
                        {u.role.charAt(0).toUpperCase() + u.role.slice(1)}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.section>

          {/* Jobs Panel */}
          <motion.section 
            className="bg-gray-800 rounded-2xl p-6 border border-gray-700"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="text-2xl font-bold text-cyan-400 mb-6 flex items-center gap-2">
              <FaBriefcase /> Posted Jobs
            </h3>
            {jobs.length === 0 ? (
              <div className="text-center py-12">
                <FaBriefcase className="text-5xl text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No jobs posted yet.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {jobs.map((job, i) => (
                  <motion.div
                    key={i}
                    className="bg-gray-700/30 border border-gray-600 rounded-xl p-4 hover:border-cyan-500/50 transition-all"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <div>
                      <h4 className="font-semibold text-white">{job.jobTitle}</h4>
                      <p className="text-sm text-gray-400 mt-1">{job.company}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                        <span>📍 {job.location}</span>
                        <span>📅 {job.datePosted}</span>
                        <span className={`px-2 py-1 rounded-full ${
                          job.jobType === 'full-time' ? 'bg-cyan-500/20 text-cyan-400' :
                          job.jobType === 'part-time' ? 'bg-blue-500/20 text-blue-400' :
                          'bg-purple-500/20 text-purple-400'
                        }`}>
                          {job.jobType}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.section>
        </div>

        {/* Analytics Section */}
        <motion.div 
          className="bg-gradient-to-r from-cyan-900/30 to-blue-900/30 rounded-2xl p-6 border border-cyan-500/30"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <FaChartBar className="text-cyan-400" />
            System Statistics
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-800/50 rounded-xl p-4 text-center">
              <p className="text-gray-400 text-sm">Employer-to-Candidate Ratio</p>
              <p className="text-2xl font-bold text-cyan-400 mt-2">
                {stats.totalEmployers > 0 && stats.totalCandidates > 0 
                  ? `1:${Math.round(stats.totalCandidates / stats.totalEmployers)}` 
                  : 'N/A'}
              </p>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-4 text-center">
              <p className="text-gray-400 text-sm">Avg Jobs per Employer</p>
              <p className="text-2xl font-bold text-blue-400 mt-2">
                {stats.totalEmployers > 0 ? Math.round(stats.totalJobs / stats.totalEmployers * 10) / 10 : '0'}
              </p>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-4 text-center">
              <p className="text-gray-400 text-sm">Active Users</p>
              <p className="text-2xl font-bold text-green-400 mt-2">{stats.totalUsers}</p>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-4 text-center">
              <p className="text-gray-400 text-sm">Platform Activity</p>
              <p className="text-2xl font-bold text-purple-400 mt-2">
                {stats.totalJobs > 0 ? 'High' : 'Low'}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Custom Scrollbar Styles */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(75, 85, 99, 0.3);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(6, 182, 212, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(6, 182, 212, 0.7);
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
