import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './infrastructure/pages/HomePage.jsx';
import AtividadeTresPage from './infrastructure/pages/AtividadeTresPage.jsx';
import SandboxPage from './infrastructure/pages/SandboxPage.jsx';
import PaletaPage from './infrastructure/pages/PaletaPage.jsx';
import LoginPage from './auth/pages/LoginPage.jsx';
import DashboardPage from './admin/pages/DashboardPage.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/atividade-3" element={<AtividadeTresPage />} />
        <Route path="/sandbox" element={<SandboxPage />} />
        <Route path="/paleta" element={<PaletaPage />} />
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/admin/dashboard" element={<DashboardPage />} />

        {/* Redirecionamentos de compatibilidade */}
        <Route path="/login" element={<Navigate to="/auth/login" replace />} />
        <Route path="/dashboard" element={<Navigate to="/admin/dashboard" replace />} />

        {/* Rota curinga */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
