import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './infrastructure/components/AppLayout.tsx';
import PlaceholderPage from './infrastructure/pages/PlaceholderPage.tsx';
import { AuthProvider } from './auth/context/AuthContext.tsx';
import LoginPage from './auth/pages/LoginPage.jsx';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Rotas públicas */}
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/login" element={<Navigate to="/auth/login" replace />} />

          {/* Rotas internas com Layout Shell (serão protegidas por PrivateRoute no Ponto 2) */}
          <Route element={<AppLayout />}>
            <Route
              path="/dashboard"
              element={
                <PlaceholderPage
                  title="Dashboard"
                  description="Visão geral financeira, estoque crítico e ações rápidas do caixa."
                  stageLabel="Ponto 3 — Módulo Dashboard"
                />
              }
            />
            <Route
              path="/conta"
              element={
                <PlaceholderPage
                  title="Minha Conta"
                  description="Dados do funcionário autenticado e gerenciamento de senha."
                  stageLabel="Ponto 2 — Módulo Autenticação e Conta"
                />
              }
            />
          </Route>

          {/* Compatibilidade temporária enquanto LoginPage navega para /admin/dashboard (Ponto 2) */}
          <Route path="/admin/dashboard" element={<Navigate to="/dashboard" replace />} />

          {/* Rota raiz e fallback curinga */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
