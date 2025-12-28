import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaEnvelope, FaLock, FaGoogle, FaGithub, FaLinkedin } from 'react-icons/fa';
import './Auth.css';
import { API_BASE_URL } from '../../services/api';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Try backend login first
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, password: formData.password })
      });
      const data = await res.json();
      if (res.ok && data && (data.data?.accessToken || data.accessToken || data.token)) {
        const token = data.data?.accessToken || data.accessToken || data.token;
        const refreshToken = data.data?.refreshToken || data.refreshToken;
        const role = data.data?.user?.role || data.user?.role || data.role || 'candidate';
        const backendUser = {
          email: formData.email,
          name: data.data?.user?.name || data.user?.name || formData.email,
          role,
          accessToken: token,
          refreshToken
        };
        localStorage.setItem('userData', JSON.stringify(backendUser));
        window.dispatchEvent(new Event('userDataUpdated'));
        switch (role) {
          case 'employer':
            navigate('/employer-dashboard');
            return;
          case 'candidate':
            navigate('/candidate-dashboard');
            return;
          case 'admin':
            navigate('/admin');
            return;
          default:
            navigate('/');
            return;
        }
      }
    } catch (err) {}

    // Check for admin login first (hardcoded admin account)
    if (formData.email === "admin@itcatalyst.com" && formData.password === "admin123") {
      const adminUser = {
        email: formData.email,
        password: formData.password,
        name: "Admin User",
        role: "admin"
      };
      
      localStorage.setItem("userData", JSON.stringify(adminUser));
      window.dispatchEvent(new Event("userDataUpdated"));
      
      // Add to allUsers if not already there
      let allUsers = JSON.parse(localStorage.getItem('allUsers')) || [];
      const alreadyExists = allUsers.find(u => u.email === adminUser.email);
      if (!alreadyExists) {
        allUsers.push(adminUser);
        localStorage.setItem('allUsers', JSON.stringify(allUsers));
      }
      
      navigate('/admin');
      return;
    }

    const allUsers = JSON.parse(localStorage.getItem('allUsers')) || [];
    const foundUser = allUsers.find(
      u => u.email === formData.email && u.password === formData.password
    );

    if (foundUser) {
      try {
        const loginRes = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: foundUser.email, password: foundUser.password })
        });
        const loginData = await loginRes.json();
        if (loginRes.ok && loginData && loginData.data && loginData.data.accessToken) {
          const backendUser = {
            email: loginData.data.user.email,
            name: loginData.data.user.name,
            role: loginData.data.user.role,
            token: loginData.data.accessToken,
            accessToken: loginData.data.accessToken,
            refreshToken: loginData.data.refreshToken
          };
          localStorage.setItem('userData', JSON.stringify(backendUser));
          window.dispatchEvent(new Event('userDataUpdated'));
        } else {
          localStorage.setItem('userData', JSON.stringify(foundUser));
          window.dispatchEvent(new Event('userDataUpdated'));
        }
      } catch (e) {
        localStorage.setItem('userData', JSON.stringify(foundUser));
        window.dispatchEvent(new Event('userDataUpdated'));
      }

      switch (foundUser.role) {
        case 'employer':
          navigate('/employer-dashboard');
          break;
        case 'candidate':
          navigate('/candidate-dashboard');
          break;
        case 'admin':
          navigate('/admin');
          break;
        default:
          navigate('/');
      }
    } else {
      alert('Invalid email or password! Please check your credentials or sign up.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden flex h-[500px]">
        {/* Left Side Image */}
        <div className="hidden lg:block lg:w-1/2 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 z-10"></div>
          <img
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1470&q=80"
            alt="Team collaboration"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center z-20">
            <div className="text-center text-white p-6">
              <h2 className="text-3xl font-bold mb-3">Welcome to IT Catalyst</h2>
              <p className="text-base">Your gateway to tech opportunities</p>
            </div>
          </div>
        </div>

        {/* Right Side Form */}
        <motion.div
          className="w-full lg:w-1/2 p-6 overflow-y-auto"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome Back</h2>
            <p className="text-gray-600 text-sm">Sign in to continue to IT Catalyst</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-3">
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
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-sm"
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
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-sm"
                  placeholder="Password"
                  required
                />
              </div>
            </div>

            {/* Remember me */}
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  className="h-3 w-3 text-cyan-500 focus:ring-cyan-500 border-gray-300 rounded"
                />
                <label className="ml-2 text-gray-600">Remember me</label>
              </div>
              <Link to="/forgot-password" className="text-cyan-500 hover:text-cyan-600">
                Forgot password?
              </Link>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full py-2 px-4 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg font-medium hover:from-cyan-600 hover:to-blue-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 text-sm"
            >
              Sign In
            </motion.button>
          </form>

          {/* Social buttons */}
          <div className="mt-4">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {[FaGoogle, FaGithub, FaLinkedin].map((Icon, i) => (
                <motion.button
                  key={i}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full py-1.5 px-3 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  <Icon className="mx-auto" />
                </motion.button>
              ))}
            </div>
          </div>

          <p className="mt-4 text-center text-gray-600 text-sm">
            Don't have an account?{' '}
            <Link to="/signup" className="text-cyan-500 hover:text-cyan-600">
              Sign up
            </Link>
          </p>

          {/* Demo Accounts Info */}
          <div className="mt-4 p-3 bg-cyan-50 border border-cyan-200 rounded-lg">
            <p className="text-xs font-semibold text-cyan-700 mb-2">🎯 Demo Accounts:</p>
            <div className="text-xs text-cyan-600 space-y-1">
              <p><strong>Admin:</strong> admin@itcatalyst.com / admin123</p>
              <p><strong>Note:</strong> Create your own Employer or Candidate account to test!</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
