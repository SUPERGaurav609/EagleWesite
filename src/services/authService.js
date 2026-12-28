import { apiClient, USE_MOCKS, setAuthToken, getAuthToken, mockSuccess } from './apiClient';

const ADMIN_USER_KEY = 'ec_mock_admin_user';

const DEFAULT_ADMIN = {
  id: 'adm-1',
  name: 'Rajesh Kumar',
  email: 'admin@eaglecabs.in',
  role: 'Super Admin',
  phone: '+91 98765 43210',
};

export const authService = {
  async login({ email, password }) {
    if (USE_MOCKS) {
      if (!email || !password) {
        return Promise.reject({ success: false, status: 400, message: 'Email and password are required.' });
      }
      if (email === 'admin@eaglecabs.in' && password === 'Eagle@2026') {
        const token = 'mock_jwt_eagle_cabs_admin_token';
        setAuthToken(token);
        localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(DEFAULT_ADMIN));
        return mockSuccess({ token, user: DEFAULT_ADMIN }, 'Logged in successfully');
      }
      return Promise.reject({
        success: false,
        status: 401,
        message: 'Invalid credentials. Try admin@eaglecabs.in / Eagle@2026',
      });
    }
    const res = await apiClient.post('/auth/login', { email, password });
    if (res?.data?.token) setAuthToken(res.data.token);
    return res;
  },

  async logout() {
    setAuthToken('');
    localStorage.removeItem(ADMIN_USER_KEY);
    if (!USE_MOCKS) {
      try {
        await apiClient.post('/auth/logout');
      } catch {
        // Proceed with client logout regardless
      }
    }
    return mockSuccess(null, 'Logged out');
  },

  isAuthenticated() {
    return Boolean(getAuthToken());
  },

  getCurrentUser() {
    try {
      const raw = localStorage.getItem(ADMIN_USER_KEY);
      return raw ? JSON.parse(raw) : DEFAULT_ADMIN;
    } catch {
      return DEFAULT_ADMIN;
    }
  },

  async updateProfile(profile) {
    if (USE_MOCKS) {
      const updated = { ...this.getCurrentUser(), ...profile };
      localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(updated));
      return mockSuccess(updated, 'Profile updated');
    }
    return apiClient.put('/auth/profile', profile);
  },

  async changePassword({ currentPassword, newPassword }) {
    if (USE_MOCKS) {
      if (!currentPassword || !newPassword || newPassword.length < 6) {
        return Promise.reject({
          success: false,
          status: 400,
          message: 'New password must be at least 6 characters.',
        });
      }
      return mockSuccess(null, 'Password changed successfully (Mock)');
    }
    return apiClient.post('/auth/change-password', { currentPassword, newPassword });
  },
};
