'use client';
import { logoutThunk } from '@/lib/redux/features/auth/authThunks';
import { useAppDispatch } from '@/lib/redux/hooks';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { set } from 'zod';

const useLogout = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const dispatch = useAppDispatch();

  const logout = async () => {
    try {
      setLoading(true);
      setError('');

      await dispatch(logoutThunk()).unwrap();

      // Show success toast on successful logout
      toast.success('Logout successful!');

      router.push('/login');

      console.log('User logged out');
    } catch (error: any) {
      setError(error.response?.data?.message || 'Logout failed');
      toast.error('Failed to logout.');
    } finally {
      setLoading(false);
    }
  };
  return { logout, loading, error };
};

export default useLogout;
