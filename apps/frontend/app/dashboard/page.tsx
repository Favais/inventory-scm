'use client';
import PageLoader from '@/components/Loader';
import SpinLoader from '@/components/SpinLoader';
import { Button } from '@/components/ui/button';
import useLogout from '@/hooks/useLogout';
import api from '@/lib/api';
import {
  loadUserThunk,
  logoutThunk,
} from '@/lib/redux/features/auth/authThunks';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { RootState } from '@/lib/redux/store';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const DashboardPage = () => {
  const { logout, loading, error } = useLogout();
  const authState = useAppSelector((state: RootState) => state.auth);
  const router = useRouter();
  const dispatch = useAppDispatch();
  console.log(authState);
  // useEffect(() => {
  //   if (!authState.user || !authState.isAuthenticated) {
  //     router.push('/login');
  //   }
  // }, [authState.user, authState.isAuthenticated, router]);

  // useEffect(() => {
  //   if (!authState.isAuthenticated && !authState.isLoading) {
  //     router.replace('/login');
  //   }
  // }, [authState, router]);
  if (authState.isLoading) {
    return <PageLoader />;
  }
  if (authState.error) {
    return <div>Error: {authState.error}</div>;
  }
  return (
    <div className='p-4'>
      <h1 className='text-2xl font-bold mb-4'>Dashboard</h1>
      <p>
        Welcome to the Inventory Management System Dashboard!{' '}
        {authState.user?.firstName
          ? `Hello, ${authState.user.firstName}!`
          : 'Loading user information...'}
      </p>
      <Button onClick={logout} disabled={loading}>
        {loading ? <SpinLoader /> : 'Logout'}
      </Button>
    </div>
  );
};

export default DashboardPage;
