import { useAuthStore } from '@/store/authStore';

export function useProtectedRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrating = useAuthStore((state) => state.isHydrating);
  return { isAuthenticated, isHydrating };
}
