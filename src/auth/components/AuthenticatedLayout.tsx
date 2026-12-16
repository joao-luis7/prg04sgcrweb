import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import AppLayout from '../../infrastructure/components/AppLayout.tsx';
import type { NavItem } from '../../infrastructure/components/Navbar.tsx';
import { ConfirmarSaidaModal } from './ConfirmarSaidaModal.tsx';
import { useAuth } from '../context/AuthContext.tsx';

interface ItemNavegacaoAutenticado extends NavItem {
  somenteAdmin?: boolean;
}

const ITENS_NAVEGACAO: ItemNavegacaoAutenticado[] = [
  {
    to: '/dashboard',
    label: 'Menu principal',
    icon: 'fa-solid fa-house',
    end: true,
  },
  {
    to: '/clientes',
    label: 'Clientes',
    icon: 'fa-solid fa-users',
  },
  {
    to: '/pagamentos',
    label: 'Pagamentos',
    icon: 'fa-solid fa-credit-card',
  },
  {
    to: '/vendas',
    label: 'Vendas',
    icon: 'fa-solid fa-cart-shopping',
  },
  {
    to: '/pdv',
    label: 'PDV',
    icon: 'fa-solid fa-cash-register',
  },
  {
    to: '/produtos',
    label: 'Produtos',
    icon: 'fa-solid fa-boxes-stacked',
  },
  {
    to: '/categorias',
    label: 'Categorias',
    icon: 'fa-solid fa-tags',
  },
  {
    to: '/lembretes',
    label: 'Lembretes',
    icon: 'fa-solid fa-bell',
  },
  {
    to: '/relatorios',
    label: 'Relatórios',
    icon: 'fa-solid fa-chart-column',
    somenteAdmin: true,
  },
  {
    to: '/funcionarios',
    label: 'Funcionários',
    icon: 'fa-solid fa-user-gear',
    somenteAdmin: true,
  },
];

export interface AuthenticatedLayoutContext {
  solicitarSaida: () => void;
}

/**
 * Layout autenticado que compõe o AppLayout com o rodapé de sessão e o modal de saída.
 */
function AuthenticatedLayout() {
  const { funcionario, sair } = useAuth();
  const navegar = useNavigate();
  const [modalSaidaAberto, definirModalSaidaAberto] = useState<boolean>(false);

  function lidarComConfirmacaoSaida(): void {
    definirModalSaidaAberto(false);
    sair();
    navegar('/auth/login', { replace: true });
  }

  const rodapeBarraLateral = (
    <div className="app-sidebar-footer-acoes">
      <NavLink
        to="/conta"
        title="Minha conta"
        className={({ isActive }) =>
          isActive
            ? 'app-nav-link app-nav-link--active'
            : 'app-nav-link'
        }
      >
        <i className="fa-regular fa-circle-user app-nav-icon" aria-hidden="true" />
        <span className="app-nav-label">Minha conta</span>
      </NavLink>

      <button
        type="button"
        className="app-nav-link app-nav-link--sair"
        onClick={() => definirModalSaidaAberto(true)}
        aria-label="Sair da conta"
        title="Sair"
      >
        <i className="fa-solid fa-right-from-bracket app-nav-icon" aria-hidden="true" />
        <span className="app-nav-label">Sair</span>
      </button>
    </div>
  );

  const ehAdmin = funcionario?.perfil === 'ADMIN';
  const itensVisiveis: NavItem[] = ITENS_NAVEGACAO.filter(
    (item) => !item.somenteAdmin || ehAdmin
  ).map(({ somenteAdmin: _somenteAdmin, ...navItem }) => navItem);

  return (
    <>
      <AppLayout
        brandTitle="Prazo Pay"
        brandSubtitle="Contas a Receber"
        navItems={itensVisiveis}
        sidebarFooter={rodapeBarraLateral}
        outletContext={{
          solicitarSaida: () => definirModalSaidaAberto(true),
        } satisfies AuthenticatedLayoutContext}
      />

      <ConfirmarSaidaModal
        aberto={modalSaidaAberto}
        aoFechar={() => definirModalSaidaAberto(false)}
        aoConfirmar={lidarComConfirmacaoSaida}
        funcionario={funcionario}
      />
    </>
  );
}

export default AuthenticatedLayout;
