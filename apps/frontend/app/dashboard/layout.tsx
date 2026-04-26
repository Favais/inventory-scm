import DashboardHeader from '@/components/dashboard/DashboardHeader';
import SideBar from '@/components/dashboard/SideBar';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';

const DashBoardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarProvider>
      <div className='flex h-screen w-full'>
        <SideBar />
        <main className='flex-1 p-3 overflow-hidden'>
          <div className='rounded-2xl flex flex-col pb-3 h-full border bg-white/90 backdrop-blur-sm'>
            <DashboardHeader />
            <div className='flex-1 overflow-y-auto'>{children}</div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
};

export default DashBoardLayout;
