import api from './api';

export const gradeService = {
  // Get all grades
  getGrades: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) params.append(key, filters[key]);
    });
    const response = await api.get(`/grades?${params}`);
    return response.data;
  },

  // Get single grade
  getGrade: async (id) => {
    const response = await api.get(`/grades/${id}`);
    return response.data;
  },

  // Get student grades
  getStudentGrades: async () => {
    const response = await api.get('/grades/student');
    return response.data;
  },

  // Get recent grades (for teachers)
  getRecentGrades: async () => {
    const response = await api.get('/grades/recent');
    return response.data;
  },

  // Create grade
  createGrade: async (gradeData) => {
    const response = await api.post('/grades', gradeData);
    return response.data;
  },

  // Update grade
  updateGrade: async (id, gradeData) => {
    const response = await api.put(`/grades/${id}`, gradeData);
    return response.data;
  },

  // Delete grade
  deleteGrade: async (id) => {
    const response = await api.delete(`/grades/${id}`);
    return response.data;
  },

  // Bulk create grades
  bulkCreateGrades: async (gradesData) => {
    const response = await api.post('/grades/bulk', gradesData);
    return response.data;
  }
};
