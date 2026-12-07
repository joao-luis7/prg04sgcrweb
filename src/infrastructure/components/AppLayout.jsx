import PropTypes from 'prop-types';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

function AppLayout({
  brandTitle,
  brandSubtitle,
  navItems,
  sidebarFooter,
  footerAuthor,
  footerYear,
}) {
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

AppLayout.propTypes = {
  brandTitle: PropTypes.string,
  brandSubtitle: PropTypes.string,
  navItems: Navbar.propTypes.items,
  sidebarFooter: PropTypes.node,
  footerAuthor: PropTypes.string,
  footerYear: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

AppLayout.defaultProps = {
  brandTitle: 'SGCR',
  brandSubtitle: 'Contas a Receber',
  navItems: undefined,
  sidebarFooter: null,
  footerAuthor: 'João Luis',
  footerYear: null,
};

export default AppLayout;
