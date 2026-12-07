import type { ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar, { type NavItem } from './Navbar.tsx';
import Footer from './Footer.tsx';

export interface AppLayoutProps {
  brandTitle?: string;
  brandSubtitle?: string;
  navItems?: NavItem[];
  sidebarFooter?: ReactNode;
  footerAuthor?: string;
  footerYear?: number | string | null;
}

function AppLayout({
  brandTitle = 'SGCR',
  brandSubtitle = 'Contas a Receber',
  navItems,
  sidebarFooter = null,
  footerAuthor = 'João Luis',
  footerYear = null,
}: AppLayoutProps) {
  return (
    <div className="app-shell">
      <Navbar
        brandTitle={brandTitle}
        brandSubtitle={brandSubtitle}
        {...(navItems ? { items: navItems } : {})}
        footerSlot={sidebarFooter}
      />
      <div className="app-main">
        <main className="app-content">
          <Outlet />
        </main>
        <Footer author={footerAuthor} year={footerYear} />
      </div>
    </div>
  );
}

export default AppLayout;
