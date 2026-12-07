import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import Header from '../../infrastructure/components/Header.tsx';
import { AlterarSenhaModal } from '../components/AlterarSenhaModal.tsx';
import type { AuthenticatedLayoutContext } from '../components/AuthenticatedLayout.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { ROTULO_PERFIL } from '../types/auth-types.ts';
import '../assets/css/conta.css';

/**
 * Página Minha Conta (/conta) exibindo os dados públicos da sessão e controles de segurança.
 */
function ContaPage() {
  const { funcionario } = useAuth();
  const { solicitarSaida } = useOutletContext<AuthenticatedLayoutContext>();
  const [modalSenhaAberto, setModalSenhaAberto] = useState(false);

  if (!funcionario) {
    return null;
  }

  const rotuloPerfil = ROTULO_PERFIL[funcionario.perfil];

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
              <div className="sgcr-campo">
                <span className="sgcr-label">Nome completo</span>
                <div className="conta-campo-caixa">{funcionario.nome}</div>
              </div>

              <div className="sgcr-campo">
                <span className="sgcr-label">Usuário de acesso</span>
                <div className="conta-campo-caixa sgcr-mono-sm">
                  {funcionario.username}
                </div>
              </div>

              <div className="sgcr-campo">
                <span className="sgcr-label">Perfil de acesso</span>
                <div className="conta-campo-caixa">
                  {rotuloPerfil} ({funcionario.perfil})
                </div>
              </div>

              <div className="sgcr-campo">
                <span className="sgcr-label">Identificador</span>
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
              onClick={solicitarSaida}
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
    </>
  );
}

export default ContaPage;
