import axiosInstance from './axiosInstance';

export const dashboardAPI = {
  getStats: () => axiosInstance.get('/dashboard'),
};
