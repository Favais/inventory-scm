// app/auth-init.tsx
'use client';
import { useEffect } from 'react';
import { useAppDispatch } from '@/lib/redux/hooks';
import { loadUserThunk } from '@/lib/redux/features/auth/authThunks';

export default function AuthInit({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      dispatch(loadUserThunk());
    }
  }, [dispatch]);

  return <>{children}</>;
}
