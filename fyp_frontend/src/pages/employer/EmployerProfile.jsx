import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FaBuilding, FaEnvelope, FaPhone, FaMapMarkerAlt, FaGlobe, FaImage } from 'react-icons/fa';

const EmployerProfile = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    companyName: "",
    contactEmail: "",
    contactPhone: "",
    address: "",
    website: "",
    companyDescription: "",
    industry: "",
    companySize: "",
    profilePic: "",
  });

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (userData && userData.email) {
      setForm(prev => ({
        ...prev,
        contactEmail: userData.email
      }));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      const reader = new FileReader();
      reader.onload = () => {
        setForm((prev) => ({ ...prev, [name]: reader.result }));
      };
      reader.readAsDataURL(files[0]);
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!form.companyName || !form.contactEmail || !form.address) {
      alert("Please fill in all required fields!");
      return;
    }

    localStorage.setItem("employerProfile", JSON.stringify(form));
    alert("Profile saved successfully! Redirecting to dashboard...");
    navigate("/employer-dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-12 px-4">
      <motion.div 
        className="max-w-4xl mx-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-2xl border border-cyan-500/20 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-cyan-600 to-blue-600 p-6">
            <h2 className="text-3xl font-bold text-center text-white flex items-center justify-center gap-3">
              <FaBuilding className="text-white" />
              Complete Company Profile
            </h2>
            <p className="text-center text-cyan-100 mt-2">Tell candidates about your company</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {/* Company Logo */}
            <motion.div 
              className="flex flex-col items-center mb-6"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <label className="block mb-3 font-medium text-cyan-400 text-lg">Company Logo</label>
              <div className="relative">
                {form.profilePic ? (
                  <img 
                    src={form.profilePic} 
                    alt="Company Logo" 
                    className="w-32 h-32 rounded-full object-cover border-4 border-cyan-500 shadow-lg"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-gray-700 border-4 border-cyan-500/50 flex items-center justify-center">
                    <FaBuilding className="text-5xl text-gray-500" />
                  </div>
                )}
                <input 
                  type="file" 
                  name="profilePic" 
                  accept="image/*" 
                  onChange={handleChange}
                  className="mt-4"
                />
              </div>
            </motion.div>

            {/* Company Name */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <label className="block mb-2 text-lg font-semibold text-cyan-400 flex items-center gap-2">
                <FaBuilding /> Company Name *
              </label>
              <input
                type="text"
                name="companyName"
                required
                value={form.companyName}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                placeholder="e.g., Tech Solutions Inc."
              />
            </div>

            {/* Contact Information */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <h3 className="text-xl font-semibold text-cyan-400 mb-4 flex items-center gap-2">
                <FaEnvelope /> Contact Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-300">Contact Email *</label>
                  <div className="relative">
                    <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cyan-500" />
                    <input
                      type="email"
                      name="contactEmail"
                      required
                      value={form.contactEmail}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                      placeholder="contact@company.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-300">Contact Phone</label>
                  <div className="relative">
                    <FaPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cyan-500" />
                    <input
                      type="tel"
                      name="contactPhone"
                      value={form.contactPhone}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                      placeholder="+92 300 1234567"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <label className="block mb-2 text-lg font-semibold text-cyan-400 flex items-center gap-2">
                <FaMapMarkerAlt /> Company Address *
              </label>
              <input
                type="text"
                name="address"
                required
                value={form.address}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                placeholder="City, Country"
              />
            </div>

            {/* Website */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <label className="block mb-2 text-lg font-semibold text-cyan-400 flex items-center gap-2">
                <FaGlobe /> Company Website
              </label>
              <input
                type="url"
                name="website"
                value={form.website}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                placeholder="https://www.yourcompany.com"
              />
            </div>

            {/* Industry & Company Size */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
                <label className="block mb-2 text-lg font-semibold text-cyan-400">Industry</label>
                <select
                  name="industry"
                  value={form.industry}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                >
                  <option value="">Select Industry</option>
                  <option value="technology">Technology</option>
                  <option value="finance">Finance</option>
                  <option value="healthcare">Healthcare</option>
                  <option value="education">Education</option>
                  <option value="retail">Retail</option>
                  <option value="manufacturing">Manufacturing</option>
                  <option value="consulting">Consulting</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
                <label className="block mb-2 text-lg font-semibold text-cyan-400">Company Size</label>
                <select
                  name="companySize"
                  value={form.companySize}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                >
                  <option value="">Select Size</option>
                  <option value="1-10">1-10 employees</option>
                  <option value="11-50">11-50 employees</option>
                  <option value="51-200">51-200 employees</option>
                  <option value="201-500">201-500 employees</option>
                  <option value="501-1000">501-1000 employees</option>
                  <option value="1000+">1000+ employees</option>
                </select>
              </div>
            </div>

            {/* Company Description */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <label className="block mb-2 text-lg font-semibold text-cyan-400">Company Description</label>
              <textarea
                name="companyDescription"
                value={form.companyDescription}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                rows="5"
                placeholder="Tell us about your company, culture, and values..."
              ></textarea>
            </div>

            {/* Submit Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full mt-6 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white rounded-lg font-bold text-lg shadow-lg shadow-cyan-500/30 transition-all"
            >
              Save Profile & Go to Dashboard
            </motion.button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default EmployerProfile;
