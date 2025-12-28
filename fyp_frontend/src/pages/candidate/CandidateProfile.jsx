import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaGraduationCap, FaBriefcase, FaCode, FaLink, FaFilePdf, FaCertificate, FaPlus, FaTrash } from 'react-icons/fa';
import { API_BASE_URL, apiRequest } from "../../services/api";

const CandidateProfile = () => {
  const navigate = useNavigate();
  const [skillInput, setSkillInput] = useState("");
  const [certInput, setCertInput] = useState("");
  
  const [profile, setProfile] = useState({
    profilePicture: "",
    contact: { name: "", email: "", phone: "" },
    address: "",
    education: "",
    experience: "",
    topSkills: [],
    certificates: [],
    portfolio: "",
    resume: "",
  });

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (userData) {
      setProfile(prev => ({
        ...prev,
        contact: {
          name: userData.name || "",
          email: userData.email || "",
          phone: prev.contact.phone
        }
      }));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      const reader = new FileReader();
      reader.onload = () => {
        setProfile((prev) => ({ ...prev, [name]: reader.result }));
      };
      reader.readAsDataURL(files[0]);
      if (name === 'resume') {
        uploadResume(files[0]);
      }
    } else {
      setProfile((prev) => ({ ...prev, [name]: value }));
    }
  };

  const uploadResume = async (file) => {
    console.log('📤 [CANDIDATE PROFILE] Starting resume upload...');
    console.log('📄 [CANDIDATE PROFILE] File:', file.name, 'Type:', file.type, 'Size:', (file.size / 1024).toFixed(2) + ' KB');
    
    try {
      const formData = new FormData();
      formData.append('resume', file);
      const tokenData = JSON.parse(localStorage.getItem('userData') || '{}');
      
      console.log('🔗 [CANDIDATE PROFILE] API URL:', `${API_BASE_URL}/candidate/upload`);
      console.log('🔐 [CANDIDATE PROFILE] Token available:', !!tokenData?.accessToken);
      
      const res = await fetch(`${API_BASE_URL}/candidate/upload`, {
        method: 'POST',
        headers: {
          ...(tokenData?.accessToken && { Authorization: `Bearer ${tokenData.accessToken}` })
        },
        body: formData
      });
      
      console.log('📡 [CANDIDATE PROFILE] Response status:', res.status, res.statusText);
      
      const data = await res.json();
      console.log('📦 [CANDIDATE PROFILE] Full response:', data);
      
      // Log parsing details
      if (data.data && data.data.parse) {
        const parseInfo = data.data.parse;
        console.log('🔍 [CANDIDATE PROFILE] Parse Status:', parseInfo.parseStatus);
        if (parseInfo.parseStatus === 'completed') {
          console.log('✅ [CANDIDATE PROFILE] Resume parsed successfully!');
          console.log('📊 [CANDIDATE PROFILE] Extracted Skills:', parseInfo.extractedSkills);
          console.log('📊 [CANDIDATE PROFILE] Extracted Education:', parseInfo.extractedEducation);
          console.log('📊 [CANDIDATE PROFILE] Extracted Experience:', parseInfo.extractedExperience);
          console.log('📊 [CANDIDATE PROFILE] Confidence Score:', parseInfo.confidenceScore);
        } else if (parseInfo.parseStatus === 'failed') {
          console.error('❌ [CANDIDATE PROFILE] Parsing failed!');
          console.error('❌ [CANDIDATE PROFILE] Error:', parseInfo.parseError);
          console.error('❌ [CANDIDATE PROFILE] Full parse object:', parseInfo);
        }
      } else {
        console.warn('⚠️ [CANDIDATE PROFILE] No parse data in response');
        console.warn('⚠️ [CANDIDATE PROFILE] Response structure:', Object.keys(data));
      }
      
      if (res.status === 401 && data?.message === 'Token has expired') {
        const refreshToken = tokenData?.refreshToken;
        if (refreshToken) {
          const r = await fetch(`${API_BASE_URL}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken })
          });
          const rd = await r.json();
          if (r.ok && rd.success && rd.data?.accessToken) {
            const updated = { ...tokenData, accessToken: rd.data.accessToken };
            localStorage.setItem('userData', JSON.stringify(updated));
            const retry = await fetch(`${API_BASE_URL}/candidate/upload`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${rd.data.accessToken}` },
              body: formData
            });
            const retryData = await retry.json();
            if (retry.ok && retryData.success && retryData.data?.parse) {
              const p = retryData.data.parse;
              
              // Handle Skills
              let skills = [];
              if (p.extractedSkills) {
                if (Array.isArray(p.extractedSkills)) {
                  skills = p.extractedSkills;
                } else if (typeof p.extractedSkills === 'string') {
                  skills = p.extractedSkills.split(',').map(s => s.trim()).filter(s => s.length > 0);
                }
              }
              
              // Handle Education
              let educationText = '';
              if (p.extractedEducation) {
                if (Array.isArray(p.extractedEducation)) {
                  educationText = p.extractedEducation.map(e => {
                    if (typeof e === 'string') return e;
                    return `${e.degree || ''} ${e.institution || ''} ${e.field || ''} ${e.year || ''}`.trim();
                  }).filter(e => e.length > 0).join('; ');
                } else if (typeof p.extractedEducation === 'string') {
                  educationText = p.extractedEducation;
                }
              }
              
              // Handle Experience
              let experienceText = '';
              if (p.extractedExperience) {
                if (Array.isArray(p.extractedExperience)) {
                  experienceText = p.extractedExperience.map(ex => {
                    if (typeof ex === 'string') return ex;
                    return `${ex.title || ex.role || ''} at ${ex.company || ''} ${ex.duration || ''}`.trim();
                  }).filter(ex => ex.length > 0).join('; ');
                } else if (typeof p.extractedExperience === 'string') {
                  experienceText = p.extractedExperience;
                }
              }
              
              // Handle Certifications
              let certifications = [];
              if (p.extractedCertifications) {
                if (Array.isArray(p.extractedCertifications)) {
                  certifications = p.extractedCertifications;
                } else if (typeof p.extractedCertifications === 'string') {
                  certifications = p.extractedCertifications.split(',').map(c => c.trim()).filter(c => c.length > 0);
                }
              }
              
              setProfile(prev => ({
                ...prev,
                topSkills: skills.length > 0 ? skills : prev.topSkills,
                education: educationText || prev.education,
                experience: experienceText || prev.experience,
                certificates: certifications.length > 0 ? certifications : prev.certificates,
                resume: retryData.data?.resumeUrl || prev.resume
              }));
              
              alert('✅ Resume parsed successfully! Form fields have been auto-filled. Please review and save.');
              return;
            }
          }
        }
      }
      if (res.ok && data.success && data.data?.parse) {
        const p = data.data.parse;
        
        // Handle Skills - can be string (comma-separated) or array
        let skills = [];
        if (p.extractedSkills) {
          if (Array.isArray(p.extractedSkills)) {
            skills = p.extractedSkills;
          } else if (typeof p.extractedSkills === 'string') {
            // Split comma-separated string and clean
            skills = p.extractedSkills.split(',').map(s => s.trim()).filter(s => s.length > 0);
          }
        }
        
        // Handle Education - format as string for display
        let educationText = '';
        if (p.extractedEducation) {
          if (Array.isArray(p.extractedEducation)) {
            educationText = p.extractedEducation.map(e => {
              if (typeof e === 'string') return e;
              return `${e.degree || ''} ${e.institution || ''} ${e.field || ''} ${e.year || ''}`.trim();
            }).filter(e => e.length > 0).join('; ');
          } else if (typeof p.extractedEducation === 'string') {
            educationText = p.extractedEducation;
          }
        }
        
        // Handle Experience - format as string for display
        let experienceText = '';
        if (p.extractedExperience) {
          if (Array.isArray(p.extractedExperience)) {
            experienceText = p.extractedExperience.map(ex => {
              if (typeof ex === 'string') return ex;
              return `${ex.title || ex.role || ''} at ${ex.company || ''} ${ex.duration || ''}`.trim();
            }).filter(ex => ex.length > 0).join('; ');
          } else if (typeof p.extractedExperience === 'string') {
            experienceText = p.extractedExperience;
          }
        }
        
        // Handle Certifications - convert to array
        let certifications = [];
        if (p.extractedCertifications) {
          if (Array.isArray(p.extractedCertifications)) {
            certifications = p.extractedCertifications;
          } else if (typeof p.extractedCertifications === 'string') {
            // Split comma-separated string and clean
            certifications = p.extractedCertifications.split(',').map(c => c.trim()).filter(c => c.length > 0);
          }
        }
        
        // Auto-fill all form fields
        setProfile(prev => ({
          ...prev,
          topSkills: skills.length > 0 ? skills : prev.topSkills,
          education: educationText || prev.education,
          experience: experienceText || prev.experience,
          certificates: certifications.length > 0 ? certifications : prev.certificates,
          resume: data.data.resumeUrl || prev.resume
        }));
        
        // Show success message
        alert('✅ Resume parsed successfully! Form fields have been auto-filled. Please review and save.');
        console.log('✅ [CANDIDATE PROFILE] Form auto-filled with parsed data:', {
          skills: skills.length,
          education: educationText,
          experience: experienceText,
          certifications: certifications.length
        });
      }
    } catch (err) {
      console.error('Resume upload parse failed', err);
    }
  };

  const handleContactChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      contact: { ...prev.contact, [name]: value }
    }));
  };

  const addSkill = () => {
    if (skillInput.trim() && !profile.topSkills.includes(skillInput.trim())) {
      setProfile(prev => ({
        ...prev,
        topSkills: [...prev.topSkills, skillInput.trim()]
      }));
      setSkillInput("");
    }
  };

  const removeSkill = (skillToRemove) => {
    setProfile(prev => ({
      ...prev,
      topSkills: prev.topSkills.filter(skill => skill !== skillToRemove)
    }));
  };

  const addCertificate = () => {
    if (certInput.trim() && !profile.certificates.includes(certInput.trim())) {
      setProfile(prev => ({
        ...prev,
        certificates: [...prev.certificates, certInput.trim()]
      }));
      setCertInput("");
    }
  };

  const removeCertificate = (certToRemove) => {
    setProfile(prev => ({
      ...prev,
      certificates: prev.certificates.filter(cert => cert !== certToRemove)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!profile.contact.name || !profile.contact.email) {
      alert("Please fill in name and email!");
      return;
    }
    if (profile.topSkills.length === 0) {
      alert("Please add at least one skill!");
      return;
    }
    try {
      const tokenData = JSON.parse(localStorage.getItem('userData') || '{}');
      const payload = {
        phone: profile.contact.phone || '',
        skills: profile.topSkills,
        experience: profile.experience ? [{ text: profile.experience }] : [],
        education: profile.education ? [{ text: profile.education }] : []
      };
      const data = await apiRequest(`${API_BASE_URL}/candidate/profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      localStorage.setItem("candidateProfile", JSON.stringify(profile));
      alert("Profile saved successfully! Redirecting to dashboard...");
      navigate("/candidate-dashboard");
    } catch (err) {
      console.error('Save profile error', err);
      if (String(err.message).includes('Token has expired')) {
        alert('Session expired. Please login again.');
        navigate('/login');
        return;
      }
      alert(err.message);
    }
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
              <FaUser className="text-white" />
              Complete Your Profile
            </h2>
            <p className="text-center text-cyan-100 mt-2">Let employers know who you are</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {/* Profile Picture */}
            <motion.div 
              className="flex flex-col items-center mb-6"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <label className="block mb-3 font-medium text-cyan-400 text-lg">Profile Picture</label>
              <div className="relative">
                {profile.profilePicture ? (
                  <img 
                    src={profile.profilePicture} 
                    alt="Profile" 
                    className="w-32 h-32 rounded-full object-cover border-4 border-cyan-500 shadow-lg"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-gray-700 border-4 border-cyan-500/50 flex items-center justify-center">
                    <FaUser className="text-5xl text-gray-500" />
                  </div>
                )}
                <input 
                  type="file" 
                  name="profilePicture" 
                  accept="image/*" 
                  onChange={handleChange}
                  className="mt-4"
                  id="profilePic"
                />
              </div>
            </motion.div>

            {/* Contact Information */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <h3 className="text-xl font-semibold text-cyan-400 mb-4 flex items-center gap-2">
                <FaEnvelope /> Contact Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-300">Full Name *</label>
                  <div className="relative">
                    <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cyan-500" />
                    <input
                      type="text"
                      name="name"
                      required
                      value={profile.contact.name}
                      onChange={handleContactChange}
                      className="w-full pl-10 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                      placeholder="John Doe"
                    />
                  </div>
                </div>
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-300">Email *</label>
                  <div className="relative">
                    <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cyan-500" />
                    <input
                      type="email"
                      name="email"
                      required
                      value={profile.contact.email}
                      onChange={handleContactChange}
                      className="w-full pl-10 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block mb-2 text-sm font-medium text-gray-300">Phone</label>
                  <div className="relative">
                    <FaPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cyan-500" />
                    <input
                      type="tel"
                      name="phone"
                      value={profile.contact.phone}
                      onChange={handleContactChange}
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
                <FaMapMarkerAlt /> Address
              </label>
              <input
                type="text"
                name="address"
                value={profile.address}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                placeholder="City, Country"
              />
            </div>

            {/* Education */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <label className="block mb-2 text-lg font-semibold text-cyan-400 flex items-center gap-2">
                <FaGraduationCap /> Education
              </label>
              <input
                type="text"
                name="education"
                value={profile.education}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                placeholder="e.g., BS Computer Science - University Name"
              />
            </div>

            {/* Experience */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <label className="block mb-2 text-lg font-semibold text-cyan-400 flex items-center gap-2">
                <FaBriefcase /> Work Experience
              </label>
              <textarea
                name="experience"
                value={profile.experience}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                rows="4"
                placeholder="Describe your work experience..."
              ></textarea>
            </div>

            {/* Skills */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <label className="block mb-3 text-lg font-semibold text-cyan-400 flex items-center gap-2">
                <FaCode /> Top Skills *
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                  placeholder="Add a skill (e.g., React, Python, AWS)"
                />
                <motion.button
                  type="button"
                  onClick={addSkill}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 rounded-lg font-medium flex items-center gap-2 transition-colors"
                >
                  <FaPlus /> Add
                </motion.button>
              </div>
              <div className="flex flex-wrap gap-2">
                {profile.topSkills.map((skill, index) => (
                  <motion.span
                    key={index}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-full text-sm font-medium flex items-center gap-2"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="hover:text-red-300 transition-colors"
                    >
                      <FaTrash className="text-xs" />
                    </button>
                  </motion.span>
                ))}
              </div>
              {profile.topSkills.length === 0 && (
                <p className="text-gray-400 text-sm mt-2">No skills added yet. Add at least one skill.</p>
              )}
            </div>

            {/* Certificates */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <label className="block mb-3 text-lg font-semibold text-cyan-400 flex items-center gap-2">
                <FaCertificate /> Certificates (Optional)
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={certInput}
                  onChange={(e) => setCertInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCertificate())}
                  className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                  placeholder="Add a certificate"
                />
                <motion.button
                  type="button"
                  onClick={addCertificate}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 rounded-lg font-medium flex items-center gap-2 transition-colors"
                >
                  <FaPlus /> Add
                </motion.button>
              </div>
              <div className="flex flex-wrap gap-2">
                {profile.certificates.map((cert, index) => (
                  <motion.span
                    key={index}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full text-sm font-medium flex items-center gap-2"
                  >
                    {cert}
                    <button
                      type="button"
                      onClick={() => removeCertificate(cert)}
                      className="hover:text-red-300 transition-colors"
                    >
                      <FaTrash className="text-xs" />
                    </button>
                  </motion.span>
                ))}
              </div>
            </div>

            {/* Portfolio */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <label className="block mb-2 text-lg font-semibold text-cyan-400 flex items-center gap-2">
                <FaLink /> Portfolio Link (Optional)
              </label>
              <input
                type="url"
                name="portfolio"
                value={profile.portfolio}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                placeholder="https://yourportfolio.com"
              />
            </div>

            {/* Resume Upload */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-cyan-500/20">
              <label className="block mb-2 text-lg font-semibold text-cyan-400 flex items-center gap-2">
                <FaFilePdf /> Upload Resume (PDF)
              </label>
              <input
                type="file"
                name="resume"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleChange}
                className="w-full text-gray-300"
              />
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

export default CandidateProfile;
