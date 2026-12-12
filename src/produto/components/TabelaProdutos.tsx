import {
  PaginacaoControle,
  type PaginacaoControleProps,
} from '../../infrastructure/components/PaginacaoControle.tsx';
import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/produto.css';
import { ESTOQUE_MINIMO_CRITICO } from '../services/produto-service.ts';
import type { ProdutoResponseDTO } from '../types/produto-types.ts';

export interface TabelaProdutosProps {
  produtos: ProdutoResponseDTO[];
  carregando: boolean;
  podeGerenciarCatalogo: boolean;
  aoEditarProduto: (produto: ProdutoResponseDTO) => void;
  aoSolicitarExclusao: (produto: ProdutoResponseDTO) => void;
  paginacao: PaginacaoControleProps;
  possuiFiltroAtivo: boolean;
  totalVisivel: number;
  aoCadastrarNovo: () => void;
}

function formatarContagemProdutos(total: number): string {
  return `${total.toLocaleString('pt-BR')} ${total === 1 ? 'produto' : 'produtos'}`;
}

function renderizarBadgeEstoque(quantidadeEstoque: number) {
  const estoqueCritico = quantidadeEstoque <= ESTOQUE_MINIMO_CRITICO;
  const textoEstoque =
    quantidadeEstoque === 0 ? '0 un. • Esgotado' : `${quantidadeEstoque} un.`;

  return (
    <span
      className={`sgcr-texto-tabular ${
        estoqueCritico
          ? 'produto-pill-estoque-critico'
          : 'produto-pill-estoque-ok'
      }`}
      title={
        estoqueCritico
          ? `Estoque crítico (<= ${ESTOQUE_MINIMO_CRITICO} unidades)`
          : 'Estoque normal'
      }
    >
      {textoEstoque}
    </span>
  );
}

/**
 * Listagem responsiva de produtos: cards empilhados no mobile (< 601px)
 * evoluindo para tabela estruturada a partir de 601px.
 */
