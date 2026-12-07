import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';

const DEFAULT_NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: 'fa-solid fa-house', end: true },
  { to: '/conta', label: 'Minha Conta', icon: 'fa-solid fa-user', end: false },
];

function Navbar({ brandTitle, brandSubtitle, items, footerSlot }) {
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = () => setIsOpen(false);
  const toggleMenu = () => setIsOpen((prev) => !prev);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <>
      <div className="app-topbar">
        <button
          type="button"
          className="app-topbar-toggle"
          onClick={toggleMenu}
          aria-expanded={isOpen}
          aria-controls="sgcr-sidebar"
          aria-label="Abrir menu de navegação"
        >
          <i className="fa-solid fa-bars" aria-hidden="true" />
        </button>
        <span className="app-topbar-brand">{brandTitle}</span>
        <span aria-hidden="true" style={{ width: '40px' }} />
      </div>

      <div
        className={`app-sidebar-overlay${isOpen ? ' app-sidebar-overlay--open' : ''}`}
        onClick={closeMenu}
        aria-hidden="true"
      />

      <aside
        id="sgcr-sidebar"
        className={`app-sidebar${isOpen ? ' app-sidebar--open' : ''}`}
      >
        <div className="app-sidebar-brand">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <div>
              <div className="app-sidebar-brand-title">{brandTitle}</div>
              {brandSubtitle && (
                <div className="app-sidebar-brand-subtitle">{brandSubtitle}</div>
              )}
            </div>
            <button
              type="button"
              className="app-topbar-toggle d-lg-none"
              onClick={closeMenu}
              aria-label="Fechar menu de navegação"
            >
              <i className="fa-solid fa-xmark" aria-hidden="true" />
            </button>
          </div>
        </div>

        <nav aria-label="Menu principal">
          <ul className="app-nav-list">
            {items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={Boolean(item.end)}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    isActive
                      ? 'app-nav-link app-nav-link--active'
                      : 'app-nav-link'
                  }
                >
                  {item.icon && (
                    <i className={item.icon} aria-hidden="true" />
                  )}
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {footerSlot && (
          <div className="app-sidebar-footer">{footerSlot}</div>
        )}
      </aside>
    </>
  );
}

Navbar.propTypes = {
  brandTitle: PropTypes.string,
  brandSubtitle: PropTypes.string,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      to: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      icon: PropTypes.string,
      end: PropTypes.bool,
    })
  ),
  footerSlot: PropTypes.node,
};

Navbar.defaultProps = {
  brandTitle: 'SGCR',
  brandSubtitle: 'Contas a Receber',
  items: DEFAULT_NAV_ITEMS,
  footerSlot: null,
};

export default Navbar;
