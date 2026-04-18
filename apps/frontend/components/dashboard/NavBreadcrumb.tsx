'use client';
import { is } from 'zod/v4/locales';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../ui/breadcrumb';
import { usePathname } from 'next/navigation';
import { Slash } from 'lucide-react';

const NavBreadcrumb = () => {
  const pathname = usePathname();
  const pathSegments = pathname.split('/').filter(Boolean);
  return (
    <div>
      <Breadcrumb className=''>
        <BreadcrumbList>
          {pathSegments.map((segment, idx) => {
            const label = decodeURIComponent(segment)
              .replace(/-/g, ' ')
              .replace(/\b\w/g, (c) => c.toUpperCase());
            const isLast = idx === pathSegments.length - 1;
            return (
              <div key={idx} className='flex items-center'>
                <BreadcrumbItem key={idx}>
                  {isLast ? (
                    <BreadcrumbPage>{label}</BreadcrumbPage>
                  ) : (
                    <div>
                      <BreadcrumbSeparator>
                        <Slash className='w-4 h-4' />
                      </BreadcrumbSeparator>
                      <BreadcrumbLink href={segment}>{label}</BreadcrumbLink>
                    </div>
                  )}
                </BreadcrumbItem>
              </div>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
};

export default NavBreadcrumb;
