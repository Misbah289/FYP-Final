import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaBrain, FaFileAlt, FaMagic, FaRobot, FaCog, FaCheckCircle } from 'react-icons/fa';

const AIResumeParsing = () => {
  const features = [
    {
      icon: FaBrain,
      title: "Intelligent Parsing",
      description: "AI automatically extracts skills, experience, and education from resumes"
    },
    {
      icon: FaMagic,
      title: "Auto-Fill Profiles",
      description: "One-click profile completion from your resume"
    },
    {
      icon: FaRobot,
      title: "Smart Matching",
      description: "AI matches candidates with relevant job opportunities"
    },
    {
      icon: FaCog,
      title: "Continuous Learning",
      description: "System improves accuracy with every resume processed"
    }
  ];

  const howItWorks = [
    { step: "Upload", desc: "Upload your resume in PDF or DOC format" },
    { step: "Parse", desc: "AI extracts key information automatically" },
    { step: "Review", desc: "Verify and edit parsed information" },
    { step: "Match", desc: "Get matched with relevant opportunities" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-16 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="inline-block p-4 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl mb-6">
            <FaBrain className="text-6xl text-white" />
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
            AI-Powered Resume Parsing
          </h1>
          <p className="text-gray-400 text-xl max-w-3xl mx-auto">
            Advanced AI algorithms automatically parse and analyze resumes to extract key information and match candidates with relevant jobs.
          </p>
          <div className="mt-6 inline-block px-4 py-2 bg-purple-500/20 rounded-full">
            <span className="text-purple-400 font-semibold">🤖 For Everyone</span>
          </div>
        </motion.div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 hover:border-purple-500/50 transition-all"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-start gap-4">
                <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-3 rounded-xl">
                  <feature.icon className="text-2xl text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-gray-400">{feature.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* How It Works */}
        <motion.div
          className="mb-16"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
        >
          <h2 className="text-3xl font-bold text-center mb-12 text-purple-400">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-6">
            {howItWorks.map((item, index) => (
              <motion.div
                key={index}
                className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 text-center hover:border-purple-500/50 transition-all"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.15 }}
                whileHover={{ scale: 1.05 }}
              >
                <div className="bg-gradient-to-br from-purple-600 to-pink-600 w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {index + 1}
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.step}</h3>
                <p className="text-gray-400 text-sm">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Benefits for Different Users */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {/* For Candidates */}
          <motion.div
            className="bg-gradient-to-br from-green-900/30 to-emerald-900/30 rounded-2xl p-6 border border-green-500/30"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
          >
            <h3 className="text-2xl font-bold mb-4 text-green-400">For Candidates</h3>
            <ul className="space-y-3">
              {[
                "Save time with auto-filled profiles",
                "Get discovered by matching employers",
                "Ensure no detail is missed",
                "Update profiles instantly"
              ].map((benefit, i) => (
                <li key={i} className="flex items-start gap-3">
                  <FaCheckCircle className="text-green-400 mt-1 flex-shrink-0" />
                  <span className="text-gray-300">{benefit}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* For Employers */}
          <motion.div
            className="bg-gradient-to-br from-blue-900/30 to-cyan-900/30 rounded-2xl p-6 border border-blue-500/30"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
          >
            <h3 className="text-2xl font-bold mb-4 text-blue-400">For Employers</h3>
            <ul className="space-y-3">
              {[
                "Instantly screen hundreds of resumes",
                "Find candidates with exact skills",
                "Reduce hiring time significantly",
                "Make data-driven decisions"
              ].map((benefit, i) => (
                <li key={i} className="flex items-start gap-3">
                  <FaCheckCircle className="text-blue-400 mt-1 flex-shrink-0" />
                  <span className="text-gray-300">{benefit}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* CTA */}
        <motion.div
          className="bg-gradient-to-r from-purple-900/30 to-pink-900/30 rounded-2xl p-8 border border-purple-500/30 text-center"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
        >
          <h2 className="text-3xl font-bold mb-4">Experience AI-Powered Recruiting</h2>
          <p className="text-gray-300 mb-6">
            Let artificial intelligence do the heavy lifting in your recruitment process
          </p>
          <Link to="/signup">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-3 rounded-lg font-bold transition-all shadow-lg"
            >
              Get Started
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default AIResumeParsing;

