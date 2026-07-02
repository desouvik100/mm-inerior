import axios from 'axios';

/**
 * Axios instance pre-configured with the API base URL from the environment.
 * Requirements: 2.7, 2.8
 */
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 60000, // 60s — accommodates Cloudinary upload time
});

/**
 * AxiosInterceptor – a React component that registers request/response
 * interceptors once it mounts.
 *
 * Request interceptor: attaches `Authorization: Bearer <token>` on every
 * outgoing request using the token stored in localStorage.
 *
 * Response interceptor: catches 401 responses and redirects the browser to
 * /login so the user can re-authenticate.
 */
export function AxiosInterceptor({ children }) {
  // Request interceptor – attach the Bearer token
  axiosInstance.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor – redirect to /login on 401
  axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('adminData');
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
  );

  return children;
}

export default axiosInstance;
