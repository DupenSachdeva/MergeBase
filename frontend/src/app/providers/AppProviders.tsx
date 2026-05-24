import { PropsWithChildren, useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';

export function AppProviders({ children }: PropsWithChildren) {
  const hydrateAuth = useAuthStore((state) => state.hydrate);
  const initializeTheme = useThemeStore((state) => state.initialize);

  useEffect(() => {
    hydrateAuth();
    initializeTheme();
  }, [hydrateAuth, initializeTheme]);

  return <BrowserRouter>{children}</BrowserRouter>;
}
