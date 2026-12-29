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
 * LocalStorage helper for persistent local data until backend APIs are connected.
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
