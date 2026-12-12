import {
  PaginacaoControle,
  type PaginacaoControleProps,
} from '../../infrastructure/components/PaginacaoControle.tsx';
import '../assets/css/categoria.css';
import type { CategoriaResponseDTO } from '../types/categoria-types.ts';

export interface TabelaCategoriasProps {
  categorias: CategoriaResponseDTO[];
  carregando: boolean;
  podeGerenciarCatalogo: boolean;
  aoEditarCategoria: (categoria: CategoriaResponseDTO) => void;
  aoSolicitarExclusao: (categoria: CategoriaResponseDTO) => void;
  paginacao: PaginacaoControleProps;
  possuiFiltroAtivo: boolean;
  totalVisivel: number;
  aoCadastrarNovo: () => void;
}

function formatarContagemCategorias(total: number): string {
  return `${total.toLocaleString('pt-BR')} ${total === 1 ? 'categoria' : 'categorias'}`;
}

/**
 * Listagem responsiva de categorias: cards empilhados no mobile (< 601px)
 * evoluindo para tabela estruturada a partir de 601px.
 */
export function TabelaCategorias({
  categorias,
  carregando,
  podeGerenciarCatalogo,
  aoEditarCategoria,
  aoSolicitarExclusao,
  paginacao,
  possuiFiltroAtivo,
  totalVisivel,
  aoCadastrarNovo,
}: TabelaCategoriasProps) {
  function renderizarConteudo() {
    if (carregando && categorias.length === 0) {
      return (
        <div className="categoria-carregando" role="status">
          <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
          <span>Carregando categorias...</span>
        </div>
      );
    }

    if (categorias.length === 0) {
      return (
        <div className="sgcr-estado-vazio categoria-estado-vazio">
          <i className="fa-solid fa-tags" aria-hidden="true" />
          <p>
            {possuiFiltroAtivo
              ? 'Nenhuma categoria encontrada para o filtro atual.'
              : 'Nenhuma categoria cadastrada até o momento.'}
          </p>
          {!possuiFiltroAtivo && podeGerenciarCatalogo && (
            <button
              type="button"
              className="sgcr-btn-primary"
              onClick={aoCadastrarNovo}
            >
              <i className="fa-solid fa-plus" aria-hidden="true" />
              <span>Cadastrar Nova Categoria</span>
            </button>
          )}
        </div>
      );
    }

    return (
      <>
        {/* Lista em Cards para Mobile (< 601px) */}
        <div className="categoria-lista-mobile">
          {categorias.map((categoria) => {
            const descricaoExibicao =
              categoria.descricao?.trim() || 'Sem descrição cadastrada.';
            return (
              <article
                key={categoria.id}
                className={`categoria-card-mobile${
                  !categoria.ativo ? ' categoria-card-mobile--inativo' : ''
                }`}
              >
                <div className="categoria-card-mobile-topo">
                  <div className="categoria-card-mobile-titulo-grupo">
                    <span className="categoria-card-mobile-nome">
                      {categoria.nome}
                    </span>
                    <span className="categoria-codigo sgcr-texto-tabular">
                      #{categoria.id}
                    </span>
                  </div>
                  <span
                    className={
                      categoria.ativo
                        ? 'categoria-pill-ativo'
                        : 'categoria-pill-inativo'
                    }
                  >
                    {categoria.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                </div>

                <p className="categoria-card-mobile-descricao">
                  {descricaoExibicao}
                </p>

                {podeGerenciarCatalogo && (
                  <div className="categoria-card-mobile-acoes">
                    <button
                      type="button"
                      className="categoria-btn-acao-mobile"
                      onClick={() => aoEditarCategoria(categoria)}
                    >
                      <i className="fa-solid fa-pen" aria-hidden="true" />
                      <span>Editar</span>
                    </button>
                    <button
                      type="button"
                      className="categoria-btn-acao-mobile categoria-btn-acao-mobile--excluir"
                      onClick={() => aoSolicitarExclusao(categoria)}
                      disabled={!categoria.ativo}
                      title={
                        categoria.ativo
                          ? `Excluir categoria ${categoria.nome}`
                          : 'Categoria já inativada'
                      }
                    >
                      <i className="fa-solid fa-trash" aria-hidden="true" />
                      <span>Excluir</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* Tabela Estruturada para Tablet e Desktop (>= 601px) */}
        <div className="categoria-tabela-desktop">
          <div className="categoria-tabela-scroll">
            <table className="categoria-tabela">
              <thead>
                <tr>
                  <th scope="col">Nome da Categoria</th>
                  <th scope="col">Descrição</th>
                  <th scope="col">Disponibilidade</th>
                  {podeGerenciarCatalogo && (
                    <th scope="col" className="categoria-celula-acoes-col">
                      Ações
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {categorias.map((categoria) => (
                  <tr key={categoria.id}>
                    <td>
                      <div className="categoria-celula-nome">
                        <span className="categoria-nome-texto">
                          {categoria.nome}
                        </span>
                        <span className="categoria-codigo sgcr-texto-tabular">
                          #{categoria.id}
                        </span>
                      </div>
                    </td>
                    <td className="categoria-celula-descricao">
                      {categoria.descricao?.trim() || 'Sem descrição'}
                    </td>
                    <td>
                      <span
                        className={
                          categoria.ativo
                            ? 'categoria-pill-ativo'
                            : 'categoria-pill-inativo'
                        }
                      >
                        {categoria.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    {podeGerenciarCatalogo && (
                      <td className="categoria-celula-acoes-col">
                        <div className="categoria-acoes-linha">
                          <button
                            type="button"
                            className="categoria-btn-icone"
                            onClick={() => aoEditarCategoria(categoria)}
                            aria-label={`Editar categoria ${categoria.nome}`}
                            title="Editar categoria"
                          >
                            <i className="fa-solid fa-pen" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="categoria-btn-icone categoria-btn-icone--excluir"
                            onClick={() => aoSolicitarExclusao(categoria)}
                            disabled={!categoria.ativo}
                            aria-label={`Excluir categoria ${categoria.nome}`}
                            title={
                              categoria.ativo
                                ? 'Excluir (inativar) categoria'
                                : 'Categoria já inativada'
                            }
                          >
                            <i className="fa-solid fa-trash" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="categoria-paginacao-wrapper">
          <PaginacaoControle {...paginacao} />
        </div>
      </>
    );
  }

  return (
    <section aria-label="Lista de categorias" className="categoria-lista-card">
      <div className="categoria-lista-topo">
        <h2 className="sgcr-headline-md">Categorias cadastradas</h2>
        <span className="categoria-lista-contador sgcr-texto-tabular">
          {formatarContagemCategorias(totalVisivel)}
        </span>
      </div>

      {renderizarConteudo()}
    </section>
  );
}
