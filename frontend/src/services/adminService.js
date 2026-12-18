import api, { ADMIN_TOKEN_KEY, ADMIN_USER_KEY } from './api';

export async function loginAdmin(credentials) {
  const response = await api.post('/admin/login', credentials);
  const { token, admin } = response.data;
  if (token) {
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
  }
  if (admin) {
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(admin));
  }
  return response.data;
}

export async function getCurrentAdmin() {
  const response = await api.get('/admin/me');
  if (response.data?.admin) {
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(response.data.admin));
  }
  return response.data.admin;
}

export function logoutAdmin() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_USER_KEY);
}

export function getStoredToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function getStoredAdmin() {
  const raw = localStorage.getItem(ADMIN_USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
