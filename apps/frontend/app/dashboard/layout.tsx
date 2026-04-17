import DashboardHeader from '@/components/dashboard/DashboardHeader';
import SideBar from '@/components/dashboard/SideBar';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';

const DashBoardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarProvider>
      <SideBar />
      <main className='flex-1 p-4'>
        <DashboardHeader />
        {children}
      </main>
    </SidebarProvider>
  );
};

export default DashBoardLayout;
