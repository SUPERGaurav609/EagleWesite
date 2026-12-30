import { apiClient, setAuthToken, getAuthToken } from './apiClient';

const ADMIN_USER_KEY = 'ec_admin_user';

const EMPTY_ADMIN = {
  id: '',
  name: '',
  email: '',
  role: 'Super Admin',
  phone: '',
  address: '',
  photo: '',
};

export const authService = {
  async login({ email, password }) {
    const res = await apiClient.post('/auth/login', { email, password });
    if (res?.data?.token) {
      setAuthToken(res.data.token);
    }
    if (res?.data?.user) {
      localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(res.data.user));
    }
    return res;
  },

  async logout() {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Proceed with client logout even if server is unreachable
    } finally {
      setAuthToken('');
      localStorage.removeItem(ADMIN_USER_KEY);
    }
    return { success: true, data: null, message: 'Logged out' };
  },

  isAuthenticated() {
    return Boolean(getAuthToken());
  },

  getCurrentUser() {
    try {
      const raw = localStorage.getItem(ADMIN_USER_KEY);
      return raw ? { ...EMPTY_ADMIN, ...JSON.parse(raw) } : EMPTY_ADMIN;
    } catch {
      return EMPTY_ADMIN;
    }
  },

  async getProfile() {
    const res = await apiClient.get('/auth/profile');
    if (res?.data) {
      localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(res.data));
    }
    return res;
  },

  async updateProfile(profile) {
    const res = await apiClient.put('/auth/profile', {
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      address: profile.address,
      photo: profile.photo,
    });
    if (res?.data) {
      localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(res.data));
    }
    return res;
  },

  async changeProfilePhoto(photo) {
    const res = await apiClient.patch('/auth/profile/photo', { photo });
    if (res?.data) {
      localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(res.data));
    }
    return res;
  },

  async changePassword({ currentPassword, newPassword }) {
    return apiClient.post('/auth/change-password', { currentPassword, newPassword });
  },
};
