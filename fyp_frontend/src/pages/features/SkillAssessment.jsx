import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaClipboardCheck, FaTrophy, FaCertificate, FaChartLine } from 'react-icons/fa';

const SkillAssessment = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div className="text-center mb-16" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="inline-block p-4 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl mb-6">
            <FaClipboardCheck className="text-6xl text-white" />
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent">
            AI-Based Skill Assessment
          </h1>
          <p className="text-gray-400 text-xl max-w-3xl mx-auto">
            Automated skill testing and evaluation with AI-powered proctoring to ensure fair and accurate candidate assessment.
          </p>
          <div className="mt-6 inline-block px-4 py-2 bg-indigo-500/20 rounded-full">
            <span className="text-indigo-400 font-semibold">🎓 For Job Seekers</span>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {[
            { icon: FaTrophy, title: "Prove Your Skills", desc: "Take tests to demonstrate your expertise" },
            { icon: FaCertificate, title: "Earn Badges", desc: "Get certified for your achievements" },
            { icon: FaChartLine, title: "Track Progress", desc: "Monitor your skill development over time" },
            { icon: FaClipboardCheck, title: "AI Proctoring", desc: "Fair testing environment for everyone" }
          ].map((feature, index) => (
            <motion.div key={index} className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 hover:border-indigo-500/50 transition-all" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} whileHover={{ scale: 1.02 }}>
              <div className="flex items-start gap-4">
                <div className="bg-gradient-to-br from-indigo-500 to-purple-500 p-3 rounded-xl">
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

        <motion.div className="bg-gradient-to-r from-indigo-900/30 to-purple-900/30 rounded-2xl p-8 border border-indigo-500/30 text-center" initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }}>
          <h2 className="text-3xl font-bold mb-4">Showcase Your Expertise</h2>
          <p className="text-gray-300 mb-6">Stand out with verified skills and certifications</p>
          <Link to="/signup">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-8 py-3 rounded-lg font-bold transition-all shadow-lg">
              Start Testing
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default SkillAssessment;

