import { create } from 'zustand';
import { authApi } from '@/services/api/authApi';
import { authStorage } from '@/lib/storage';
import { AuthResponse, User } from '@/types/api';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isHydrating: boolean;
  setSession: (response: AuthResponse) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setUser: (user: User | null) => void;
  hydrate: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isHydrating: true,
  setSession: (response) => {
    authStorage.setSession(response.accessToken, response.refreshToken, response.user);
    set({
      user: response.user,
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      isAuthenticated: true,
    });
  },
  setTokens: (accessToken, refreshToken) => {
    authStorage.setTokens(accessToken, refreshToken);
    set({ accessToken, refreshToken, isAuthenticated: true });
  },
  setUser: (user) => {
    if (user) {
      authStorage.setUser(user);
    }
    set({ user, isAuthenticated: Boolean(user && get().accessToken) });
  },
  hydrate: async () => {
    const accessToken = authStorage.getAccessToken();
    const refreshToken = authStorage.getRefreshToken();
    const cachedUser = authStorage.getUser<User>();

    if (!accessToken || !refreshToken) {
      authStorage.clear();
      set({ isHydrating: false, isAuthenticated: false });
      return;
    }

    set({
      accessToken,
      refreshToken,
      user: cachedUser,
      isAuthenticated: true,
      isHydrating: true,
    });

    try {
      const user = await authApi.me();
      authStorage.setUser(user);
      set({ user, isHydrating: false, isAuthenticated: true });
    } catch {
      authStorage.clear();
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        isHydrating: false,
      });
    }
  },
  logout: async () => {
    try {
      if (get().accessToken) {
        await authApi.logout();
      }
    } finally {
      authStorage.clear();
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
      });
    }
  },
}));
