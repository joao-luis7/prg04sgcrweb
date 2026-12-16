import {
  PaginacaoControle,
  type PaginacaoControleProps,
} from '../../infrastructure/components/PaginacaoControle.tsx';
import '../assets/css/funcionarios.css';
import {
  ROTULO_PERFIL,
  type FuncionarioResponseDTO,
} from '../types/funcionario-types.ts';

export interface TabelaFuncionariosProps {
  funcionarios: FuncionarioResponseDTO[];
  usuarioLogadoId: number | null;
  carregando: boolean;
  possuiFiltroAtivo: boolean;
  totalVisivel: number;
  paginacao: PaginacaoControleProps;
  aoEditar: (funcionario: FuncionarioResponseDTO) => void;
  aoSolicitarInativacao: (funcionario: FuncionarioResponseDTO) => void;
  aoCadastrarNovo: () => void;
}

function formatarContagemFuncionarios(total: number): string {
  return `${total.toLocaleString('pt-BR')} ${
    total === 1 ? 'funcionário' : 'funcionários'
  }`;
}

/**
 * Listagem responsiva de funcionários: cards empilhados no mobile (< 601px)
 * evoluindo para tabela estruturada a partir de 601px.
 */
export function TabelaFuncionarios({
  funcionarios,
  usuarioLogadoId,
  carregando,
  possuiFiltroAtivo,
  totalVisivel,
  paginacao,
  aoEditar,
  aoSolicitarInativacao,
  aoCadastrarNovo,
}: TabelaFuncionariosProps) {
  function renderizarConteudo() {
    if (carregando && funcionarios.length === 0) {
      return (
        <div className="funcionario-carregando" role="status">
          <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
          <span>Carregando funcionários...</span>
        </div>
      );
    }

    if (funcionarios.length === 0) {
      return (
        <div className="sgcr-estado-vazio funcionario-estado-vazio">
          <i className="fa-solid fa-users-slash" aria-hidden="true" />
          <p>
            {possuiFiltroAtivo
              ? 'Nenhum funcionário encontrado para o filtro atual.'
              : 'Nenhum funcionário cadastrado até o momento.'}
          </p>
          {!possuiFiltroAtivo && (
            <button
              type="button"
              className="sgcr-btn-primary"
              onClick={aoCadastrarNovo}
            >
              <i className="fa-solid fa-user-plus" aria-hidden="true" />
              <span>Cadastrar Funcionário</span>
            </button>
          )}
        </div>
      );
    }

    return (
      <>
        {/* Lista em Cards para Mobile (< 601px) */}
        <div className="funcionario-lista-mobile">
          {funcionarios.map((item) => {
            const ehProprio = usuarioLogadoId === item.id;
            const inativacaoDesabilitada = ehProprio || !item.ativo;
            const tituloInativar = ehProprio
              ? 'Não é permitido inativar o próprio usuário autenticado'
              : !item.ativo
                ? 'Funcionário já inativo'
                : 'Inativar funcionário';

            return (
              <article
                key={item.id}
                className={`funcionario-card-mobile${
                  !item.ativo ? ' funcionario-card-mobile--inativo' : ''
                }`}
              >
                <div className="funcionario-card-mobile-topo">
                  <div className="funcionario-card-mobile-titulo-grupo">
                    <div className="funcionario-nome-grupo">
                      <span className="funcionario-card-mobile-nome">
                        {item.nome}
                      </span>
                      {ehProprio && (
                        <span className="funcionario-pill-voce">Você</span>
                      )}
                    </div>
                    <span className="funcionario-codigo sgcr-texto-tabular">
                      #{item.id} &bull; @{item.username}
                    </span>
                  </div>
                  <span
                    className={
                      item.ativo
                        ? 'funcionario-pill-ativo'
                        : 'funcionario-pill-inativo'
                    }
                  >
                    {item.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                </div>

                <div className="funcionario-card-mobile-meta">
                  <span
                    className={
                      item.perfil === 'ADMIN'
                        ? 'funcionario-pill-admin'
                        : 'funcionario-pill-caixa'
                    }
                  >
                    {ROTULO_PERFIL[item.perfil]}
                  </span>
                </div>

                <div className="funcionario-card-mobile-acoes">
                  <button
                    type="button"
                    className="sgcr-btn-neutral funcionario-btn-acao"
                    onClick={() => aoEditar(item)}
                  >
                    <i className="fa-solid fa-pen" aria-hidden="true" />
                    <span>Editar</span>
                  </button>
                  <button
                    type="button"
                    className="sgcr-btn-danger funcionario-btn-acao"
                    onClick={() => aoSolicitarInativacao(item)}
                    disabled={inativacaoDesabilitada}
                    title={tituloInativar}
                  >
                    <i className="fa-solid fa-user-slash" aria-hidden="true" />
                    <span>Inativar</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Tabela Estruturada para Tablet/Desktop (>= 601px) */}
        <div className="funcionario-tabela-wrapper">
          <table className="funcionario-tabela">
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Funcionário</th>
                <th scope="col">Usuário</th>
                <th scope="col">Perfil</th>
                <th scope="col">Status</th>
                <th scope="col" className="funcionario-col-acoes">Ações</th>
              </tr>
            </thead>
            <tbody>
              {funcionarios.map((item) => {
                const ehProprio = usuarioLogadoId === item.id;
                const inativacaoDesabilitada = ehProprio || !item.ativo;
                const tituloInativar = ehProprio
                  ? 'Não é permitido inativar o próprio usuário autenticado'
                  : !item.ativo
                    ? 'Funcionário já inativo'
                    : 'Inativar funcionário';

                return (
                  <tr
                    key={item.id}
                    className={!item.ativo ? 'funcionario-linha--inativa' : undefined}
                  >
                    <td className="sgcr-texto-tabular funcionario-codigo">
                      #{item.id}
                    </td>
                    <td>
                      <div className="funcionario-nome-grupo">
                        <span className="sgcr-linha-titulo">{item.nome}</span>
                        {ehProprio && (
                          <span className="funcionario-pill-voce">Você</span>
                        )}
                      </div>
                    </td>
                    <td className="funcionario-username">@{item.username}</td>
                    <td>
                      <span
                        className={
                          item.perfil === 'ADMIN'
                            ? 'funcionario-pill-admin'
                            : 'funcionario-pill-caixa'
                        }
                      >
                        {ROTULO_PERFIL[item.perfil]}
                      </span>
                    </td>
                    <td>
                      <span
                        className={
                          item.ativo
                            ? 'funcionario-pill-ativo'
                            : 'funcionario-pill-inativo'
                        }
                      >
                        {item.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="funcionario-col-acoes">
                      <div className="funcionario-acoes-grupo">
                        <button
                          type="button"
                          className="sgcr-btn-neutral funcionario-btn-acao"
                          onClick={() => aoEditar(item)}
                        >
                          <i className="fa-solid fa-pen" aria-hidden="true" />
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          className="sgcr-btn-danger funcionario-btn-acao"
                          onClick={() => aoSolicitarInativacao(item)}
                          disabled={inativacaoDesabilitada}
                          title={tituloInativar}
                        >
                          <i className="fa-solid fa-user-slash" aria-hidden="true" />
                          <span>Inativar</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </>
    );
  }

  return (
    <section className="funcionario-painel" aria-label="Lista de funcionários">
      <div className="funcionario-painel-topo">
        <span className="funcionario-contagem sgcr-texto-tabular">
          {formatarContagemFuncionarios(totalVisivel)}
        </span>
      </div>

      {renderizarConteudo()}

      {paginacao.totalPaginas > 1 && <PaginacaoControle {...paginacao} />}
    </section>
  );
}
