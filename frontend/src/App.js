import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastContainer } from './components/shared/UI';
import Layout from './components/shared/Layout';
import LandingPage from './pages/LandingPage';

// Auth pages
import { LoginPage, RegisterPage } from './pages/Auth';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import ManageStudents from './pages/admin/ManageStudents';
import ManageCompanies from './pages/admin/ManageCompanies';
import { ApproveDrives, AdminApplications, AdminReports } from './pages/admin/AdminPages';

// Company pages
import {
  CompanyDashboard, CompanyProfile, CreateDrive, MyDrives,
  CompanyApplications, ShortlistedCandidates
} from './pages/company/CompanyPages';

// Student pages
import {
  StudentDashboard, AvailableDrives, MyApplications,
  PlacementHistory, StudentProfile, UploadResume
} from './pages/student/StudentPages';

// Protected Route
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin w-8 h-8 border-2 border-gray-900 border-t-transparent rounded-full" />
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const redirects = { admin: '/admin/dashboard', company: '/company/dashboard', student: '/student/dashboard' };
    return <Navigate to={redirects[user.role] || '/login'} replace />;
  }
  return <Layout>{children}</Layout>;
};

// Public Route (redirect if logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) {
    const redirects = { admin: '/admin/dashboard', company: '/company/dashboard', student: '/student/dashboard' };
    return <Navigate to={redirects[user.role] || '/login'} replace />;
  }
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastContainer />
        <Routes>
          {/* Public */}
          <Route path="/" element={<PublicRoute><LandingPage /></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/login/:role" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/signup/:role" element={<PublicRoute><RegisterPage /></PublicRoute>} />

          {/* Admin */}
          <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['admin']}><ManageStudents /></ProtectedRoute>} />
          <Route path="/admin/companies" element={<ProtectedRoute allowedRoles={['admin']}><ManageCompanies /></ProtectedRoute>} />
          <Route path="/admin/drives" element={<ProtectedRoute allowedRoles={['admin']}><ApproveDrives /></ProtectedRoute>} />
          <Route path="/admin/applications" element={<ProtectedRoute allowedRoles={['admin']}><AdminApplications /></ProtectedRoute>} />
          <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><AdminReports /></ProtectedRoute>} />

          {/* Company */}
          <Route path="/company/dashboard" element={<ProtectedRoute allowedRoles={['company']}><CompanyDashboard /></ProtectedRoute>} />
          <Route path="/company/profile" element={<ProtectedRoute allowedRoles={['company']}><CompanyProfile /></ProtectedRoute>} />
          <Route path="/company/create-drive" element={<ProtectedRoute allowedRoles={['company']}><CreateDrive /></ProtectedRoute>} />
          <Route path="/company/drives" element={<ProtectedRoute allowedRoles={['company']}><MyDrives /></ProtectedRoute>} />
          <Route path="/company/applications" element={<ProtectedRoute allowedRoles={['company']}><CompanyApplications /></ProtectedRoute>} />
          <Route path="/company/shortlisted" element={<ProtectedRoute allowedRoles={['company']}><ShortlistedCandidates /></ProtectedRoute>} />

          {/* Student */}
          <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/drives" element={<ProtectedRoute allowedRoles={['student']}><AvailableDrives /></ProtectedRoute>} />
          <Route path="/student/applications" element={<ProtectedRoute allowedRoles={['student']}><MyApplications /></ProtectedRoute>} />
          <Route path="/student/history" element={<ProtectedRoute allowedRoles={['student']}><PlacementHistory /></ProtectedRoute>} />
          <Route path="/student/profile" element={<ProtectedRoute allowedRoles={['student']}><StudentProfile /></ProtectedRoute>} />
          <Route path="/student/resume" element={<ProtectedRoute allowedRoles={['student']}><UploadResume /></ProtectedRoute>} />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
