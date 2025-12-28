import React, { useState } from 'react';
import { motion } from 'framer-motion';

const PostJob = () => {
  const [formData, setFormData] = useState({
    jobTitle: '',
    company: '',
    location: '',
    jobType: 'full-time',
    salary: '',
    description: '',
    requirements: '',
    category: 'tech',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const existingJobs = JSON.parse(localStorage.getItem('postedJobs')) || [];
    // Get logged-in employer email from localStorage userData
    const userData = JSON.parse(localStorage.getItem('userData'));
    const employerEmail = userData ? userData.email : 'unknown@employer.com';

    const newJob = { ...formData, employerEmail };
    const newJobs = [...existingJobs, newJob];
    localStorage.setItem('postedJobs', JSON.stringify(newJobs));

    alert('Job posted successfully!');
    setFormData({
      jobTitle: '',
      company: '',
      location: '',
      jobType: 'full-time',
      salary: '',
      description: '',
      requirements: '',
      category: 'tech',
    });
  };

  return (
    <div className="min-h-screen text-white flex items-center justify-center px-6 py-16 bg-gray-900">
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left Side */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="pt-16"
        >
          <h1 className="text-4xl lg:text-5xl font-extrabold mb-6 leading-tight">
            Post a Job <br /> Reach the Right Talent
          </h1>
          <p className="text-lg text-gray-300 max-w-md">
            Join thousands of companies hiring top professionals by listing your job openings today.
          </p>
        </motion.div>

        {/* Right Side Form */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="bg-white text-gray-900 rounded-2xl shadow-2xl p-10 w-full my-10"
        >
          <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Job Details</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-medium mb-1 block">Job Title</label>
              <input
                type="text"
                name="jobTitle"
                value={formData.jobTitle}
                onChange={handleChange}
                className="w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Company</label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                className="w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Job Type</label>
                <select
                  name="jobType"
                  value={formData.jobType}
                  onChange={handleChange}
                  className="w-full rounded-lg border px-4 py-2"
                >
                  <option value="full-time">Full Time</option>
                  <option value="part-time">Part Time</option>
                  <option value="internship">Internship</option>
                  <option value="contract">Contract</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full rounded-lg border px-4 py-2"
                >
                  <option value="tech">Technology</option>
                  <option value="design">Design</option>
                  <option value="marketing">Marketing</option>
                  <option value="sales">Sales</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Salary Range</label>
              <input
                type="text"
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                className="w-full rounded-lg border px-4 py-2"
                placeholder="$70,000 - $90,000"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Job Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                className="w-full rounded-lg border px-4 py-2"
              ></textarea>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Requirements</label>
              <textarea
                name="requirements"
                value={formData.requirements}
                onChange={handleChange}
                rows="3"
                className="w-full rounded-lg border px-4 py-2"
              ></textarea>
            </div>

            <div className="text-center pt-4">
              <button
                type="submit"
                className="bg-cyan-600 hover:bg-cyan-700 text-white font-medium px-6 py-3 rounded-xl"
              >
                Post Job
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default PostJob;
