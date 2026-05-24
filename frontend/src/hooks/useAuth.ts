import { useState } from 'react';
import { authApi } from '@/services/api/authApi';
import { useAuthStore } from '@/store/authStore';
import { getErrorMessage } from '@/lib/errors';

export function useAuth() {
  const auth = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function login(payload: { email: string; password: string }) {
    setLoading(true);
    setError(null);
    try {
      const response = await authApi.login(payload);
      auth.setSession(response);
      return response;
    } catch (err) {
      const message = getErrorMessage(err, 'Unable to sign in');
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function signup(payload: { email: string; username: string; password: string }) {
    setLoading(true);
    setError(null);
    try {
      const response = await authApi.signup(payload);
      auth.setSession(response);
      return response;
    } catch (err) {
      const message = getErrorMessage(err, 'Unable to create account');
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  return {
    ...auth,
    login,
    signup,
    loading,
    error,
  };
}
