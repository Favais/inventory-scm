// hooks/useLogin.ts
import { useState } from 'react';
import { loginThunk } from '@/lib/redux/features/auth/authThunks';
import { LoginRequest } from '@/types/auth.types';
import { useAppDispatch } from '@/lib/redux/hooks';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { AxiosError } from 'axios';

export const useLogin = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const dispatch = useAppDispatch();

  const login = async (data: LoginRequest) => {
    try {
      setLoading(true);
      setError('');

      const login = await dispatch(loginThunk(data)).unwrap(); // Dispatch the login thunk to handle authentication logic

      // Show success toast on successful login
      toast.success('Login successful!', {
        description: `Welcome back, ${login.user.firstName}!`,
      });

      router.push('/dashboard'); // Redirect to dashboard after successful login
    } catch (error: any) {
      console.log(error);
      setError(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return { login, loading, error };
};
