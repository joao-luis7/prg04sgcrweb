import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/context/AuthContext.tsx';
import PrivateRoute from './auth/components/PrivateRoute.tsx';
import AuthenticatedLayout from './auth/components/AuthenticatedLayout.tsx';
import LoginPage from './auth/pages/LoginPage.tsx';
import ContaPage from './auth/pages/ContaPage.tsx';
import DashboardPage from './dashboard/pages/DashboardPage.tsx';
import ClientesPage from './cliente/pages/ClientesPage.tsx';
import PagamentosPage from './pagamento/pages/PagamentosPage.tsx';
import VendasPage from './venda/pages/VendasPage.tsx';
import PdvPage from './venda/pages/PdvPage.tsx';
import ProdutosPage from './produto/pages/ProdutosPage.tsx';
import CategoriasPage from './categoria/pages/CategoriasPage.tsx';
import LembretesPage from './lembrete/pages/LembretesPage.tsx';
import RelatoriosPage from './relatorio/pages/RelatoriosPage.tsx';
import FuncionariosPage from './funcionario/pages/FuncionariosPage.tsx';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Rotas públicas */}
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/login" element={<Navigate to="/auth/login" replace />} />

          {/* Rotas privadas protegidas por sessão local */}
          <Route element={<PrivateRoute />}>
            <Route element={<AuthenticatedLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/clientes" element={<ClientesPage />} />
              <Route path="/pagamentos" element={<PagamentosPage />} />
              <Route path="/vendas" element={<VendasPage />} />
              <Route path="/pdv" element={<PdvPage />} />
              <Route path="/produtos" element={<ProdutosPage />} />
              <Route path="/categorias" element={<CategoriasPage />} />
              <Route path="/lembretes" element={<LembretesPage />} />
              <Route path="/conta" element={<ContaPage />} />
              <Route element={<PrivateRoute perfisPermitidos={['ADMIN']} />}>
                <Route path="/relatorios" element={<RelatoriosPage />} />
                <Route path="/funcionarios" element={<FuncionariosPage />} />
              </Route>
            </Route>
          </Route>

          {/* Compatibilidade e fallback */}
          <Route path="/admin/dashboard" element={<Navigate to="/dashboard" replace />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
