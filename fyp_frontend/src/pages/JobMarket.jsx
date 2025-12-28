import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fadeInUp, optimizedViewport } from '../utils/animations';
import { API_BASE_URL, apiRequest } from '../services/api';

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

const JobMarket = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [jobs, setJobs] = useState([]);
  const [q, setQ] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');
  const [dateRange, setDateRange] = useState('');
  const [category, setCategory] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [company, setCompany] = useState('');
  const [easyApply, setEasyApply] = useState(false);
  const [showAllFilters, setShowAllFilters] = useState(false);

  const jobCategories = [
    { id: 'all', name: 'All Jobs' },
    { id: 'tech', name: 'Technology' },
    { id: 'design', name: 'Design' },
    { id: 'marketing', name: 'Marketing' },
    { id: 'sales', name: 'Sales' },
    { id: 'finance', name: 'Finance' }
  ];

  const fetchJobs = async () => {
    try {
      const params = new URLSearchParams();
      if (q) params.append('q', q);
      if (location) params.append('location', location);
      if (type) params.append('type', type);
      if (category) params.append('category', category);
      if (experienceLevel) params.append('experienceLevel', experienceLevel);
      if (company) params.append('company', company);
      if (dateRange) params.append('dateRange', dateRange);
      const url = `${API_BASE_URL}/jobs?${params.toString()}`;
      const data = await apiRequest(url);
      if (data && data.success && Array.isArray(data.data)) {
        setJobs(data.data.length > 0 ? data.data : defaultJobs);
      } else {
        setJobs(defaultJobs);
      }
    } catch (e) {
      console.error('Fetch jobs failed', e);
      setJobs(defaultJobs);
    }
  };

  useEffect(() => {
    fetchJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, location, type, dateRange, category, experienceLevel, company]);

  const filteredJobs = selectedCategory === 'all' 
    ? jobs 
    : jobs.filter(job => job.category === selectedCategory);
  const finalJobs = filteredJobs
    .filter(j => easyApply ? (j.easyApply === true || !j.applyUrl) : true)
    .filter(j => {
      if (!type) return true;
      const t = type.toLowerCase();
      if (['remote', 'hybrid', 'onsite'].includes(t)) {
        return (j.location || '').toLowerCase().includes(t);
      }
      return ((j.type || j.jobType || '').toLowerCase() === t);
    });

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.h2 
          className="text-3xl font-bold text-center mb-12 bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={optimizedViewport}
          transition={{ duration: 0.4 }}
        >
          Latest Job Opportunities
        </motion.h2>

        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 mb-8">
          <div className="flex flex-col gap-4">
            <form className="flex items-center gap-3" onSubmit={(e)=>{e.preventDefault();fetchJobs();}}>
              <input className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white" placeholder="Search by skill or title" value={q} onChange={(e)=>setQ(e.target.value)} />
              <select className="px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white" value={type} onChange={(e)=>setType(e.target.value)}>
                <option value="">Type</option>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">Onsite</option>
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
              </select>
              <button type="submit" className="px-5 py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg">Search</button>
            </form>
            <div className="flex flex-wrap items-center gap-3">
              <select className="px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white" value={dateRange} onChange={(e)=>setDateRange(e.target.value)}>
                <option value="">Date Posted</option>
                <option value="today">Today</option>
                <option value="24h">Last 24 Hours</option>
                <option value="week">Last Week</option>
              </select>
              <select className="px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white" value={experienceLevel} onChange={(e)=>setExperienceLevel(e.target.value)}>
                <option value="">Experience level</option>
                <option>Entry</option>
                <option>Mid</option>
                <option>Senior</option>
              </select>
              <input className="px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white" placeholder="Company" value={company} onChange={(e)=>setCompany(e.target.value)} />
              <label className="flex items-center gap-2 text-gray-300">
                <input type="checkbox" className="w-4 h-4" checked={easyApply} onChange={(e)=>setEasyApply(e.target.checked)} />
                Easy apply
              </label>
              <button className="px-3 py-2 bg-gray-700 hover:bg-gray-600 border border-gray-600 rounded text-white" onClick={()=>setShowAllFilters(!showAllFilters)}>All filters</button>
            </div>
            {showAllFilters && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <input className="px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white" placeholder="Location" value={location} onChange={(e)=>setLocation(e.target.value)} />
                <select className="px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white" value={type} onChange={(e)=>setType(e.target.value)}>
                  <option value="">Job Type</option>
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="contract">Contract</option>
                  <option value="remote">Remote</option>
                </select>
                <select className="px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white" value={category} onChange={(e)=>setCategory(e.target.value)}>
                  <option value="">Category</option>
                  <option>Web Developer</option>
                  <option>Python Developer</option>
                  <option>AI Engineer</option>
                  <option>Data Scientist</option>
                  <option>UI/UX Designer</option>
                </select>
                <select className="px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white" value={selectedCategory} onChange={(e)=>setSelectedCategory(e.target.value)}>
                  <option value="all">All Jobs</option>
                  <option value="tech">Technology</option>
                  <option value="design">Design</option>
                  <option value="marketing">Marketing</option>
                  <option value="sales">Sales</option>
                  <option value="finance">Finance</option>
                </select>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
          {finalJobs.map((job, index) => (
            <motion.div
              key={job.id || index}
              className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-cyan-500/50 transition-colors duration-200"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <h3 className="text-xl font-semibold text-white mb-2">{job.title}</h3>
              <p className="text-gray-400 mb-4">{job.employer?.companyName || job.company}</p>
              <div className="space-y-2 mb-4">
                <p className="text-gray-300 flex items-center">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {job.location}
                </p>
                <p className="text-gray-300 flex items-center">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  {job.type}
                </p>
                <p className="text-gray-300 flex items-center">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {job.salary || job.salary_range}
                </p>
              </div>
              <div className="flex justify-between items-center">
                <Link 
                  to={`/job/${job.id || index}`}
                  className="text-cyan-400 hover:text-cyan-300 transition-colors duration-300"
                >
                  View Details
                </Link>
                {(!job.applyUrl) ? (
                  <Link
                    to={`/job/${job.id || index}/apply`}
                    className="bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-2 rounded-lg transition-colors duration-300"
                  >
                    {job.easyApply === true ? 'Easy Apply' : 'Apply'}
                  </Link>
                ) : (
                  <a
                    href={job.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-300"
                  >
                    Apply (External)
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default JobMarket;
