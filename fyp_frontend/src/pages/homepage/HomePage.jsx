import { motion } from 'framer-motion';
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import JobMarket from '../JobMarket';
import TeamSection from '../../components/TeamSection';
import { fadeInUp, staggerContainer, optimizedViewport } from '../../utils/animations';
import { FaBriefcase, FaUsers, FaChartLine, FaRocket, FaPlus } from 'react-icons/fa';

const HomePage = () => {
  const [userRole, setUserRole] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (userData && userData.role) {
      setUserRole(userData.role);
      setIsLoggedIn(true);
    }
  }, []);

  return (
    <div className="min-h-screen text-gray-100 overflow-hidden mb-10">
      {/* Simplified background - removed animated elements for performance */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-30">
        <div className="absolute rounded-full bg-cyan-500/20 w-96 h-96 -top-48 -left-48 blur-3xl"></div>
        <div className="absolute rounded-full bg-blue-500/20 w-96 h-96 top-1/2 right-0 blur-3xl"></div>
        <div className="absolute rounded-full bg-purple-500/20 w-96 h-96 bottom-0 left-1/3 blur-3xl"></div>
      </div>

      {/* Hero Section */}
      <section className="section-container relative z-10">
        <div className=" mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-12 items-center ">
          {/* Left Content */}
          <motion.div 
            className="space-y-6"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.h1 
              className="text-4xl md:text-5xl font-bold text-white"
              variants={fadeInUp}
            >
              Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">IT Catalyst</span>
            </motion.h1>
            
            <motion.h2 
              className="text-cyan-400 text-2xl font-medium"
              variants={fadeInUp}
            >
              <span className="inline-block bg-gradient-to-r from-cyan-600/20 to-blue-600/20 px-2 py-1 rounded-lg">
                Streamline recruitment with AI automation
              </span>
            </motion.h2>
            
            <motion.p 
              className="text-gray-300  max-w-xl leading-relaxed"
              variants={fadeInUp}
            >
              IT Catalyst revolutionizes hiring with end-to-end automation—from job posting to candidate screening, testing, and final selection—all powered by intelligent algorithms.
            </motion.p>
            
            <motion.div 
              className="flex flex-wrap gap-4"
              variants={fadeInUp}
            >
              {!isLoggedIn ? (
                <>
                  <Link to="/signup">
                    <button className="relative overflow-hidden group bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-6 py-3 rounded-xl border-2 border-cyan-400 hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 ease-in-out font-semibold shadow-lg hover:shadow-cyan-500/30">
                      <span className="relative z-10">Get Started</span>
                      <span className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                    </button>
                  </Link>
                  <Link to="/features">
                    <button className="relative overflow-hidden group bg-transparent text-white px-6 py-3 rounded-xl border-2 border-cyan-400 hover:bg-cyan-500/10 transition-all duration-300 ease-in-out font-semibold shadow-lg hover:shadow-cyan-500/20">
                      <span className="relative z-10">Learn More</span>
                      <span className="absolute inset-0 bg-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                    </button>
                  </Link>
                </>
              ) : userRole === 'employer' ? (
                <>
                  <Link to="/post-job">
                    <button className="relative overflow-hidden group bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-6 py-3 rounded-xl border-2 border-cyan-400 hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 ease-in-out font-semibold shadow-lg hover:shadow-cyan-500/30">
                      <span className="relative z-10">Post a Job</span>
                    </button>
                  </Link>
                  <Link to="/employer-dashboard">
                    <button className="relative overflow-hidden group bg-transparent text-white px-6 py-3 rounded-xl border-2 border-cyan-400 hover:bg-cyan-500/10 transition-all duration-300 ease-in-out font-semibold shadow-lg hover:shadow-cyan-500/20">
                      <span className="relative z-10">View Dashboard</span>
                    </button>
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/job-market">
                    <button className="relative overflow-hidden group bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-6 py-3 rounded-xl border-2 border-cyan-400 hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 ease-in-out font-semibold shadow-lg hover:shadow-cyan-500/30">
                      <span className="relative z-10">Browse Jobs</span>
                    </button>
                  </Link>
                  <Link to="/candidate-dashboard">
                    <button className="relative overflow-hidden group bg-transparent text-white px-6 py-3 rounded-xl border-2 border-cyan-400 hover:bg-cyan-500/10 transition-all duration-300 ease-in-out font-semibold shadow-lg hover:shadow-cyan-500/20">
                      <span className="relative z-10">My Dashboard</span>
                    </button>
                  </Link>
                </>
              )}
            </motion.div>
          </motion.div>

          {/* Right Logo/Image */}
          <motion.div 
            className="flex justify-center items-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <div className="relative w-80 h-80 rounded-3xl border-2 border-cyan-400/50 bg-gradient-to-br from-cyan-500/80 via-blue-500/80 to-fuchsia-600/80 flex items-center justify-center shadow-2xl shadow-cyan-500/30 gpu-accelerate">
              <div className="absolute inset-0 rounded-3xl bg-noise opacity-10"></div>
              <div className="text-center z-10">
                <div className="text-6xl font-bold mb-2 text-white">IT</div>
                <div className="text-3xl tracking-widest font-medium text-white">Catalyst</div>
                <div className="mt-4 text-sm text-gray-200 font-light tracking-wider">AI-Powered Recruitment</div>
              </div>
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-cyan-400 to-blue-500 opacity-20 blur-md -z-10"></div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Conditional Content Based on User Role */}
      {userRole === 'employer' ? (
        // Employer-Specific Content
        <section className="section-container relative z-10 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.h2 
              className="text-4xl font-bold text-center mb-4 bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={optimizedViewport}
              transition={{ duration: 0.4 }}
            >
              Find Top Talent Quickly
            </motion.h2>
            <p className="text-center text-gray-400 mb-12 max-w-2xl mx-auto">
              Post jobs, manage applications, and hire the best candidates with AI-powered tools
            </p>

            {/* Quick Actions for Employers */}
            <div className="grid md:grid-cols-3 gap-8 mb-16">
              <motion.div
                className="bg-gray-800 rounded-2xl p-6 border border-gray-700 hover:border-cyan-500/50 transition-colors duration-200"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="bg-gradient-to-br from-cyan-500 to-blue-500 w-16 h-16 rounded-xl flex items-center justify-center mb-4">
                  <FaPlus className="text-2xl text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Post Jobs</h3>
                <p className="text-gray-400 mb-4">Create detailed job listings and reach thousands of qualified candidates</p>
                <Link to="/post-job" className="text-cyan-400 hover:text-cyan-300 font-medium">
                  Post a Job →
                </Link>
              </motion.div>

              <motion.div
                className="bg-gray-800 rounded-2xl p-6 border border-gray-700 hover:border-cyan-500/50 transition-colors duration-200"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="bg-gradient-to-br from-blue-500 to-purple-500 w-16 h-16 rounded-xl flex items-center justify-center mb-4">
                  <FaUsers className="text-2xl text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Manage Applications</h3>
                <p className="text-gray-400 mb-4">Review, filter, and shortlist candidates efficiently</p>
                <Link to="/employer-dashboard" className="text-cyan-400 hover:text-cyan-300 font-medium">
                  View Applications →
                </Link>
              </motion.div>

              <motion.div
                className="bg-gray-800 rounded-2xl p-6 border border-gray-700 hover:border-cyan-500/50 transition-colors duration-200"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="bg-gradient-to-br from-purple-500 to-pink-500 w-16 h-16 rounded-xl flex items-center justify-center mb-4">
                  <FaChartLine className="text-2xl text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Track Performance</h3>
                <p className="text-gray-400 mb-4">Monitor job views, applications, and hiring metrics</p>
                <Link to="/employer-dashboard" className="text-cyan-400 hover:text-cyan-300 font-medium">
                  View Analytics →
                </Link>
              </motion.div>
            </div>

            {/* CTA for Employers */}
            <motion.div
              className="bg-gradient-to-r from-cyan-900/30 to-blue-900/30 rounded-2xl p-8 border border-cyan-500/30 text-center"
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={optimizedViewport}
              transition={{ duration: 0.4 }}
            >
              <FaBriefcase className="text-5xl text-cyan-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-3">Ready to Hire?</h3>
              <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
                Post your job now and get access to thousands of qualified IT professionals
              </p>
              <Link to="/post-job">
                <button className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white px-8 py-3 rounded-lg font-bold transition-all shadow-lg">
                  Post Your First Job
                </button>
              </Link>
            </motion.div>
          </div>
        </section>
      ) : (
        // Job Market Section for Candidates & Guests
        <section className="section-container relative z-10 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.h2 
              className="text-4xl font-bold text-center mb-16 bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={optimizedViewport}
              transition={{ duration: 0.4 }}
            >
              Latest Job Opportunities
            </motion.h2>
            <JobMarket />
          </div>
        </section>
      )}

      {/* Team Section */}
      <TeamSection />
    </div>
  );
};

export default HomePage;
