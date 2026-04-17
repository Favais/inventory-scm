import React from 'react';
import { Breadcrumb } from '../ui/breadcrumb';

const NavBreadcrumb = () => {
    const pathname = 
  return <div>
    <Breadcrumb>
      <Breadcrumb.Item>
        <Breadcrumb.Link href='/dashboard'>Dashboard</Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Item>
        <Breadcrumb.Link href='/dashboard/inventory'>Inventory</Breadcrumb.Link>
      </Breadcrumb.Item>
    </Breadcrumb>
  </div>;
};

export default NavBreadcrumb;
