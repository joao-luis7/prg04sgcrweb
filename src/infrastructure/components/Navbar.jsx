import { useState } from 'react';
import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';

const DEFAULT_NAV_ITEMS = [
  { to: '/', label: 'Página Inicial', isCta: false },
  { to: '/atividade-3', label: 'Atividade 3', isCta: false },
  { to: '/sandbox', label: 'Sandbox', isCta: false },
  { to: '/paleta', label: 'Paleta de Cores', isCta: false },
  { to: '/auth/login', label: 'Login', isCta: true },
];

function Navbar({ items }) {
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = () => setIsOpen(false);

  return (
    <>
      <input
        type="checkbox"
        id="menu-toggle"
        className="menu-toggle-checkbox d-none"
        aria-label="Alternar menu lateral"
        checked={isOpen}
        onChange={(e) => setIsOpen(e.target.checked)}
      />

      <nav className="navbar navbar-expand-lg navbar-light bg-light d-lg-none shadow-sm fixed-top">
        <div className="container-fluid">
          <label
            htmlFor="menu-toggle"
            className="navbar-toggler m-0"
            style={{ cursor: 'pointer' }}
            aria-label="Abrir menu"
          >
            <span className="navbar-toggler-icon" />
          </label>
        </div>
      </nav>

      <label
        htmlFor="menu-toggle"
        className="menu-overlay"
        aria-hidden="true"
      />

      <aside className="layout-lateral">
        <nav id="menu" aria-label="Menu principal">
          <ul>
            {items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  onClick={closeMenu}
                  className={({ isActive }) => {
                    const classes = [];
                    if (item.isCta) classes.push('btn-login');
                    if (isActive) classes.push('ativo');
                    return classes.join(' ');
                  }}
                  style={
                    item.isCta
                      ? { backgroundColor: '#1C7B07', color: 'white' }
                      : undefined
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}

Navbar.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      to: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      isCta: PropTypes.bool,
    })
  ),
};

Navbar.defaultProps = {
  items: DEFAULT_NAV_ITEMS,
};

export default Navbar;
