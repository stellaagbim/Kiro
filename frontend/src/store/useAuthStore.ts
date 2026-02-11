import { create } from 'zustand';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>((set) => {
  const storedToken = localStorage.getItem('kiro_token');
  const storedUser = localStorage.getItem('kiro_user');

  return {
    user: storedUser ? JSON.parse(storedUser) : null,
    token: storedToken,
    isAuthenticated: !!storedToken,

    login: (user, token) => {
      localStorage.setItem('kiro_token', token);
      localStorage.setItem('kiro_user', JSON.stringify(user));
      set({ user, token, isAuthenticated: true });
    },

    logout: () => {
      localStorage.removeItem('kiro_token');
      localStorage.removeItem('kiro_user');
      set({ user: null, token: null, isAuthenticated: false });
    },

    updateUser: (updates) => {
      set((state) => {
        if (!state.user) return state;
        const updated = { ...state.user, ...updates };
        localStorage.setItem('kiro_user', JSON.stringify(updated));
        return { user: updated };
      });
    },
  };
});
