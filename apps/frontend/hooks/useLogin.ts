// hooks/useLogin.ts
import { useState } from 'react';
import { api } from '@/lib/api';

export const useLogin = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const login = async (data: { email: string; password: string }) => {
    try {
      setLoading(true);
      setError('');

      await api.post('/auth/login', data);

      // optionally update global auth state here
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return { login, loading, error };
};
