import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaUserTie, FaBriefcase, FaEdit, FaChartLine, FaUsers, FaCheckCircle } from 'react-icons/fa';

const EmployerJobPosting = () => {
  const features = [
    {
      icon: FaEdit,
      title: "Easy Job Creation",
      description: "Create detailed job listings in minutes with our intuitive interface"
    },
    {
      icon: FaUsers,
      title: "Reach Top Talent",
      description: "Your jobs are seen by thousands of qualified candidates"
    },
    {
      icon: FaChartLine,
      title: "Track Performance",
      description: "Monitor views, applications, and engagement metrics"
    },
    {
      icon: FaCheckCircle,
      title: "Quick Approval",
      description: "Jobs go live instantly after posting"
    }
  ];

  const steps = [
    { step: 1, title: "Create Account", desc: "Sign up as an employer" },
    { step: 2, title: "Complete Profile", desc: "Add company details" },
    { step: 3, title: "Post Job", desc: "Create your job listing" },
    { step: 4, title: "Manage Applications", desc: "Review and hire candidates" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-16 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-block p-4 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-2xl mb-6">
            <FaUserTie className="text-6xl text-white" />
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            Employer Registration & Job Posting
          </h1>
          <p className="text-gray-400 text-xl max-w-3xl mx-auto">
            Find the perfect candidates for your team. Post jobs, manage applications, and hire top talent efficiently.
          </p>
          <div className="mt-6 inline-block px-4 py-2 bg-blue-500/20 rounded-full">
            <span className="text-blue-400 font-semibold">👔 For Employers</span>
          </div>
        </motion.div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 hover:border-cyan-500/50 transition-all"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-start gap-4">
                <div className="bg-gradient-to-br from-cyan-500 to-blue-500 p-3 rounded-xl">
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
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl font-bold text-center mb-12 text-cyan-400">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-6">
            {steps.map((item, index) => (
              <motion.div
                key={index}
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.15 }}
              >
                <div className="bg-gradient-to-br from-cyan-600 to-blue-600 w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-gray-400 text-sm">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          className="bg-gradient-to-r from-cyan-900/30 to-blue-900/30 rounded-2xl p-8 border border-cyan-500/30 text-center"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl font-bold mb-4">Ready to Find Your Next Hire?</h2>
          <p className="text-gray-300 mb-6">
            Join hundreds of companies using IT Catalyst to build amazing teams
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/signup">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white px-8 py-3 rounded-lg font-bold transition-all shadow-lg"
              >
                Get Started
              </motion.button>
            </Link>
            <Link to="/post-job">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gray-700 hover:bg-gray-600 text-white px-8 py-3 rounded-lg font-bold transition-all"
              >
                Post a Job
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default EmployerJobPosting;

