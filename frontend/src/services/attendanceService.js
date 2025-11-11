import api from './api';

export const attendanceService = {
  // Get all attendance records with optional filters
  getAttendance: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) params.append(key, filters[key]);
    });
    
    const response = await api.get(`/attendance?${params}`);
    return response.data;
  },

  // Get attendance for a specific course
  getCourseAttendance: async (courseId, filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) params.append(key, filters[key]);
    });
    
    const response = await api.get(`/attendance/course/${courseId}?${params}`);
    return response.data;
  },

  // Get attendance for a specific student
  getStudentAttendance: async (studentId, filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) params.append(key, filters[key]);
    });
    
    const response = await api.get(`/attendance/student/${studentId}?${params}`);
    return response.data;
  },

  // Record attendance (single or bulk)
  recordAttendance: async (attendanceData) => {
    const response = await api.post('/attendance', attendanceData);
    return response.data;
  },

  // Delete attendance record
  deleteAttendance: async (attendanceId) => {
    const response = await api.delete(`/attendance/${attendanceId}`);
    return response.data;
  },

  // Get attendance statistics for a course
  getCourseStatistics: async (courseId, filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) params.append(key, filters[key]);
    });

    const response = await api.get(`/attendance/course/${courseId}/statistics?${params}`);
    return response.data;
  },

  // Get course attendance statistics (alias for getCourseStatistics)
  getCourseAttendanceStatistics: async (courseId) => {
    const response = await api.get(`/attendance/course/${courseId}/statistics`);
    return response.data;
  }
};