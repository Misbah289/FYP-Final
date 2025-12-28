import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaUser, FaEnvelope, FaLock, FaGoogle, FaGithub, FaLinkedin } from 'react-icons/fa';
import './Auth.css';
import { API_BASE_URL } from '../../services/api';

const Signup = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'candidate'
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    let role = formData.role;

    // Note: Admin role should be created through admin panel, not through signup
    // Keeping role as selected by user (employer or candidate)

    const userData = {
      name: `${formData.firstName} ${formData.lastName}`,
      email: formData.email,
      password: formData.password,
      role
    };
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: userData.name,
          email: userData.email,
          password: userData.password,
          role: userData.role,
        }),
      });
      const data = await res.json();
      
      if (res.status === 201 && data && data.success && data.data && data.data.accessToken) {
        // ✅ Registration successful - store user data
        const storedUser = {
          id: data.data.user.id,
          name: data.data.user.name,
          email: data.data.user.email,
          role: data.data.user.role,
          token: data.data.accessToken,
          accessToken: data.data.accessToken,
          refreshToken: data.data.refreshToken
        };
        localStorage.setItem('userData', JSON.stringify(storedUser));
        window.dispatchEvent(new Event('userDataUpdated'));
        
        // ✅ Only navigate on success
        if (data.data.user.role === "employer") {
          navigate("/employer-profile");
        } else if (data.data.user.role === "candidate") {
          navigate("/candidate-profile");
        } else {
          navigate("/admin");
        }
        return; // Exit early on success
      } else {
        // Registration failed - show error
        const errorMessage = data.message || data.errors?.map(e => e.message).join(', ') || 'Registration failed';
        alert(errorMessage);
        
        // If email already exists, try login
        if (res.status === 409 || (data.message && data.message.includes('already exists'))) {
          try {
            const loginRes = await fetch(`${API_BASE_URL}/auth/login`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email: userData.email, password: userData.password }),
            });
            const loginData = await loginRes.json();
            if (loginRes.ok && loginData && loginData.success && loginData.data && loginData.data.accessToken) {
              const storedUser = {
                id: loginData.data.user.id,
                name: loginData.data.user.name,
                email: loginData.data.user.email,
                role: loginData.data.user.role,
                token: loginData.data.accessToken,
                accessToken: loginData.data.accessToken,
                refreshToken: loginData.data.refreshToken
              };
              localStorage.setItem('userData', JSON.stringify(storedUser));
              window.dispatchEvent(new Event('userDataUpdated'));
              
              // Navigate on successful login
              if (loginData.data.user.role === "employer") {
                navigate("/employer-dashboard");
              } else if (loginData.data.user.role === "candidate") {
                navigate("/candidate-dashboard");
              } else {
                navigate("/admin");
              }
              return;
            }
          } catch (loginErr) {
            console.error('Login attempt failed:', loginErr);
          }
        }
        return; // Don't navigate on failure
      }
    } catch (err) {
      // Network or other errors
      console.error('Registration error:', err);
      alert('Network error. Please check your connection and try again.');
      return; // Don't navigate on error
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden flex h-[500px]">
        {/* Image Section */}
        <div className="hidden lg:block lg:w-1/2 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 z-10"></div>
          <img
            src="https://images.unsplash.com/photo-1552664730-d307ca884978"
            alt="Team collaboration"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center z-20">
            <div className="text-center text-white p-6">
              <h2 className="text-3xl font-bold mb-3">Join IT Catalyst</h2>
              <p className="text-base">Start your tech journey today</p>
            </div>
          </div>
        </div>

        {/* Form Section */}
        <motion.div
          className="w-full lg:w-1/2 p-6 overflow-y-auto"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Create Account</h2>
            <p className="text-gray-600 text-sm">Join our tech community</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaUser className="text-cyan-500" />
                </div>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 text-sm"
                  placeholder="First name"
                  required
                />
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaUser className="text-cyan-500" />
                </div>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 text-sm"
                  placeholder="Last name"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaEnvelope className="text-cyan-500" />
              </div>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 text-sm"
                placeholder="Email address"
                required
              />
            </div>

            {/* Password */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaLock className="text-cyan-500" />
              </div>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 text-sm"
                placeholder="Password"
                required
              />
            </div>

            {/* Confirm Password */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaLock className="text-cyan-500" />
              </div>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 text-sm"
                placeholder="Confirm password"
                required
              />
            </div>

            {/* Role Selector */}
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full py-2 px-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
            >
              <option value="candidate">Candidate</option>
              <option value="employer">Employer</option>
            </select>

            {/* Terms */}
            <div className="flex items-center">
              <input
                type="checkbox"
                className="h-3 w-3 text-cyan-500 focus:ring-cyan-500 border-gray-300 rounded"
                required
              />
              <label className="ml-2 text-xs text-gray-600">
                I agree to the{' '}
                <Link to="/terms" className="text-cyan-500 hover:text-cyan-600">Terms of Service</Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-cyan-500 hover:text-cyan-600">Privacy Policy</Link>
              </label>
            </div>

            {/* Submit */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full py-2 px-4 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg font-medium text-sm"
            >
              Create Account
            </motion.button>
          </form>

          <div className="mt-4">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-2 bg-white text-gray-500">Or sign up with</span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {[FaGoogle, FaGithub, FaLinkedin].map((Icon, i) => (
                <motion.button
                  key={i}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full py-1.5 px-3 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  <Icon className="mx-auto text-sm" />
                </motion.button>
              ))}
            </div>
          </div>

          <p className="mt-4 text-center text-gray-600 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-cyan-500 hover:text-cyan-600">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Signup;
