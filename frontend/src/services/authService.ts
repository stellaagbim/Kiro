import axios from 'axios';
import type { AuthResponse, User } from '../types';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

let _backendUp: boolean | null = null;

async function backendAvailable(): Promise<boolean> {
  if (_backendUp !== null) return _backendUp;
  try {
    await axios.get(`${API}/health`, { timeout: 2000 });
    _backendUp = true;
  } catch {
    _backendUp = false;
  }
  setTimeout(() => { _backendUp = null; }, 30_000);
  return _backendUp!;
}

function getUsers(): Record<string, { user: User; password: string }> {
  const raw = localStorage.getItem('kiro_users_db');
  return raw ? JSON.parse(raw) : {};
}
function saveUsers(users: Record<string, { user: User; password: string }>) {
  localStorage.setItem('kiro_users_db', JSON.stringify(users));
}

export const authService = {
  async register(
    email: string,
    username: string,
    password: string,
    displayName?: string
  ): Promise<AuthResponse> {
    if (await backendAvailable()) {
      const { data } = await axios.post(`${API}/auth/register`, {
        email,
        username,
        password,
        display_name: displayName || username,
      });
      return { access_token: data.access_token, token_type: data.token_type, user: data.user };
    }

    const users = getUsers();
    if (users[email]) throw { response: { data: { detail: 'Email already taken' } } };
    if (Object.values(users).find((u) => u.user.username === username))
      throw { response: { data: { detail: 'Username already taken' } } };
    if (password.length < 8)
      throw { response: { data: { detail: 'Password must be at least 8 characters' } } };

    const user: User = {
      id: Math.floor(Math.random() * 900000) + 100000,
      email,
      username,
      display_name: displayName || username,
    };
    users[email] = { user, password };
    saveUsers(users);
    const token = btoa(JSON.stringify({ sub: user.id, email }));
    return { access_token: token, token_type: 'bearer', user };
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    if (await backendAvailable()) {
      const { data } = await axios.post(`${API}/auth/login`, { email, password });
      return { access_token: data.access_token, token_type: data.token_type, user: data.user };
    }

    const users = getUsers();
    const entry = users[email];
    if (!entry || entry.password !== password)
      throw { response: { data: { detail: 'Invalid credentials' } } };
    const token = btoa(JSON.stringify({ sub: entry.user.id, email }));
    return { access_token: token, token_type: 'bearer', user: entry.user };
  },
};
