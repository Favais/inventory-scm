'use client';
import CategoryDistribution from '@/components/dashboard/CategoryDistribution';
import { DatePickerWithRange } from '@/components/dashboard/DateRange';
import QuickActions from '@/components/dashboard/QuickActions';
import RecentActivity from '@/components/dashboard/RecentActivity';
import { StatCards } from '@/components/dashboard/StatCards';
import StockMvChart from '@/components/dashboard/StockMvChart';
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
    <div className='h-full p-2 space-y-4 overflow-y-auto'>
      <StatCards />
      <div className='grid grid-cols-[2fr_2fr_1fr] gap-3'>
        <StockMvChart />
        <CategoryDistribution />
        <QuickActions />
      </div>
      <RecentActivity />
    </div>
  );
};

export default DashboardPage;
