import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaBriefcase, FaMapMarkerAlt, FaDollarSign, FaClock, FaBuilding, FaArrowLeft, FaCheckCircle } from 'react-icons/fa';
import { jobAPI } from '../services/api';

// Import default jobs from JobMarket
const defaultJobs = [
  {
    id: 1,
    title: 'Web Developer',
    company: 'Tech Solutions Inc.',
    location: 'Karachi, Pakistan',
    type: 'Full-time',
    salary: '$60,000 - $80,000',
    description: 'We are seeking a skilled Web Developer to join our team. The ideal candidate should have experience with modern web technologies and frameworks.',
    requirements: [
      '3+ years of experience in web development',
      'Proficiency in HTML, CSS, JavaScript',
      'Experience with React.js or similar frameworks',
      'Strong problem-solving skills',
      "Bachelor's degree in Computer Science or related field"
    ]
  },
  {
    id: 2,
    title: 'IT Project Manager',
    company: 'Digital Innovations',
    location: 'Lahore, Pakistan',
    type: 'Full-time',
    salary: '$70,000 - $90,000',
    description: 'Looking for an experienced IT Project Manager to lead our development teams and ensure successful project delivery.',
    requirements: [
      '5+ years of project management experience',
      'PMP certification preferred',
      'Strong leadership and communication skills',
      'Experience with Agile methodologies',
      "Bachelor's degree in IT or related field"
    ]
  },
  {
    id: 3,
    title: 'Data Scientist',
    company: 'AI Solutions Ltd',
    location: 'Islamabad, Pakistan',
    type: 'Full-time',
    salary: '$80,000 - $100,000',
    description: 'Join our data science team to work on cutting-edge AI and machine learning projects.',
    requirements: [
      '4+ years of experience in data science',
      'Proficiency in Python, R, and SQL',
      'Experience with machine learning frameworks',
      'Strong statistical analysis skills',
      "Master's degree in Data Science or related field"
    ]
  },
  {
    id: 4,
    title: 'Software Developer',
    company: 'Tech Innovations',
    location: 'Karachi, Pakistan',
    type: 'Full-time',
    salary: '$65,000 - $85,000',
    description: 'We are looking for a Software Developer to design and implement high-quality software solutions.',
    requirements: [
      '3+ years of software development experience',
      'Proficiency in Java, C++, or Python',
      'Experience with software design patterns',
      'Strong debugging and problem-solving skills',
      "Bachelor's degree in Computer Science or related field"
    ]
  }
];

const JobDetails = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await jobAPI.getJob(jobId);
        if (data && data.success) {
          setJob(data.data);
          return;
        }
      } catch {}
      const storedJobs = JSON.parse(localStorage.getItem('postedJobs')) || [];
      const allJobs = [...defaultJobs, ...storedJobs];
      const foundJob = allJobs.find(j => j.id === parseInt(jobId));
      if (foundJob) {
        setJob(foundJob);
      } else {
        navigate('/job-market');
      }
    };
    load();
  }, [jobId, navigate]);

  const handleApply = () => {
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (!userData) {
      navigate('/login');
      return;
    }

    if (userData.role === 'employer') {
      alert('Employers cannot apply for jobs. Please login as a candidate.');
      return;
    }

    navigate(`/job/${jobId}/apply`);
  };

  if (!job) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white px-4 py-10">
      <motion.div 
        className="max-w-5xl mx-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Back Button */}
        <Link 
          to="/job-market"
          className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 mb-6 transition-colors"
        >
          <FaArrowLeft /> Back to Jobs
        </Link>

        {/* Job Header */}
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-cyan-500/20 overflow-hidden shadow-2xl">
          <div className="bg-gradient-to-r from-cyan-600 to-blue-600 p-6">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div className="flex-1">
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{job.title || job.jobTitle}</h1>
                <div className="flex items-center gap-2 text-cyan-100">
                  <FaBuilding />
                  <span className="text-lg">{job.employer?.companyName || job.company}</span>
                </div>
              </div>
              <span className="bg-white/20 backdrop-blur-sm text-white px-6 py-3 rounded-full font-semibold border border-white/30">
                {(job.type || job.jobType || 'Full-time').charAt(0).toUpperCase() + (job.type || job.jobType || 'Full-time').slice(1).replace('-', ' ')}
              </span>
            </div>
          </div>

          {/* Job Info Cards */}
          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <motion.div 
              className="bg-gray-700/30 border border-gray-600 rounded-xl p-4"
              whileHover={{ scale: 1.05 }}
            >
              <div className="flex items-center gap-3">
                <div className="bg-cyan-500/20 p-3 rounded-lg">
                  <FaMapMarkerAlt className="text-cyan-400 text-xl" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Location</p>
                  <p className="text-white font-semibold">{job.location}</p>
                </div>
              </div>
            </motion.div>

            <motion.div 
              className="bg-gray-700/30 border border-gray-600 rounded-xl p-4"
              whileHover={{ scale: 1.05 }}
            >
              <div className="flex items-center gap-3">
                <div className="bg-green-500/20 p-3 rounded-lg">
                  <FaDollarSign className="text-green-400 text-xl" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Salary</p>
                  <p className="text-white font-semibold">{job.salary || job.salaryRange || job.salary_range}</p>
                </div>
              </div>
            </motion.div>

            <motion.div 
              className="bg-gray-700/30 border border-gray-600 rounded-xl p-4"
              whileHover={{ scale: 1.05 }}
            >
              <div className="flex items-center gap-3">
                <div className="bg-yellow-500/20 p-3 rounded-lg">
                  <FaClock className="text-yellow-400 text-xl" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Posted</p>
                  <p className="text-white font-semibold">{job.datePosted || 'Recently'}</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Job Description */}
          <div className="p-6 border-t border-gray-700">
            <h2 className="text-2xl font-bold text-cyan-400 mb-4 flex items-center gap-2">
              <FaBriefcase /> Job Description
            </h2>
            <p className="text-gray-300 leading-relaxed whitespace-pre-line">{job.description}</p>
          </div>

          {/* Requirements */}
          {(job.requirements || job.requirements) && (
            <div className="p-6 border-t border-gray-700">
              <h2 className="text-2xl font-bold text-cyan-400 mb-4 flex items-center gap-2">
                <FaCheckCircle /> Requirements
              </h2>
              {Array.isArray(job.requirements) ? (
                <ul className="space-y-3">
                  {job.requirements.map((req, index) => (
                    <li key={index} className="flex items-start gap-3 text-gray-300">
                      <FaCheckCircle className="text-cyan-500 mt-1 flex-shrink-0" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-300 leading-relaxed whitespace-pre-line">{job.requirements}</p>
              )}
            </div>
          )}

          {/* Benefits */}
          {job.benefits && (
            <div className="p-6 border-t border-gray-700">
              <h2 className="text-2xl font-bold text-cyan-400 mb-4">Benefits & Perks</h2>
              <p className="text-gray-300 leading-relaxed whitespace-pre-line">{job.benefits}</p>
            </div>
          )}

          {/* Apply Button */}
          <div className="p-6 bg-gray-800/50 border-t border-gray-700">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Interested in this position?</p>
                <p className="text-white font-semibold">Apply now and join our team!</p>
              </div>
              <motion.button
                onClick={handleApply}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full sm:w-auto bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white px-10 py-4 rounded-lg font-bold text-lg transition-all shadow-lg shadow-cyan-500/30"
              >
                Apply Now
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default JobDetails;
