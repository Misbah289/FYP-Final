import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaUserTie, FaRobot, FaFileAlt, FaSearch, FaClipboardCheck, FaBrain, FaChartLine, FaShieldAlt } from "react-icons/fa";
import { fadeInUp, optimizedViewport } from "../../utils/animations";

const features = [
  {
    id: 1,
    title: "Employer Registration & Job Posting",
    description: "Employers can easily register, create company profiles, and post detailed job listings with requirements and benefits.",
    icon: FaUserTie,
    color: "from-cyan-500 to-blue-500",
    link: "/feature/employer-job-posting"
  },
  {
    id: 2,
    title: "Candidate Registration & Profile Creation",
    description: "Job seekers create comprehensive profiles with skills, experience, education, and certifications to showcase their expertise.",
    icon: FaRobot,
    color: "from-blue-500 to-purple-500",
    link: "/feature/candidate-profile"
  },
  {
    id: 3,
    title: "AI-Powered Resume Parsing",
    description: "Advanced AI algorithms automatically parse and analyze resumes to extract key information and match candidates with relevant jobs.",
    icon: FaFileAlt,
    color: "from-purple-500 to-pink-500",
    link: "/feature/ai-resume-parsing"
  },
  {
    id: 4,
    title: "Smart Job Search & Matching",
    description: "Intelligent job search with advanced filters and AI-powered recommendations based on skills, experience, and preferences.",
    icon: FaSearch,
    color: "from-pink-500 to-red-500",
    link: "/feature/job-search"
  },
  {
    id: 5,
    title: "AI-Based Skill Assessment",
    description: "Automated skill testing and evaluation with AI-powered proctoring to ensure fair and accurate candidate assessment.",
    icon: FaClipboardCheck,
    color: "from-green-500 to-emerald-500",
    link: "/feature/skill-assessment"
  },
  {
    id: 6,
    title: "Intelligent Candidate Screening",
    description: "AI-driven screening process that ranks candidates based on job requirements, skills match, and experience level.",
    icon: FaBrain,
    color: "from-yellow-500 to-orange-500",
    link: "/feature/candidate-screening"
  },
  {
    id: 7,
    title: "Analytics & Insights",
    description: "Comprehensive analytics dashboard for employers to track job performance, application metrics, and hiring trends.",
    icon: FaChartLine,
    color: "from-indigo-500 to-blue-500",
    link: "/feature/analytics"
  },
  {
    id: 8,
    title: "Secure & Compliant",
    description: "Enterprise-grade security with data encryption, privacy compliance, and secure authentication for all users.",
    icon: FaShieldAlt,
    color: "from-teal-500 to-cyan-500",
    link: "/feature/security"
  },
];

const FeaturesSection = () => {
  return (
    <motion.div 
      className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-16 px-6"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-7xl mx-auto">
        {/* Title Section */}
        <motion.div
          className="text-center mb-16"
          initial={{ y: -20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={optimizedViewport}
          transition={{ duration: 0.4 }}
        >
          <h2 className="text-5xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-4">
            Powerful Features
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Revolutionize your recruitment process with AI-powered automation and intelligent matching
          </p>
        </motion.div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Link key={feature.id} to={feature.link}>
              <motion.div
                className="bg-gray-800 border border-gray-700 hover:border-cyan-500/50 p-6 rounded-2xl shadow-lg group cursor-pointer h-full transition-all duration-200"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.03 }}
              >
                {/* Icon */}
                <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="text-2xl text-white" />
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold text-white mb-3 group-hover:text-cyan-400 transition-colors">
                  {feature.title}
                </h3>

                {/* Description */}
                <p className="text-gray-400 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            </Link>
          ))}
        </div>

        {/* Bottom CTA Section */}
        <motion.div 
          className="mt-16 bg-gradient-to-r from-cyan-900/30 to-blue-900/30 rounded-2xl p-8 border border-cyan-500/30 text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <h3 className="text-2xl font-bold text-white mb-4">
            Ready to Transform Your Hiring Process?
          </h3>
          <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
            Join thousands of companies using IT Catalyst to find the best talent efficiently and effectively.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <motion.a
              href="/signup"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white px-8 py-3 rounded-lg font-bold transition-all shadow-lg shadow-cyan-500/30"
            >
              Get Started Free
            </motion.a>
            <motion.a
              href="/job-market"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gray-700 hover:bg-gray-600 text-white px-8 py-3 rounded-lg font-bold transition-all"
            >
              Browse Jobs
            </motion.a>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default FeaturesSection;
