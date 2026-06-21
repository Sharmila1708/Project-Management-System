import axiosInstance from './axiosInstance';

export const tasksAPI = {
  getAll: (params) => axiosInstance.get('/tasks', { params }),
  getById: (id) => axiosInstance.get(`/tasks/${id}`),
  create: (data) => axiosInstance.post('/tasks', data),
  update: (id, data) => axiosInstance.put(`/tasks/${id}`, data),
  delete: (id) => axiosInstance.delete(`/tasks/${id}`),
};
