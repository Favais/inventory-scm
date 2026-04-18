import DashboardHeader from '@/components/dashboard/DashboardHeader';
import SideBar from '@/components/dashboard/SideBar';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';

const DashBoardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarProvider>
      <SideBar />
      <main className='flex-1 p-3'>
        <div className='rounded-2xl border border-muted-foreground/50 h-full bg-white/90 backdrop-blur-sm'>
          <DashboardHeader />
          {children}
        </div>
      </main>
    </SidebarProvider>
  );
};

export default DashBoardLayout;