export function TabelaProdutos({
  produtos,
  carregando,
  podeGerenciarCatalogo,
  aoEditarProduto,
  aoSolicitarExclusao,
  paginacao,
  possuiFiltroAtivo,
  totalVisivel,
  aoCadastrarNovo,
}: TabelaProdutosProps) {
  function renderizarConteudo() {
    if (carregando && produtos.length === 0) {
      return (
        <div className="produto-carregando" role="status">
          <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
          <span>Carregando produtos...</span>
        </div>
      );
    }

    if (produtos.length === 0) {
      return (
        <div className="sgcr-estado-vazio produto-estado-vazio">
          <i className="fa-solid fa-box-open" aria-hidden="true" />
          <p>
            {possuiFiltroAtivo
              ? 'Nenhum produto encontrado para o filtro atual.'
              : 'Nenhum produto cadastrado até o momento.'}
          </p>
          {!possuiFiltroAtivo && podeGerenciarCatalogo && (
            <button
              type="button"
              className="sgcr-btn-primary"
              onClick={aoCadastrarNovo}
            >
              <i className="fa-solid fa-plus" aria-hidden="true" />
              <span>Cadastrar Novo Produto</span>
            </button>
          )}
        </div>
      );
    }

    return (
      <>
        {/* Lista em Cards para Mobile (< 601px) */}
        <div className="produto-lista-mobile">
          {produtos.map((produto) => (
            <article
              key={produto.id}
              className={`produto-card-mobile${
                !produto.ativo ? ' produto-card-mobile--inativo' : ''
              }`}
            >
              <div className="produto-card-mobile-topo">
                <div className="produto-card-mobile-titulo-grupo">
                  <div className="produto-card-mobile-nome-linha">
                    <span className="produto-card-mobile-nome">
                      {produto.nome}
                    </span>
                    {!produto.ativo && (
                      <span className="produto-pill-inativo">Inativo</span>
                    )}
                  </div>
                  <span className="produto-codigo sgcr-texto-tabular">
                    #{produto.id}
                  </span>
                </div>
                <span className="produto-card-mobile-preco sgcr-texto-tabular">
                  {formatarMoedaBRL(produto.precoUnidade)}
                </span>
              </div>

              <div className="produto-card-mobile-meta">
                {renderizarBadgeEstoque(produto.quantidadeEstoque)}
                <span className="produto-pill-categoria">
                  {produto.categoriaNome ?? 'Sem categoria'}
                </span>
              </div>

              {podeGerenciarCatalogo && (
                <div className="produto-card-mobile-acoes">
                  <button
                    type="button"
                    className="produto-btn-acao-mobile"
                    onClick={() => aoEditarProduto(produto)}
                  >
                    <i className="fa-solid fa-pen" aria-hidden="true" />
                    <span>Editar</span>
                  </button>
                  <button
                    type="button"
                    className="produto-btn-acao-mobile produto-btn-acao-mobile--excluir"
                    onClick={() => aoSolicitarExclusao(produto)}
                    disabled={!produto.ativo}
                    title={
                      produto.ativo
                        ? `Excluir produto ${produto.nome}`
                        : 'Produto já inativado'
                    }
                  >
                    <i className="fa-solid fa-trash" aria-hidden="true" />
                    <span>Excluir</span>
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>

        {/* Tabela Estruturada para Tablet e Desktop (>= 601px) */}
        <div className="produto-tabela-desktop">
          <div className="produto-tabela-scroll">
            <table className="produto-tabela">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Produto</th>
                  <th scope="col">Preço</th>
                  <th scope="col">Estoque</th>
                  <th scope="col">Categoria</th>
                  {podeGerenciarCatalogo && (
                    <th scope="col" className="produto-celula-acoes-col">
                      Ações
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {produtos.map((produto) => (
                  <tr
                    key={produto.id}
                    className={!produto.ativo ? 'produto-linha-inativa' : undefined}
                  >
                    <td>
                      <span className="produto-codigo sgcr-texto-tabular">
                        #{produto.id}
                      </span>
                    </td>
                    <td>
                      <div className="produto-celula-nome">
                        <span>{produto.nome}</span>
                        {!produto.ativo && (
                          <span className="produto-pill-inativo">Inativo</span>
                        )}
                      </div>
                    </td>
                    <td className="produto-celula-preco sgcr-texto-tabular">
                      {formatarMoedaBRL(produto.precoUnidade)}
                    </td>
                    <td>{renderizarBadgeEstoque(produto.quantidadeEstoque)}</td>
                    <td>
                      <span className="produto-pill-categoria">
                        {produto.categoriaNome ?? 'Sem categoria'}
                      </span>
                    </td>
                    {podeGerenciarCatalogo && (
                      <td className="produto-celula-acoes-col">
                        <div className="produto-acoes-linha">
                          <button
                            type="button"
                            className="produto-btn-icone"
                            onClick={() => aoEditarProduto(produto)}
                            aria-label={`Editar ${produto.nome}`}
                            title="Editar produto"
                          >
                            <i className="fa-solid fa-pen" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="produto-btn-icone produto-btn-icone--excluir"
                            onClick={() => aoSolicitarExclusao(produto)}
                            disabled={!produto.ativo}
                            aria-label={`Excluir ${produto.nome}`}
                            title={
                              produto.ativo
                                ? 'Excluir (inativar) produto'
                                : 'Produto já inativado'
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

        <div className="produto-paginacao-wrapper">
          <PaginacaoControle {...paginacao} />
        </div>
      </>
    );
  }

  return (
    <section aria-label="Catálogo de produtos" className="produto-lista-card">
      <div className="produto-lista-topo">
        <h2 className="sgcr-headline-md">Produtos cadastrados</h2>
        <span className="produto-lista-contador sgcr-texto-tabular">
          {formatarContagemProdutos(totalVisivel)}
        </span>
      </div>

      {renderizarConteudo()}
    </section>
  );
}
