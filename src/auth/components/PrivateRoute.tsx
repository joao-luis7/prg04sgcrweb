import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import type { PerfilAcesso } from '../types/auth-types.ts';

export interface PrivateRouteProps {
  perfisPermitidos?: PerfilAcesso[];
}

/**
 * Guarda de rotas privadas que redireciona usuários não autenticados para /auth/login
 * e redireciona perfis sem permissão para /dashboard.
 */
function PrivateRoute({ perfisPermitidos }: PrivateRouteProps = {}) {
  const { autenticado, funcionario } = useAuth();
  const localizacaoAtual = useLocation();

  if (!autenticado) {
    return (
      <Navigate
        to="/auth/login"
        replace
        state={{ origem: localizacaoAtual }}
      />
    );
  }

  if (
    perfisPermitidos &&
    perfisPermitidos.length > 0 &&
    (!funcionario || !perfisPermitidos.includes(funcionario.perfil))
  ) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default PrivateRoute;
