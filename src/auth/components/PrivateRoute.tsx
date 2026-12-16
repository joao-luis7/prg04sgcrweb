import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';

/**
 * Guarda de rotas privadas que redireciona usuários não autenticados para /auth/login.
 */
function PrivateRoute() {
  const { autenticado } = useAuth();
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

  return <Outlet />;
}

export default PrivateRoute;
