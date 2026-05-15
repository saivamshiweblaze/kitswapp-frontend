import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Home         from "./pages/Home";
import Gallery      from "./pages/Gallery";
import Achievements from "./pages/Achievements";

import Login          from "./pages/Login";
import ChangePassword from "./pages/ChangePassword";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword  from "./pages/ResetPassword";
import Profile        from "./pages/Profile";

import HodDashboard  from "./pages/hod/Dashboard";
import HODTimetable  from "./pages/hod/Timetable";
import HODInbox      from "./pages/hod/Inbox";
import HODProjects   from "./pages/hod/Projects";
import HODStudents   from "./pages/hod/Students";

import FacultyDashboard  from "./pages/faculty/FacultyDashboard";
import FacultyAttendance from "./pages/faculty/FacultyAttendance";
import FacultyMaterials  from "./pages/faculty/FacultyMaterials";
import FacultyMarks      from "./pages/faculty/FacultyMarks";
import FacultyInternals  from "./pages/faculty/FacultyInternals";
import FacultyTimetable  from "./pages/faculty/FacultyTimetable";

import StudentDashboard  from "./pages/student/StudentDashboard";
import StudentAttendance from "./pages/student/StudentAttendance";
import StudentMaterials  from "./pages/student/StudentMaterials";
import StudentTimetable  from "./pages/student/StudentTimetable";
import StudentProjects   from "./pages/student/StudentProjects";
import StudentInbox      from "./pages/student/StudentInbox";

import ExamDashboard from "./pages/Exams/ExamDashboard";
import StudentResults from "./pages/Exams/Results";

import ProtectedRoute from "./components/protectedroute";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/"             element={<Home />} />
        <Route path="/gallery"      element={<Gallery />} />
        <Route path="/achievements" element={<Achievements />} />
        <Route path="/login"        element={<Login />} />
	<Route path="/change-password" element={<ChangePassword />} />
        <Route path="/forgot-password"            element={<ForgotPassword />} />
        <Route path="/reset-password/:uid/:token" element={<ResetPassword />} />

        {/* HOD */}
        <Route path="/hod/dashboard"       element={<ProtectedRoute allowedRole="hod"><HodDashboard /></ProtectedRoute>} />
        <Route path="/hod/timetable"       element={<ProtectedRoute allowedRole="hod"><HODTimetable /></ProtectedRoute>} />
        <Route path="/hod/inbox"           element={<ProtectedRoute allowedRole="hod"><HODInbox /></ProtectedRoute>} />
        <Route path="/hod/projects"        element={<ProtectedRoute allowedRole="hod"><HODProjects /></ProtectedRoute>} />
        <Route path="/hod/students"        element={<ProtectedRoute allowedRole="hod"><HODStudents /></ProtectedRoute>} />
        <Route path="/hod/profile"         element={<ProtectedRoute allowedRole="hod"><Profile /></ProtectedRoute>} />
        <Route path="/hod/change-password" element={<ProtectedRoute allowedRole="hod"><ChangePassword /></ProtectedRoute>} />

        {/* Faculty */}
        <Route path="/faculty/dashboard"       element={<ProtectedRoute allowedRole="faculty"><FacultyDashboard /></ProtectedRoute>} />
        <Route path="/faculty/attendance"      element={<ProtectedRoute allowedRole="faculty"><FacultyAttendance /></ProtectedRoute>} />
        <Route path="/faculty/marks"           element={<ProtectedRoute allowedRole="faculty"><FacultyMarks /></ProtectedRoute>} />
        <Route path="/faculty/materials"       element={<ProtectedRoute allowedRole="faculty"><FacultyMaterials /></ProtectedRoute>} />
        <Route path="/faculty/internals"       element={<ProtectedRoute allowedRole="faculty"><FacultyInternals /></ProtectedRoute>} />
        <Route path="/faculty/timetable"       element={<ProtectedRoute allowedRole="faculty"><FacultyTimetable /></ProtectedRoute>} />
        <Route path="/faculty/profile"         element={<ProtectedRoute allowedRole="faculty"><Profile /></ProtectedRoute>} />
        <Route path="/faculty/change-password" element={<ProtectedRoute allowedRole="faculty"><ChangePassword /></ProtectedRoute>} />

        {/* Student */}
        <Route path="/student/dashboard"       element={<ProtectedRoute allowedRole="student"><StudentDashboard /></ProtectedRoute>} />
        <Route path="/student/attendance"      element={<ProtectedRoute allowedRole="student"><StudentAttendance /></ProtectedRoute>} />
        <Route path="/student/materials"       element={<ProtectedRoute allowedRole="student"><StudentMaterials /></ProtectedRoute>} />
        <Route path="/student/timetable"       element={<ProtectedRoute allowedRole="student"><StudentTimetable /></ProtectedRoute>} />
        <Route path="/student/projects"        element={<ProtectedRoute allowedRole="student"><StudentProjects /></ProtectedRoute>} />
        <Route path="/student/results"         element={<ProtectedRoute allowedRole="student"><StudentResults /></ProtectedRoute>} />
        <Route path="/student/inbox"           element={<ProtectedRoute allowedRole="student"><StudentInbox /></ProtectedRoute>} />
        <Route path="/student/profile"         element={<ProtectedRoute allowedRole="student"><Profile /></ProtectedRoute>} />
        <Route path="/student/change-password" element={<ProtectedRoute allowedRole="student"><ChangePassword /></ProtectedRoute>} />

        {/* Exam Branch */}
        <Route path="/exam/dashboard"       element={<ProtectedRoute allowedRole="exam_branch"><ExamDashboard /></ProtectedRoute>} />
        <Route path="/exam/change-password" element={<ProtectedRoute allowedRole="exam_branch"><ChangePassword /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
