import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaSearch, FaFilter, FaStar, FaBullseye, FaCheckCircle } from 'react-icons/fa';

const JobSearch = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div className="text-center mb-16" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="inline-block p-4 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl mb-6">
            <FaSearch className="text-6xl text-white" />
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
            Smart Job Search & Matching
          </h1>
          <p className="text-gray-400 text-xl max-w-3xl mx-auto">
            Intelligent job search with advanced filters and AI-powered recommendations based on your skills and preferences.
          </p>
          <div className="mt-6 inline-block px-4 py-2 bg-yellow-500/20 rounded-full">
            <span className="text-yellow-400 font-semibold">🎓 For Job Seekers</span>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {[
            { icon: FaFilter, title: "Advanced Filters", desc: "Filter by location, salary, experience, and more" },
            { icon: FaStar, title: "AI Recommendations", desc: "Get personalized job suggestions based on your profile" },
            { icon: FaBullseye, title: "Match Score", desc: "See how well you match with each job" },
            { icon: FaCheckCircle, title: "One-Click Apply", desc: "Apply to jobs with a single click" }
          ].map((feature, index) => (
            <motion.div
              key={index}
              className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 hover:border-yellow-500/50 transition-all"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-start gap-4">
                <div className="bg-gradient-to-br from-yellow-500 to-orange-500 p-3 rounded-xl">
                  <feature.icon className="text-2xl text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-gray-400">{feature.desc}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div className="bg-gradient-to-r from-yellow-900/30 to-orange-900/30 rounded-2xl p-8 border border-yellow-500/30 text-center" initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }}>
          <h2 className="text-3xl font-bold mb-4">Start Your Job Search</h2>
          <p className="text-gray-300 mb-6">Browse thousands of opportunities tailored to your skills</p>
          <Link to="/job-market">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white px-8 py-3 rounded-lg font-bold transition-all shadow-lg">
              Browse Jobs
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default JobSearch;

