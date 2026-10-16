'use client';
import CategoryDistribution from '@/components/dashboard/CategoryDistribution';
import QuickActions from '@/components/dashboard/QuickActions';
import RecentActivity from '@/components/dashboard/RecentActivity';
import { StatCards } from '@/components/dashboard/StatCards';
import StockMvChart from '@/components/dashboard/StockMvChart';
import PageLoader from '@/components/Loader';
import useLogout from '@/hooks/useLogout';
import { useAppSelector } from '@/lib/redux/hooks';
import { RootState } from '@/lib/redux/store';

const DashboardPage = () => {
  const { logout, loading, error } = useLogout();
  const authState = useAppSelector((state: RootState) => state.auth);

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
  // if (authState.isLoading) {
  //   return <PageLoader />;
  // }
  // if (authState.error) {
  //   return <div>Error: {authState.error}</div>;
  // }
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
