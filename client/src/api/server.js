import axios from 'axios';
export function createServerApi() {
  const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    timeout: 15000,
  });
  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = 'Bearer ' + token;
    return config;
  });
  api.interceptors.response.use(
    (r) => r.data,
    (error) => {
      if (
        error.response?.status === 401 &&
        error.config.headers.Authorization ===
          'Bearer ' + localStorage.getItem('token')
      ) {
        localStorage.removeItem('token');
        window.dispatchEvent(new Event('signedOut'));
      }
      const data = error.response?.data;
      return Promise.reject(
        new Error(
          data?.errors?.[0]?.message ||
            data?.message ||
            'Unable to reach SpendWise. Please try again.',
        ),
      );
    },
  );
  return api;
}
