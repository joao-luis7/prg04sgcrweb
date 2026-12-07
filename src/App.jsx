import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './auth/pages/LoginPage.jsx';
import DashboardPage from './admin/pages/DashboardPage.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/admin/dashboard" element={<DashboardPage />} />

        {/* Redirecionamentos de compatibilidade */}
        <Route path="/login" element={<Navigate to="/auth/login" replace />} />
        <Route path="/dashboard" element={<Navigate to="/admin/dashboard" replace />} />

        {/* Rota inicial e curinga temporárias até a Task 05 */}
        <Route path="/" element={<Navigate to="/auth/login" replace />} />
        <Route path="*" element={<Navigate to="/auth/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
