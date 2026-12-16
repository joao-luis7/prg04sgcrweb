import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import kredHorizontalLogo from '../../assets/brand/kred-horizontal.svg';

export interface NavItem {
  to: string;
  label: string;
  icon?: string;
  end?: boolean;
}

export interface NavbarProps {
  brandTitle?: string;
  brandSubtitle?: string;
  items?: NavItem[];
  footerSlot?: ReactNode;
}

const DEFAULT_NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: 'fa-solid fa-house', end: true },
  { to: '/conta', label: 'Minha Conta', icon: 'fa-solid fa-user', end: false },
];

function Navbar({
  brandTitle = 'Kred',
  brandSubtitle = 'Contas a Receber',
  items = DEFAULT_NAV_ITEMS,
  footerSlot = null,
}: NavbarProps) {
  const [menuMobileAberto, definirMenuMobileAberto] = useState<boolean>(false);
  const [barraFixada, definirBarraFixada] = useState<boolean>(false);
  const [mouseSobreBarra, definirMouseSobreBarra] = useState<boolean>(false);
  const { pathname } = useLocation();

  const barraExpandida = barraFixada || mouseSobreBarra;

  const fecharMenuMobile = () => definirMenuMobileAberto(false);
  const alternarMenuMobile = () => definirMenuMobileAberto((aberto) => !aberto);

  function alternarFixacaoBarra(): void {
    definirBarraFixada((fixadaAtual) => {
      const proximoEstado = !fixadaAtual;
      if (!proximoEstado) {
        definirMouseSobreBarra(false);
      }
      return proximoEstado;
    });
  }

  useEffect(() => {
    definirMenuMobileAberto(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuMobileAberto) return undefined;

    const lidarComTecla = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        definirMenuMobileAberto(false);
      }
    };

    window.addEventListener('keydown', lidarComTecla);
    return () => window.removeEventListener('keydown', lidarComTecla);
  }, [menuMobileAberto]);

  return (
    <>
      <div className="app-topbar">
        <button
          type="button"
          className="app-topbar-toggle"
          onClick={alternarMenuMobile}
          aria-expanded={menuMobileAberto}
          aria-controls="sgcr-sidebar"
          aria-label="Abrir menu de navegação"
        >
          <i className="fa-solid fa-bars" aria-hidden="true" />
        </button>
        <span className="app-topbar-brand" aria-label={brandTitle}>
          <img
            src={kredHorizontalLogo}
            alt="Kred"
            className="app-topbar-logo"
            style={{ height: '26px', width: 'auto', objectFit: 'contain', display: 'block' }}
          />
        </span>
        <span aria-hidden="true" style={{ width: '40px' }} />
      </div>

      <div
        className={`app-sidebar-overlay${menuMobileAberto ? ' app-sidebar-overlay--open' : ''}`}
        onClick={fecharMenuMobile}
        aria-hidden="true"
      />

      <div
        className={`app-sidebar-slot${barraFixada ? ' app-sidebar-slot--fixada' : ''}`}
      >
        <aside
          id="sgcr-sidebar"
          data-expanded={barraExpandida ? 'true' : 'false'}
          className={`app-sidebar${menuMobileAberto ? ' app-sidebar--open' : ''}${barraExpandida ? ' app-sidebar--expandida' : ''}${barraFixada ? ' app-sidebar--fixada' : ''}`}
          onMouseEnter={() => definirMouseSobreBarra(true)}
          onMouseLeave={() => definirMouseSobreBarra(false)}
          aria-label="Menu lateral de navegação"
        >
          <div className="app-sidebar-header">
            <div className="app-sidebar-brand-info">
              <img
                src={kredHorizontalLogo}
                alt="Kred"
                className="app-sidebar-logo"
                style={{ height: '28px', width: 'auto', objectFit: 'contain', display: 'block' }}
              />
              {brandSubtitle && (
                <div className="app-sidebar-brand-subtitle">{brandSubtitle}</div>
              )}
            </div>

            <button
              type="button"
              className="app-sidebar-toggle-desktop"
              onClick={alternarFixacaoBarra}
              aria-expanded={barraFixada}
              aria-label={barraFixada ? 'Recolher menu lateral' : 'Expandir menu lateral'}
              title={barraFixada ? 'Recolher menu' : 'Fixar menu aberto'}
            >
              <i
                className={barraExpandida ? 'fa-solid fa-bars-staggered' : 'fa-solid fa-bars'}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              className="app-topbar-toggle app-sidebar-fechar-mobile"
              onClick={fecharMenuMobile}
              aria-label="Fechar menu de navegação"
            >
              <i className="fa-solid fa-xmark" aria-hidden="true" />
            </button>
          </div>

          <nav className="app-sidebar-nav" aria-label="Menu principal">
            <ul className="app-nav-list">
              {items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={Boolean(item.end)}
                    onClick={fecharMenuMobile}
                    title={item.label}
                    className={({ isActive }) =>
                      isActive
                        ? 'app-nav-link app-nav-link--active'
                        : 'app-nav-link'
                    }
                  >
                    {item.icon && (
                      <i className={`${item.icon} app-nav-icon`} aria-hidden="true" />
                    )}
                    <span className="app-nav-label">{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {footerSlot && (
            <div className="app-sidebar-footer">{footerSlot}</div>
          )}
        </aside>
      </div>
    </>
  );
}

export default Navbar;
