import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

// Layouts
import MainLayout from '../layouts/MainLayout';
import DashboardLayout from '../layouts/DashboardLayout';

// Pages
import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import InternshipListings from '../pages/InternshipListings';
import InternshipDetails from '../pages/InternshipDetails';
import StudentDashboard from '../pages/StudentDashboard';
import CompanyDashboard from '../pages/CompanyDashboard';
import AdminDashboard from '../pages/AdminDashboard';
import ResumeUpload from '../pages/ResumeUpload';
import AIRecommendations from '../pages/AIRecommendations';
import SkillGapAnalysis from '../pages/SkillGapAnalysis';
import SavedInternships from '../pages/SavedInternships';
import ChatbotPage from '../pages/ChatbotPage';
import ProfileSettings from '../pages/ProfileSettings';
import PersonalityQuiz from '../pages/PersonalityQuiz';
import CompanyInternshipForm from '../pages/CompanyInternshipForm';
import CompanyListings from '../pages/CompanyListings';
import NotFound from '../pages/NotFound';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Marketing / General Layout routes */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="internships" element={<InternshipListings />} />
        <Route path="internships/:id" element={<InternshipDetails />} />
        <Route path="404" element={<NotFound />} />
      </Route>

      {/* Dashboard Layout routes */}
      <Route path="/" element={<DashboardLayout />}>
        
        {/* Core role hubs */}
        <Route
          path="dashboard/student"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="dashboard/company"
          element={
            <ProtectedRoute allowedRoles={['company']}>
              <CompanyDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="dashboard/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Student actions */}
        <Route
          path="recommendations"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <AIRecommendations />
            </ProtectedRoute>
          }
        />
        <Route
          path="resume-upload"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <ResumeUpload />
            </ProtectedRoute>
          }
        />
        <Route
          path="skill-gap"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <SkillGapAnalysis />
            </ProtectedRoute>
          }
        />
        <Route
          path="saved-internships"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <SavedInternships />
            </ProtectedRoute>
          }
        />
        <Route
          path="chatbot"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <ChatbotPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="personality-quiz"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <PersonalityQuiz />
            </ProtectedRoute>
          }
        />

        {/* Company actions */}
        <Route
          path="internship-post"
          element={
            <ProtectedRoute allowedRoles={['company']}>
              <CompanyInternshipForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="internship-edit/:id"
          element={
            <ProtectedRoute allowedRoles={['company']}>
              <CompanyInternshipForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="company-listings"
          element={
            <ProtectedRoute allowedRoles={['company']}>
              <CompanyListings />
            </ProtectedRoute>
          }
        />

        {/* General Profile (Protected for both students & companies) */}
        <Route
          path="profile"
          element={
            <ProtectedRoute allowedRoles={['student', 'company', 'admin']}>
              <ProfileSettings />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
};

export default AppRoutes;
