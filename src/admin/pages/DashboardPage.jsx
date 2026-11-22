import { useState } from 'react';
import Header from '../../infrastructure/components/Header.jsx';
import Footer from '../../infrastructure/components/Footer.jsx';
import UserTable from '../components/UserTable.jsx';
import '../assets/css/dashboard.css';

const INITIAL_USERS = [
  { id: 1, nome: 'Ana Silva', email: 'ana.silva@exemplo.com', status: 'Ativo' },
  { id: 2, nome: 'Carlos Oliveira', email: 'carlos.oliveira@exemplo.com', status: 'Ativo' },
  { id: 3, nome: 'Mariana Costa', email: 'mariana.costa@exemplo.com', status: 'Pendente' },
  { id: 4, nome: 'João Pereira', email: 'joao.pereira@exemplo.com', status: 'Inativo' },
  { id: 5, nome: 'Beatriz Santos', email: 'beatriz.santos@exemplo.com', status: 'Ativo' },
];

const NEXT_STATUS = {
  Ativo: 'Pendente',
  Pendente: 'Inativo',
  Inativo: 'Ativo',
};

function DashboardPage() {
  const [users, setUsers] = useState(INITIAL_USERS);

  const handleEdit = (targetUser) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === targetUser.id
          ? { ...user, status: NEXT_STATUS[user.status] || 'Ativo' }
          : user
      )
    );
  };

  const handleDelete = (id) => {
    setUsers((prev) => prev.filter((user) => user.id !== id));
  };

  return (
    <div className="dashboard-page-wrapper">
      <main className="page-wrapper flex-grow-1 d-flex flex-column justify-content-between">
        <div>
          <Header
            title="Painel Administrativo"
            subtitle="Gerenciamento de Usuários do Sistema"
            backTo="/"
            backLabel="Voltar para a Página Inicial"
            className="page-header"
          />

          <section className="section mb-4">
            <UserTable
              users={users}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </section>
        </div>

        <Footer />
      </main>
    </div>
  );
}

export default DashboardPage;
