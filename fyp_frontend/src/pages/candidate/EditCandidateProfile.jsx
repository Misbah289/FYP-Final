import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from 'axios';

const EditCandidateProfile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    currentPosition: "",
    totalExperience: 0,
    bio: "",
    skills: "",
    education: [],
    experience: []
  });

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  // Load profile data - either from resume parsing or existing profile
  useEffect(() => {
    const loadProfile = async () => {
      // Check if we have parsed data from resume upload
      if (location.state?.fromResume && location.state?.parsedData) {
        const parsed = location.state.parsedData;
        console.log('Loading parsed data:', parsed);

        setProfile({
          name: parsed.name || "",
          email: parsed.email || "",
          phone: parsed.phone || "",
          address: parsed.address || "",
          currentPosition: parsed.currentPosition || "",
          totalExperience: parsed.totalExperience || 0,
          bio: parsed.bio || "",
          skills: Array.isArray(parsed.skills) ? parsed.skills.join(', ') : (parsed.skills || ""),
          education: parsed.education || [],
          experience: parsed.experience || []
        });

        // Show success message
        setSaveStatus({
          type: 'info',
          message: 'Profile auto-filled from your resume! Please review and save.'
        });

        return;
      }

      // Load existing profile from backend
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          return;
        }

        const response = await axios.get(`${API_URL}/api/candidate/profile`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.data.success && response.data.data) {
          const data = response.data.data;
          setProfile({
            name: data.name || "",
            email: data.email || "",
            phone: data.phone || "",
            address: data.address || "",
            currentPosition: data.currentPosition || "",
            totalExperience: data.totalExperience || 0,
            bio: data.bio || "",
            skills: data.skills || "",
            education: data.education || [],
            experience: data.experience || []
          });
        }
      } catch (error) {
        console.error('Error loading profile:', error);
      }
    };

    loadProfile();
  }, [location, navigate, API_URL]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveStatus(null);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      // Prepare data for API
      const profileData = {
        phone: profile.phone,
        address: profile.address,
        currentPosition: profile.currentPosition,
        totalExperience: parseFloat(profile.totalExperience) || 0,
        bio: profile.bio,
        skills: profile.skills,
        education: profile.education,
        experience: profile.experience
      };

      console.log('Saving profile:', profileData);

      const response = await axios.post(
        `${API_URL}/api/candidate/profile`,
        profileData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        setSaveStatus({
          type: 'success',
          message: 'Profile saved successfully!'
        });

        // Redirect to profile view after 2 seconds
        setTimeout(() => {
          navigate('/candidate-profile');
        }, 2000);
      }

    } catch (error) {
      console.error('Save profile error:', error);
      setSaveStatus({
        type: 'error',
        message: error.response?.data?.message || 'Failed to save profile'
      });
    } finally {
      setSaving(false);
    }
  };

  const addEducationEntry = () => {
    setProfile(prev => ({
      ...prev,
      education: [...prev.education, { degree: '', institution: '', year: '', field: '' }]
    }));
  };

  const removeEducationEntry = (index) => {
    setProfile(prev => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
  };

  const handleEducationChange = (index, field, value) => {
    setProfile(prev => ({
      ...prev,
      education: prev.education.map((edu, i) =>
        i === index ? { ...edu, [field]: value } : edu
      )
    }));
  };

  const addExperienceEntry = () => {
    setProfile(prev => ({
      ...prev,
      experience: [...prev.experience, { title: '', company: '', duration: '', description: '' }]
    }));
  };

  const removeExperienceEntry = (index) => {
    setProfile(prev => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index)
    }));
  };

  const handleExperienceChange = (index, field, value) => {
    setProfile(prev => ({
      ...prev,
      experience: prev.experience.map((exp, i) =>
        i === index ? { ...exp, [field]: value } : exp
      )
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Edit Profile</h1>
          <p className="text-gray-600 mb-6">Update your professional information</p>

          {/* Status Message */}
          {saveStatus && (
            <div
              className={`mb-6 p-4 rounded-md ${
                saveStatus.type === 'success'
                  ? 'bg-green-50 text-green-800 border border-green-200'
                  : saveStatus.type === 'error'
                  ? 'bg-red-50 text-red-800 border border-red-200'
                  : 'bg-blue-50 text-blue-800 border border-blue-200'
              }`}
            >
              {saveStatus.message}
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800 border-b pb-2">Basic Information</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="color-black">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={profile.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                    placeholder="+1234567890"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Position
                  </label>
                  <input
                    type="text"
                    name="currentPosition"
                    value={profile.currentPosition}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                    placeholder="Software Engineer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address
                </label>
                <textarea
                  name="address"
                  value={profile.address}
                  onChange={handleChange}
                  rows="2"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                  placeholder="123 Main St, City, Country"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total Experience (years)
                </label>
                <input
                  type="number"
                  name="totalExperience"
                  value={profile.totalExperience}
                  onChange={handleChange}
                  step="0.5"
                  min="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                  placeholder="5"
                />
              </div>
            </div>

            {/* Skills */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800 border-b pb-2">Skills</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Skills (comma-separated)
                </label>
                <textarea
                  name="skills"
                  value={profile.skills}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                  placeholder="JavaScript, React, Node.js, Python, SQL"
                />
                <p className="text-sm text-gray-500 mt-1">Separate skills with commas</p>
              </div>
            </div>

            {/* Bio/Summary */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800 border-b pb-2">Professional Summary</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bio
                </label>
                <textarea
                  name="bio"
                  value={profile.bio}
                  onChange={handleChange}
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                  placeholder="Write a brief summary about yourself..."
                />
              </div>
            </div>

            {/* Education */}
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h2 className="text-xl font-semibold text-gray-800">Education</h2>
                <button
                  type="button"
                  onClick={addEducationEntry}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                >
                  + Add Education
                </button>
              </div>

              {profile.education.map((edu, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-md bg-gray-50">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-medium text-gray-700">Education #{index + 1}</h3>
                    <button
                      type="button"
                      onClick={() => removeEducationEntry(index)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={edu.degree || ''}
                      onChange={(e) => handleEducationChange(index, 'degree', e.target.value)}
                      placeholder="Degree (e.g., BS Computer Science)"
                      className="px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                    />
                    <input
                      type="text"
                      value={edu.institution || ''}
                      onChange={(e) => handleEducationChange(index, 'institution', e.target.value)}
                      placeholder="Institution"
                      className="px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                    />
                    <input
                      type="text"
                      value={edu.year || ''}
                      onChange={(e) => handleEducationChange(index, 'year', e.target.value)}
                      placeholder="Year (e.g., 2020)"
                      className="px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                    />
                    <input
                      type="text"
                      value={edu.field || ''}
                      onChange={(e) => handleEducationChange(index, 'field', e.target.value)}
                      placeholder="Field of study"
                      className="px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Experience */}
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h2 className="text-xl font-semibold text-gray-800">Work Experience</h2>
                <button
                  type="button"
                  onClick={addExperienceEntry}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                >
                  + Add Experience
                </button>
              </div>

              {profile.experience.map((exp, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-md bg-gray-50">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-medium text-gray-700">Experience #{index + 1}</h3>
                    <button
                      type="button"
                      onClick={() => removeExperienceEntry(index)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    <input
                      type="text"
                      value={exp.title || ''}
                      onChange={(e) => handleExperienceChange(index, 'title', e.target.value)}
                      placeholder="Job Title"
                      className="px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={exp.company || ''}
                        onChange={(e) => handleExperienceChange(index, 'company', e.target.value)}
                        placeholder="Company"
                        className="px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                      />
                      <input
                        type="text"
                        value={exp.duration || ''}
                        onChange={(e) => handleExperienceChange(index, 'duration', e.target.value)}
                        placeholder="Duration (e.g., 2020-2023)"
                        className="px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                      />
                    </div>
                    <textarea
                      value={exp.description || ''}
                      onChange={(e) => handleExperienceChange(index, 'description', e.target.value)}
                      placeholder="Job description and responsibilities"
                      rows="2"
                      className="px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 pt-6">
              <button
                type="submit"
                disabled={saving}
                className={`flex-1 py-3 px-6 rounded-md font-medium text-white ${
                  saving
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/candidate-profile')}
                className="px-6 py-3 border border-gray-300 rounded-md font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditCandidateProfile;
