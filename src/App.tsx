import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/context/AuthContext.tsx';
import PrivateRoute from './auth/components/PrivateRoute.tsx';
import AuthenticatedLayout from './auth/components/AuthenticatedLayout.tsx';
import LoginPage from './auth/pages/LoginPage.tsx';
import ContaPage from './auth/pages/ContaPage.tsx';
import PlaceholderPage from './infrastructure/pages/PlaceholderPage.tsx';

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
              <Route path="/conta" element={<ContaPage />} />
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
