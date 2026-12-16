'use client';
import { ChevronDown, LogOut } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  useSidebar,
} from '../ui/sidebar';
import { useAppSelector } from '@/lib/redux/hooks';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '../ui/collapsible';
import { navItems, otherNavItems } from '@/lib/utils/menu';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import useLogout from '@/hooks/useLogout';
import SidebarHeaderSkeleton from '../dashboard/SidebarHeaderSkeleton';
import { useUnreadCount } from '@/features/notification/hooks/useNotifications';

const SideBar = () => {
  const { user } = useAppSelector((state) => state.auth);
  const { logout, error } = useLogout();
  const { open, state } = useSidebar();
  const pathname = usePathname();
  const { data: unreadCount } = useUnreadCount();

  const isRouteActive = (pathname: string, href: string, exact = false) => {
    if (exact) return pathname === href;

    return pathname === href;
  };

  const isParentActive = (
    pathname: string,
    item: { href: string; subItems?: any[]; exact?: boolean },
  ) => {
    if (isRouteActive(pathname, item.href)) return true;

    return item.subItems?.some((subItem) =>
      isRouteActive(pathname, subItem.href),
    );
  };

  return (
    <Sidebar collapsible='icon'>
      <SidebarHeader>
        <div
          className={`bg-[#808F85] text-white rounded-md border border-muted-foreground/50 ${state === 'expanded' ? 'w-full px-2 py-2' : 'bg-transparent border-none'} transition-all duration-300 ease-in-out`}
        >
          {user ? (
            <div className='flex justify-between items-center'>
              <Avatar
                className={`w-8 h-8 ${state === 'expanded' ? 'mr-2' : ''} transition-all duration-300 ease-in-out`}
              >
                <AvatarImage src={user?.avatar} alt={user?.firstName} />
                <AvatarFallback>
                  {user ? `${user?.firstName?.[0]}${user?.lastName?.[0]}` : 'U'}
                </AvatarFallback>
              </Avatar>
              <SidebarMenu>
                <SidebarMenuItem>
                  {open && (
                    <div>
                      <p className=' font-semibold'>
                        {user?.firstName} {user?.lastName}
                      </p>
                      <p className='text-xs text-muted'>{user?.role}</p>
                    </div>
                  )}
                </SidebarMenuItem>
              </SidebarMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton className='hover:bg-accent-foreground/10 w-fit'>
                    <ChevronDown className='ml-auto' />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent className='w-full'>
                  {user?.managedWarehouse?.length > 0 &&
                    user?.managedWarehouse?.map((warehouse, idx) => (
                      <DropdownMenuItem key={idx}>
                        {warehouse.name}
                      </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <SidebarHeaderSkeleton />
          )}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup title='Main'>
          <SidebarGroupLabel>General</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = isParentActive(pathname, item);
                if (!item.subItems) {
                  return (
                    <Link key={item.label} href={item.href}>
                      <SidebarMenuItem>
                        <SidebarMenuButton
                          className={cn(
                            'w-full hover:bg-accent-foreground/10',
                            isActive && 'bg-accent',
                          )}
                        >
                          {Icon && <Icon className='mr-2' />}
                          {item.label}
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    </Link>
                  );
                }
                return (
                  <Collapsible key={item.label}>
                    <SidebarMenuItem className='cursor-pointer'>
                      <SidebarMenuButton
                        className={cn(
                          `flex items-center justify-between w-full ${isActive && 'bg-accent'}`,
                        )}
                      >
                        <Link href={item.href} className='flex'>
                          {Icon && <Icon className='mr-2' />}
                          {item.label}
                        </Link>
                        <CollapsibleTrigger className='group' asChild>
                          <SidebarMenuSubButton>
                            {item.subItems && (
                              <ChevronDown className='ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180' />
                            )}
                          </SidebarMenuSubButton>
                        </CollapsibleTrigger>
                      </SidebarMenuButton>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.subItems?.map((subItem) => {
                            const SubIcon = subItem.icon;

                            return (
                              <Link
                                key={subItem.label}
                                href={subItem.href}
                                passHref
                                className={''}
                              >
                                <SidebarMenuItem className='cursor-pointer'>
                                  <SidebarMenuButton
                                    className={`hover:bg-accent-foreground/10 w-full ${pathname === subItem.href ? 'bg-accent' : ''}`}
                                  >
                                    {SubIcon && <SubIcon className='mr-2' />}
                                    {subItem.label}
                                  </SidebarMenuButton>
                                </SidebarMenuItem>
                              </Link>
                            );
                          })}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup title='Others'>
          <SidebarGroupLabel>Others</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {otherNavItems.map((item) => {
                if (
                  item.href === '/user-management' &&
                  !['ADMIN', 'MANAGER'].includes(user?.role ?? '')
                ) {
                  return null;
                }

                const badgeCount = (badgeKey) => {
                  switch (badgeKey) {
                    case 'alerts':
                      return unreadCount ?? 0;
                      break;
                    default:
                      return 0;
                  }
                };

                return (
                  <Link key={item.label} href={item.href} passHref>
                    <SidebarMenuItem className='cursor-pointer'>
                      <SidebarMenuButton
                        className={`hover:bg-accent-foreground/10 w-full ${pathname === item.href ? 'bg-accent' : ''}`}
                      >
                        {item.icon && <item.icon className='mr-2' />}
                        {item.label}
                        {item.badgeKey && (
                          <span className='ml-auto bg-red-500 text-white rounded-full px-2 py-0.5 text-xs'>
                            {badgeCount(item.badgeKey)}
                          </span>
                        )}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </Link>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className='mb-10'>
        <Button
          className='flex gap-3'
          variant={'destructive'}
          onClick={() => logout()}
        >
          <LogOut />
          {open && <span>Logout</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
};

export default SideBar;
