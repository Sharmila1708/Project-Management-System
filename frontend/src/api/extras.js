import axiosInstance from './axiosInstance';

export const commentsAPI = {
  getAll: (taskId) => axiosInstance.get(`/tasks/${taskId}/comments`),
  create: (taskId, data) => axiosInstance.post(`/tasks/${taskId}/comments`, data),
  update: (commentId, data) => axiosInstance.put(`/comments/${commentId}`, data),
  delete: (commentId) => axiosInstance.delete(`/comments/${commentId}`),
};

export const notificationsAPI = {
  getAll: () => axiosInstance.get('/notifications'),
  markAsRead: (id) => axiosInstance.put(`/notifications/${id}/read`),
  markAllAsRead: () => axiosInstance.put('/notifications/read-all'),
  delete: (id) => axiosInstance.delete(`/notifications/${id}`),
  clearAll: () => axiosInstance.delete('/notifications/clear-all'),
};

export const profileAPI = {
  get: () => axiosInstance.get('/profile'),
  update: (data) => axiosInstance.put('/profile', data),
  changePassword: (data) => axiosInstance.put('/profile/change-password', data),
};

export const statsAPI = {
  getOverview: () => axiosInstance.get('/stats/overview'),
  getProjectStats: (id) => axiosInstance.get(`/stats/projects/${id}`),
};
