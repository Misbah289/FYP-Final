import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaUserGraduate, FaUser, FaFileAlt, FaRocket, FaStar, FaCheckCircle } from 'react-icons/fa';

const CandidateProfilePage = () => {
  const features = [
    {
      icon: FaUser,
      title: "Complete Profile",
      description: "Create a comprehensive profile with skills, experience, and education"
    },
    {
      icon: FaFileAlt,
      title: "Resume Upload",
      description: "Upload your resume and let AI parse your information"
    },
    {
      icon: FaRocket,
      title: "Get Discovered",
      description: "Be found by employers looking for your skills"
    },
    {
      icon: FaStar,
      title: "Showcase Skills",
      description: "Highlight your expertise and certifications"
    }
  ];

  const benefits = [
    "Create profiles in minutes",
    "AI-powered profile optimization",
    "Get matched with relevant jobs",
    "Track all your applications",
    "Receive personalized job recommendations",
    "Build your professional brand"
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
          <div className="inline-block p-4 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl mb-6">
            <FaUserGraduate className="text-6xl text-white" />
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-green-400 to-emerald-500 bg-clip-text text-transparent">
            Candidate Registration & Profile Creation
          </h1>
          <p className="text-gray-400 text-xl max-w-3xl mx-auto">
            Build your professional profile and get discovered by top employers. Showcase your skills and land your dream job.
          </p>
          <div className="mt-6 inline-block px-4 py-2 bg-green-500/20 rounded-full">
            <span className="text-green-400 font-semibold">🎓 For Job Seekers</span>
          </div>
        </motion.div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 hover:border-green-500/50 transition-all"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-start gap-4">
                <div className="bg-gradient-to-br from-green-500 to-emerald-500 p-3 rounded-xl">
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

        {/* Benefits */}
        <motion.div
          className="mb-16 bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-8"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
        >
          <h2 className="text-3xl font-bold mb-8 text-green-400 text-center">Why Create Your Profile?</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {benefits.map((benefit, index) => (
              <motion.div
                key={index}
                className="flex items-center gap-3"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <FaCheckCircle className="text-green-400 text-xl flex-shrink-0" />
                <span className="text-gray-300">{benefit}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          className="bg-gradient-to-r from-green-900/30 to-emerald-900/30 rounded-2xl p-8 border border-green-500/30 text-center"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
        >
          <h2 className="text-3xl font-bold mb-4">Start Your Career Journey Today</h2>
          <p className="text-gray-300 mb-6">
            Join thousands of professionals who found their dream jobs through IT Catalyst
          </p>
          <Link to="/signup">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-8 py-3 rounded-lg font-bold transition-all shadow-lg"
            >
              Create Your Profile
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default CandidateProfilePage;

