import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaBrain, FaFilter, FaCheckCircle, FaChartBar } from 'react-icons/fa';

const CandidateScreening = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div className="text-center mb-16" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="inline-block p-4 bg-gradient-to-br from-red-500 to-pink-500 rounded-2xl mb-6">
            <FaBrain className="text-6xl text-white" />
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-red-400 to-pink-500 bg-clip-text text-transparent">
            Intelligent Candidate Screening
          </h1>
          <p className="text-gray-400 text-xl max-w-3xl mx-auto">
            AI-driven screening process that ranks candidates based on job requirements, skills match, and experience level.
          </p>
          <div className="mt-6 inline-block px-4 py-2 bg-red-500/20 rounded-full">
            <span className="text-red-400 font-semibold">👔 For Employers</span>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {[
            { icon: FaBrain, title: "AI-Powered Ranking", desc: "Automatically rank candidates by match quality" },
            { icon: FaFilter, title: "Smart Filtering", desc: "Filter candidates by skills, experience, and more" },
            { icon: FaCheckCircle, title: "Quick Decisions", desc: "Make hiring decisions faster and more accurately" },
            { icon: FaChartBar, title: "Match Scores", desc: "See detailed compatibility scores for each candidate" }
          ].map((feature, index) => (
            <motion.div key={index} className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 hover:border-red-500/50 transition-all" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} whileHover={{ scale: 1.02 }}>
              <div className="flex items-start gap-4">
                <div className="bg-gradient-to-br from-red-500 to-pink-500 p-3 rounded-xl">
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

        <motion.div className="bg-gradient-to-r from-red-900/30 to-pink-900/30 rounded-2xl p-8 border border-red-500/30 text-center" initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }}>
          <h2 className="text-3xl font-bold mb-4">Hire Smarter, Not Harder</h2>
          <p className="text-gray-300 mb-6">Let AI help you find the perfect candidates</p>
          <Link to="/signup">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white px-8 py-3 rounded-lg font-bold transition-all shadow-lg">
              Get Started
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default CandidateScreening;

