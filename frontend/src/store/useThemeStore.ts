import { create } from 'zustand';
import type { Theme } from '../types';

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

// Apply theme from localStorage immediately on script load (before React renders)
const savedTheme = (localStorage.getItem('kiro_theme') as Theme) || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);

export const useThemeStore = create<ThemeState>((set) => ({
  theme: savedTheme,
  setTheme: (theme) => {
    localStorage.setItem('kiro_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    set({ theme });
  },
}));
