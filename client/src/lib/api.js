import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';
export const CSRF_COOKIE_NAME = import.meta.env.VITE_CSRF_COOKIE_NAME || 'ths_csrf';

export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: { 'X-Requested-With': 'XMLHttpRequest' },
});

function readCookie(name) {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.split('; ').find((entry) => entry.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

api.interceptors.request.use((config) => {
  const method = String(config.method || 'get').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const token = readCookie(CSRF_COOKIE_NAME);
    if (token) config.headers['X-CSRF-Token'] = token;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = String(error.config?.url || '');
    const isSessionCheck = url.includes('/auth/login') || url.includes('/auth/me') || url.includes('/auth/setup');
    if (status === 401 && !isSessionCheck) {
      window.dispatchEvent(new CustomEvent('ths:unauthorized'));
    }
    return Promise.reject(error);
  },
);

export async function ensureCsrfToken() {
  const { data } = await api.get('/auth/csrf');
  return data.data.csrfToken;
}

export function apiMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.message || error?.message || fallback;
}

export function apiFieldErrors(error) {
  const errors = error?.response?.data?.errors;
  return errors && typeof errors === 'object' ? errors : {};
}
