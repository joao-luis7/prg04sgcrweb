import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../infrastructure/components/Header.tsx';
import { AlterarSenhaModal } from '../components/AlterarSenhaModal.tsx';
import { ConfirmarSaidaModal } from '../components/ConfirmarSaidaModal.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import '../assets/css/conta.css';

/**
 * Página Minha Conta (/conta) exibindo os dados públicos da sessão e controles de segurança.
 */
function ContaPage() {
  const { funcionario, sair } = useAuth();
  const navegar = useNavigate();

  const [modalSenhaAberto, setModalSenhaAberto] = useState(false);
  const [modalSaidaAberto, setModalSaidaAberto] = useState(false);

  if (!funcionario) {
    return null;
  }

  const rotuloPerfil =
    funcionario.perfil === 'ADMIN' ? 'Administrador' : 'Operador de Caixa';

  function lidarComConfirmacaoSaida(): void {
    setModalSaidaAberto(false);
    sair();
    navegar('/auth/login', { replace: true });
  }

  return (
    <>
      <Header
        title="Minha conta"
        subtitle="Gerencie seus dados de acesso e a segurança da sua sessão."
      />

      <div className="conta-grid">
        <div className="conta-coluna-lateral">
          <article className="sgcr-card d-flex flex-column gap-3">
            <div className="conta-perfil-topo">
              <div className="conta-avatar" aria-hidden="true">
                <i className="fa-solid fa-user" />
              </div>
              <div className="conta-perfil-identidade">
                <h2 className="sgcr-headline-md">{funcionario.nome}</h2>
                <p className="sgcr-subtitle">{rotuloPerfil} • Prazo Pay</p>
              </div>
            </div>

            <div className="conta-status-linha">
              <span>Status da conta</span>
              <span
                className={`conta-badge ${
                  funcionario.ativo
                    ? 'conta-badge--ativa'
                    : 'conta-badge--inativa'
                }`}
              >
                {funcionario.ativo ? 'Ativa' : 'Inativa'}
              </span>
            </div>

            <button
              type="button"
              className="sgcr-btn-secondary w-100"
              onClick={() => setModalSenhaAberto(true)}
            >
              <i className="fa-solid fa-lock" aria-hidden="true" />
              <span>Alterar senha</span>
            </button>
          </article>
        </div>

        <div className="conta-coluna-principal">
          <section
            className="sgcr-card d-flex flex-column gap-3"
            aria-label="Dados da conta"
          >
            <h2 className="sgcr-headline-md">Dados da conta</h2>

            <div className="conta-campos-grid">
              <div className="conta-campo">
                <span className="conta-label">Nome completo</span>
                <div className="conta-campo-caixa">{funcionario.nome}</div>
              </div>

              <div className="conta-campo">
                <span className="conta-label">Usuário de acesso</span>
                <div className="conta-campo-caixa sgcr-mono-sm">
                  {funcionario.username}
                </div>
              </div>

              <div className="conta-campo">
                <span className="conta-label">Perfil de acesso</span>
                <div className="conta-campo-caixa">
                  {rotuloPerfil} ({funcionario.perfil})
                </div>
              </div>

              <div className="conta-campo">
                <span className="conta-label">Identificador</span>
                <div className="conta-campo-caixa sgcr-mono-sm">
                  #{funcionario.id}
                </div>
              </div>
            </div>
          </section>

          <section
            className="sgcr-card conta-sessao-card"
            aria-label="Sessão ativa"
          >
            <div className="d-flex flex-column gap-1">
              <h2 className="sgcr-headline-md">Sessão ativa</h2>
              <p className="sgcr-subtitle">
                Encerre sua sessão ao utilizar computadores compartilhados.
              </p>
            </div>

            <button
              type="button"
              className="sgcr-btn-danger-soft"
              onClick={() => setModalSaidaAberto(true)}
            >
              <i className="fa-solid fa-right-from-bracket" aria-hidden="true" />
              <span>Sair da conta</span>
            </button>
          </section>
        </div>
      </div>

      <AlterarSenhaModal
        aberto={modalSenhaAberto}
        aoFechar={() => setModalSenhaAberto(false)}
      />

      <ConfirmarSaidaModal
        aberto={modalSaidaAberto}
        aoFechar={() => setModalSaidaAberto(false)}
        aoConfirmar={lidarComConfirmacaoSaida}
        funcionario={funcionario}
      />
    </>
  );
}

export default ContaPage;
