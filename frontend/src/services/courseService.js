import api from './api';

export const courseService = {
  // Get all courses based on user role
  getCourses: async () => {
    const response = await api.get('/courses');
    return response.data;
  },

  // Get single course
  getCourse: async (id) => {
    const response = await api.get(`/courses/${id}`);
    return response.data;
  },

  // Create course
  createCourse: async (courseData) => {
    const response = await api.post('/courses', courseData);
    return response.data;
  },

  // Update course
  updateCourse: async (id, courseData) => {
    const response = await api.put(`/courses/${id}`, courseData);
    return response.data;
  },

  // Delete course
  deleteCourse: async (id) => {
    const response = await api.delete(`/courses/${id}`);
    return response.data;
  },

  // Enroll student
  enrollStudent: async (courseId, studentId) => {
    const response = await api.post(`/courses/${courseId}/enroll`, { studentId });
    return response.data;
  },

  // Student self-enroll (no studentId required)
  selfEnroll: async (courseId) => {
    const response = await api.post(`/courses/${courseId}/enroll`);
    return response.data;
  },

  // Remove student
  removeStudent: async (courseId, studentId) => {
    const response = await api.delete(`/courses/${courseId}/students/${studentId}`);
    return response.data;
  },

  // Get available students for enrollment
  getAvailableStudents: async (courseId) => {
    const response = await api.get(`/courses/${courseId}/available-students`);
    return response.data;
  }
  ,

  // Get courses available for a student to enroll
  getBrowseCoursesForStudent: async () => {
    const response = await api.get('/courses/browse');
    return response.data;
  }
};