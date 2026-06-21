import axiosInstance from './axiosInstance';

export const projectsAPI = {
  getAll: (params) => axiosInstance.get('/projects', { params }),
  getById: (id) => axiosInstance.get(`/projects/${id}`),
  create: (data) => axiosInstance.post('/projects', data),
  update: (id, data) => axiosInstance.put(`/projects/${id}`, data),
  delete: (id) => axiosInstance.delete(`/projects/${id}`),
};
