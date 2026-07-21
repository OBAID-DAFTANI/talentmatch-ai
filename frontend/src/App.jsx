import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CandidateJobs from './pages/CandidateJobs';
import CandidateApplications from './pages/CandidateApplications';
import CandidateProfile from './pages/CandidateProfile';
import RecruiterJobs from './pages/RecruiterJobs';
import JobApplicants from './pages/JobApplicants';
import RecruiterAnalytics from './pages/RecruiterAnalytics';

export default function App() {
  return (
    <div className="min-h-screen">
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/candidate/jobs"
          element={<ProtectedRoute allowedRole="candidate"><CandidateJobs /></ProtectedRoute>}
        />
        <Route
          path="/candidate/applications"
          element={<ProtectedRoute allowedRole="candidate"><CandidateApplications /></ProtectedRoute>}
        />
        <Route
          path="/candidate/profile"
          element={<ProtectedRoute allowedRole="candidate"><CandidateProfile /></ProtectedRoute>}
        />

        <Route
          path="/recruiter/jobs"
          element={<ProtectedRoute allowedRole="recruiter"><RecruiterJobs /></ProtectedRoute>}
        />
        <Route
          path="/recruiter/jobs/:jobId/applicants"
          element={<ProtectedRoute allowedRole="recruiter"><JobApplicants /></ProtectedRoute>}
        />
        <Route
          path="/recruiter/analytics"
          element={<ProtectedRoute allowedRole="recruiter"><RecruiterAnalytics /></ProtectedRoute>}
        />
      </Routes>
    </div>
  );
}
