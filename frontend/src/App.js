import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import Home from './pages/public/Home';
import About from './pages/public/About';
import Process from './pages/public/Process';
import Announcements from './pages/public/Announcements';
import Contact from './pages/public/Contact';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import ForgotPassword from './pages/public/ForgotPassword';
import ResetPassword from './pages/public/ResetPassword';

// Dashboard Pages
import AdminDashboard from './pages/admin/Dashboard';
import TnpDashboard from './pages/tnp/Dashboard';
import StudentDashboard from './pages/student/Dashboard';

// Admin Pages
import UsersManagement from './pages/admin/UsersManagement';
import StudentsManagement from './pages/admin/StudentsManagement';
import PlacementStatistics from './pages/admin/PlacementStatistics';
import ActivityLogs from './pages/admin/ActivityLogs';
import AnnouncementManagement from './pages/admin/AnnouncementManagement';

// TnP Pages
import StudentApprovals from './pages/tnp/StudentApprovals';
import PlacementDrives from './pages/tnp/PlacementDrives';
import TNPApplications from './pages/tnp/Applications';
import DriveApplications from './pages/tnp/DriveApplications';
import Reports from './pages/tnp/Reports';

// Student Pages
import Profile from './pages/student/Profile';
import SimpleResumeBuilder from './pages/student/SimpleResumeBuilder';
import PlacementDrivesStudent from './pages/student/PlacementDrives';
import StudentApplications from './pages/student/Applications';
import AnnouncementsStudent from './pages/student/Announcements';

// Common Pages
import NotFound from './pages/NotFound';

// Layouts
import AuthLayout from './layouts/AuthLayout';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#667eea',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
          
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<PublicLayout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="process" element={<Process />} />
              <Route path="announcements" element={<Announcements />} />
              <Route path="contact" element={<Contact />} />
            </Route>

            {/* Auth Routes - Without Footer */}
            <Route path="/" element={<AuthLayout />}>
              <Route path="register" element={<Register />} />
              <Route path="login" element={<Login />} />
              <Route path="forgot-password" element={<ForgotPassword />} />
            </Route>

            {/* Reset Password Route - Outside Layout */}
            <Route path="/reset-password/:token" element={<ResetPassword />} />

            {/* Protected Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }>
              {/* Admin Dashboard */}
              <Route path="admin" element={<AdminDashboard />} />
              <Route path="admin/users" element={<UsersManagement />} />
              <Route path="admin/students" element={<StudentsManagement />} />
              <Route path="admin/statistics" element={<PlacementStatistics />} />
              <Route path="admin/activity-logs" element={<ActivityLogs />} />
              <Route path="admin/announcements" element={<AnnouncementManagement />} />

              {/* TnP Dashboard */}
              <Route path="tnp" element={<TnpDashboard />} />
              <Route path="tnp/approvals" element={<StudentApprovals />} />
              <Route path="tnp/drives" element={<PlacementDrives />} />
              <Route path="tnp/applications" element={<TNPApplications />} />
              <Route path="tnp/drives/:id/applications" element={<DriveApplications />} />
              <Route path="tnp/reports" element={<Reports />} />

              {/* Student Dashboard */}
              <Route path="student" element={<StudentDashboard />} />
              <Route path="student/profile" element={<Profile />} />
              <Route path="student/resume-builder" element={<SimpleResumeBuilder />} />
              <Route path="student/placement-drives" element={<PlacementDrivesStudent />} />
              <Route path="student/applications" element={<StudentApplications />} />
              <Route path="student/announcements" element={<AnnouncementsStudent />} />
            </Route>

            {/* Redirect root to dashboard if authenticated */}
            <Route path="/" element={
              <ProtectedRoute>
                <Navigate to="/dashboard" replace />
              </ProtectedRoute>
            } />

            {/* 404 Page */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
