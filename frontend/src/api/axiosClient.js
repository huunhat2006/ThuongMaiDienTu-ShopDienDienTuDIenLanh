import axios from 'axios';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  paramsSerializer: { indexes: null },
  timeout: 10000,
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => {
    const body = response.data;
    if (body?.success !== true) return Promise.reject({ message: body?.message || 'Phản hồi không hợp lệ.' });
    return body.data;
  },
  (error) => {
    const isNetworkError = !error.response;
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('auth_user');
      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler();
      }
    }
    return Promise.reject({
      isNetworkError,
      status: error.response?.status,
      ...(error.response?.data || {
        code: isNetworkError ? 'NETWORK_ERROR' : 'API_ERROR',
        message: 'Không thể kết nối máy chủ Backend.',
      }),
    });
  }
);

export default axiosClient;
