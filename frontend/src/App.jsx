import { Navigate, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import CandidateDashboard from './pages/CandidateDashboard'
import RecruiterDashboard from './pages/RecruiterDashboard'
import AdminDashboard from './pages/AdminDashboard'
import CandidateProfile from './pages/CandidateProfile'
import RecruiterProfile from './pages/RecruiterProfile'
import ResumeUpload from './pages/ResumeUpload'
import Jobs from './pages/Jobs'
import JobDetails from './pages/JobDetails'
import Assessment from './pages/Assessment'
import CandidateApplications from './pages/CandidateApplications'
import RecruiterJobs from './pages/RecruiterJobs'
import JobForm from './pages/JobForm'
import Ranking from './pages/Ranking'
import Notifications from './pages/Notifications'

function RoleLayout({ roles }) {
  return <ProtectedRoute roles={roles}><Layout /></ProtectedRoute>
}

export default function App() {
  return <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />

    <Route element={<RoleLayout roles={['candidate']} />}>
      <Route path="/candidate" element={<CandidateDashboard />} />
      <Route path="/candidate/profile" element={<CandidateProfile />} />
      <Route path="/candidate/resume" element={<ResumeUpload />} />
      <Route path="/candidate/applications" element={<CandidateApplications />} />
      <Route path="/jobs" element={<Jobs />} />
      <Route path="/jobs/:id" element={<JobDetails />} />
      <Route path="/applications/:applicationId/assessment" element={<Assessment />} />
    </Route>

    <Route element={<RoleLayout roles={['recruiter']} />}>
      <Route path="/recruiter" element={<RecruiterDashboard />} />
      <Route path="/recruiter/profile" element={<RecruiterProfile />} />
      <Route path="/recruiter/jobs" element={<RecruiterJobs />} />
      <Route path="/recruiter/jobs/new" element={<JobForm />} />
      <Route path="/recruiter/jobs/:jobId/ranking" element={<Ranking />} />
    </Route>

    <Route element={<RoleLayout roles={['admin']} />}>
      <Route path="/admin" element={<AdminDashboard />} />
    </Route>

    <Route element={<RoleLayout roles={['candidate','recruiter','admin']} />}>
      <Route path="/notifications" element={<Notifications />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
}
