import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaChartLine, FaChartBar, FaChartPie, FaDownload } from 'react-icons/fa';

const Analytics = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div className="text-center mb-16" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="inline-block p-4 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-2xl mb-6">
            <FaChartLine className="text-6xl text-white" />
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-teal-400 to-cyan-500 bg-clip-text text-transparent">
            Analytics & Insights
          </h1>
          <p className="text-gray-400 text-xl max-w-3xl mx-auto">
            Comprehensive analytics dashboard for employers to track job performance, application metrics, and hiring trends.
          </p>
          <div className="mt-6 inline-block px-4 py-2 bg-teal-500/20 rounded-full">
            <span className="text-teal-400 font-semibold">👔 For Employers</span>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {[
            { icon: FaChartBar, title: "Application Metrics", desc: "Track views, applications, and conversion rates" },
            { icon: FaChartPie, title: "Candidate Demographics", desc: "Understand who's applying to your jobs" },
            { icon: FaChartLine, title: "Hiring Trends", desc: "Monitor hiring patterns and optimize your process" },
            { icon: FaDownload, title: "Export Reports", desc: "Download detailed reports for analysis" }
          ].map((feature, index) => (
            <motion.div key={index} className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 hover:border-teal-500/50 transition-all" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} whileHover={{ scale: 1.02 }}>
              <div className="flex items-start gap-4">
                <div className="bg-gradient-to-br from-teal-500 to-cyan-500 p-3 rounded-xl">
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

        <motion.div className="bg-gradient-to-r from-teal-900/30 to-cyan-900/30 rounded-2xl p-8 border border-teal-500/30 text-center" initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }}>
          <h2 className="text-3xl font-bold mb-4">Make Data-Driven Decisions</h2>
          <p className="text-gray-300 mb-6">Optimize your hiring with powerful analytics</p>
          <Link to="/employer-dashboard">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white px-8 py-3 rounded-lg font-bold transition-all shadow-lg">
              View Dashboard
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default Analytics;

