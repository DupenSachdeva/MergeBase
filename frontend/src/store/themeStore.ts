import { create } from 'zustand';

type Theme = 'light' | 'dark';
const THEME_KEY = 'mergebase.theme';

interface ThemeState {
  theme: Theme;
  initialize: () => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  localStorage.setItem(THEME_KEY, theme);
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: 'dark',
  initialize: () => {
    const saved = localStorage.getItem(THEME_KEY) as Theme | null;
    const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    const theme = saved ?? preferred;
    applyTheme(theme);
    set({ theme });
  },
  setTheme: (theme) => {
    applyTheme(theme);
    set({ theme });
  },
  toggleTheme: () => {
    const theme = get().theme === 'dark' ? 'light' : 'dark';
    applyTheme(theme);
    set({ theme });
  },
}));
