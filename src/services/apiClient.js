import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
export const USE_MOCKS = String(import.meta.env.VITE_USE_MOCKS ?? 'true').toLowerCase() === 'true';

const TOKEN_STORAGE_KEY = 'eagle_cabs_auth_token';

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

/**
 * Central Axios instance configured for EAGLE CABS backend API.
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(normalizeApiError(error))
);

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(normalizeApiError(error))
);

/**
 * Normalizes Axios/network/API errors into a consistent shape:
 * { success: false, status, message, errors }
 */
export function normalizeApiError(error) {
  if (error?.response) {
    const { status, data } = error.response;
    return {
      success: false,
      status,
      message: data?.message || `Request failed with status ${status}`,
      errors: data?.errors || null,
    };
  }
  if (error?.request) {
    return {
      success: false,
      status: 0,
      message: 'Unable to reach EAGLE CABS server. Check network or API URL.',
      errors: null,
    };
  }
  return {
    success: false,
    status: 500,
    message: error?.message || 'Unexpected error occurred.',
    errors: null,
  };
}

/**
 * LocalStorage helper for persistent mock CRUD during frontend development.
 */
export function readMockStore(key, fallbackData) {
  try {
    const raw = localStorage.getItem(`ec_mock_${key}`);
    if (!raw) {
      localStorage.setItem(`ec_mock_${key}`, JSON.stringify(fallbackData));
      return structuredClone(fallbackData);
    }
    return JSON.parse(raw);
  } catch {
    return structuredClone(fallbackData);
  }
}

export function writeMockStore(key, value) {
  try {
    localStorage.setItem(`ec_mock_${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
  return value;
}

export function mockSuccess(data, message = 'OK') {
  return Promise.resolve({ success: true, data, message });
}
