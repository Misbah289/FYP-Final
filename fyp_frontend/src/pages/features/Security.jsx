import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaShieldAlt, FaLock, FaUserShield, FaCheckCircle } from 'react-icons/fa';

const Security = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div className="text-center mb-16" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="inline-block p-4 bg-gradient-to-br from-emerald-500 to-green-500 rounded-2xl mb-6">
            <FaShieldAlt className="text-6xl text-white" />
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-emerald-400 to-green-500 bg-clip-text text-transparent">
            Secure & Compliant
          </h1>
          <p className="text-gray-400 text-xl max-w-3xl mx-auto">
            Enterprise-grade security with data encryption, privacy compliance, and secure authentication for all users.
          </p>
          <div className="mt-6 inline-block px-4 py-2 bg-emerald-500/20 rounded-full">
            <span className="text-emerald-400 font-semibold">🔒 For Everyone</span>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {[
            { icon: FaLock, title: "Data Encryption", desc: "All data encrypted in transit and at rest" },
            { icon: FaUserShield, title: "Privacy First", desc: "GDPR and privacy law compliant" },
            { icon: FaShieldAlt, title: "Secure Authentication", desc: "Multi-factor authentication available" },
            { icon: FaCheckCircle, title: "Regular Audits", desc: "Security audits and penetration testing" }
          ].map((feature, index) => (
            <motion.div key={index} className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 hover:border-emerald-500/50 transition-all" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} whileHover={{ scale: 1.02 }}>
              <div className="flex items-start gap-4">
                <div className="bg-gradient-to-br from-emerald-500 to-green-500 p-3 rounded-xl">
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

        <motion.div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-8 mb-16" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}>
          <h2 className="text-2xl font-bold mb-6 text-emerald-400">Our Security Commitments</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              "256-bit SSL encryption",
              "Regular security updates",
              "Secure data centers",
              "Privacy policy compliance",
              "Secure payment processing",
              "24/7 security monitoring",
              "Data backup and recovery",
              "Access control management"
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <FaCheckCircle className="text-emerald-400" />
                <span className="text-gray-300">{item}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div className="bg-gradient-to-r from-emerald-900/30 to-green-900/30 rounded-2xl p-8 border border-emerald-500/30 text-center" initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }}>
          <h2 className="text-3xl font-bold mb-4">Your Data is Safe With Us</h2>
          <p className="text-gray-300 mb-6">We take security seriously so you can focus on finding the right talent</p>
          <Link to="/signup">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white px-8 py-3 rounded-lg font-bold transition-all shadow-lg">
              Join Securely
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default Security;

