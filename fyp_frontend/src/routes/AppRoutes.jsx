// src/routes/AppRoutes.jsx
import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';

// Critical pages - loaded immediately
import HomePage from '../pages/homepage/HomePage';
import Login from '../components/auth/Login';
import Signup from '../components/auth/Signup';

// Lazy-loaded pages
const Features = lazy(() => import('../pages/Features'));
const JobMarket = lazy(() => import('../pages/JobMarket'));
const JobDetails = lazy(() => import('../pages/JobDetails'));
const JobApplication = lazy(() => import('../pages/JobApplication'));
const CandidateDashboard = lazy(() => import('../pages/candidate/Dashboard'));
const EmployerDashboard = lazy(() => import('../pages/employer/Dashboard'));
const JobApplications = lazy(() => import('../pages/employer/JobApplications'));
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const AdminConfig = lazy(() => import('../pages/admin/Config'));
const QuestionBank = lazy(() => import('../pages/admin/QuestionBank'));
const CandidateProfile = lazy(() => import('../pages/candidate/CandidateProfile'));
const EditCandidateProfile = lazy(() => import('../pages/candidate/EditCandidateProfile'));
const UploadResume = lazy(() => import('../pages/candidate/UploadResume'));
const EmployerProfile = lazy(() => import('../pages/employer/EmployerProfile'));
const PostJob = lazy(() => import('../pages/employer/PostJob'));

// Lazy-loaded feature pages
const EmployerJobPosting = lazy(() => import('../pages/features/EmployerJobPosting'));
const CandidateProfilePage = lazy(() => import('../pages/features/CandidateProfile'));
const AIResumeParsing = lazy(() => import('../pages/features/AIResumeParsing'));
const JobSearch = lazy(() => import('../pages/features/JobSearch'));
const SkillAssessment = lazy(() => import('../pages/features/SkillAssessment'));
const CandidateScreening = lazy(() => import('../pages/features/CandidateScreening'));
const Analytics = lazy(() => import('../pages/features/Analytics'));
const Security = lazy(() => import('../pages/features/Security'));
const VapiChatPage = lazy(() => import('../pages/chat/VapiChatPage'));
const Checkout = lazy(() => import('../pages/payment/Checkout'));
const ChatbotTest = lazy(() => import('../pages/test/ChatbotTest'));

// Loading component
const LoadingFallback = () => (
  <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
    <div className="text-center">
      <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-500"></div>
      <p className="text-gray-400 mt-4">Loading...</p>
    </div>
  </div>
);

const AppRoutes = () => {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/features" element={<Features />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/candidate-profile" element={<CandidateProfile />} />
        <Route path="/candidate/edit-profile" element={<EditCandidateProfile />} />
        <Route path="/candidate/upload-resume" element={<UploadResume />} />
        <Route path="/employer-profile" element={<EmployerProfile />} />

        {/* Dashboards */}
        <Route path="/candidate-dashboard" element={<CandidateDashboard />} />
        <Route path="/employer-dashboard" element={<EmployerDashboard />} />
        <Route path="/employer/jobs/:jobId/applications" element={<JobApplications />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/config" element={<AdminConfig />} />
        <Route path="/admin/question-bank" element={<QuestionBank />} />

        {/* Job Pages */}
        <Route path="/post-job" element={<PostJob />} />
        <Route path="/job-market" element={<JobMarket />} />
        <Route path="/job/:jobId" element={<JobDetails />} />
        <Route path="/job/:jobId/apply" element={<JobApplication />} />

        {/* Feature Pages */}
        <Route path="/feature/employer-job-posting" element={<EmployerJobPosting />} />
        <Route path="/feature/candidate-profile" element={<CandidateProfilePage />} />
        <Route path="/feature/ai-resume-parsing" element={<AIResumeParsing />} />
        <Route path="/feature/job-search" element={<JobSearch />} />
        <Route path="/feature/skill-assessment" element={<SkillAssessment />} />
        <Route path="/feature/candidate-screening" element={<CandidateScreening />} />
        <Route path="/feature/analytics" element={<Analytics />} />
        <Route path="/feature/security" element={<Security />} />

        {/* Chat */}
        <Route path="/chat" element={<VapiChatPage />} />
        <Route path="/payment/checkout" element={<Checkout />} />
        <Route path="/test/chatbot" element={<ChatbotTest />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
