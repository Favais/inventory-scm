import DashboardHeader from '@/components/dashboard/DashboardHeader';
import SideBar from '@/components/layout/SideBar';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';

const DashBoardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarProvider>
      <div className='flex h-screen w-full'>
        <SideBar />
        <main className='flex-1 overflow-hidden min-w-0'>
          <div className='rounded-2xl flex flex-col bg-black/5 pb-3 h-full border backdrop-blur-sm'>
            <DashboardHeader />
            <div className='flex-1 min-h-0'>{children}</div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
};

export default DashBoardLayout;
