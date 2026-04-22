import DashboardHeader from '@/components/dashboard/DashboardHeader';
import SideBar from '@/components/dashboard/SideBar';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';

const DashBoardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarProvider>
      <div className='flex h-screen'>
        <SideBar />
        <main className='fle p-3'>
          <div className='rounded-2xl h-screen border bg-white/90 backdrop-blur-sm'>
            <DashboardHeader />
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
};

export default DashBoardLayout;
