import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import Layout from './components/Layout/Layout';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Dashboard from './components/Dashboard/Dashboard';
import CourseList from './components/Course/CourseList';
import CourseDetail from './components/Course/CourseDetail';
import CourseForm from './components/Course/CourseForm';
import GradeList from './components/Grade/GradeList';
import BulkGradeUpload from './components/Grade/BulkGradeUpload';
import GradeStatistics from './components/Grade/GradeStatistics';
import StudentGradeView from './components/Grade/StudentGradeView';
import AttendanceList from './components/Attendance/AttendanceList';
import AttendanceModal from './components/Attendance/AttendanceModal';
import AttendanceStatistics from './components/Attendance/AttendanceStatistics';
import StudentAttendanceView from './components/Attendance/StudentAttendanceView';
import './styles/global.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/test" element={<div>Test Page - No Auth Required</div>} />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="courses" element={<CourseList />} />
            <Route path="courses/new" element={<CourseForm />} />
            <Route path="courses/:id" element={<CourseDetail />} />
            <Route path="courses/:id/edit" element={<CourseForm />} />
            <Route path="grades" element={<GradeList />} />
            <Route path="grades/bulk" element={<BulkGradeUpload />} />
            <Route path="courses/:courseId/grades" element={<GradeList />} />
            <Route path="courses/:courseId/statistics" element={<GradeStatistics />} />
            <Route path="students/:studentId/grades" element={<StudentGradeView />} />
            <Route path="attendance" element={<AttendanceList />} />
            <Route path="attendance/take" element={<AttendanceModal />} />
            <Route path="courses/:courseId/attendance" element={<AttendanceList />} />
            <Route path="courses/:courseId/attendance/statistics" element={<AttendanceStatistics />} />
            <Route path="students/:studentId/attendance" element={<StudentAttendanceView />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;