import { useId, useMemo } from 'react';
import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import { ESTOQUE_MINIMO_CRITICO } from '../../produto/services/produto-service.ts';
import type { ProdutoResponseDTO } from '../../produto/types/produto-types.ts';
import '../assets/css/venda.css';
import {
  obterQuantidadeNoCarrinho,
  type ItemCarrinhoVenda,
} from '../utils/carrinho-venda.ts';

export interface BuscaProdutosPdvSecaoProps {
  produtos: ProdutoResponseDTO[];
  termoBusca: string;
  produtoSelecionadoId: number | null;
  itensCarrinho: ItemCarrinhoVenda[];
  carregando: boolean;
  desabilitado: boolean;
  aoMudarTermoBusca: (valor: string) => void;
  aoSelecionarProduto: (produto: ProdutoResponseDTO) => void;
  aoAbrirListarTodos: () => void;
  aoAbrirAdicionarSelecionado: () => void;
}

const LIMITE_CARDS_GRADE = 8;

type VarianteEstoquePdv = 'normal' | 'critico' | 'esgotado';

/**
 * Remove acentos e padroniza o termo de busca por nome, categoria ou código.
 */
function normalizarTermoBusca(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Classifica o estoque restante em normal, crítico (<= 5) ou esgotado (0) — DOM-06.
 */
function obterVarianteEstoquePdv(estoqueRestante: number): VarianteEstoquePdv {
  if (estoqueRestante <= 0) {
    return 'esgotado';
  }
  if (estoqueRestante <= ESTOQUE_MINIMO_CRITICO) {
    return 'critico';
  }
  return 'normal';
}

/**
 * Seção de busca instantânea e grade selecionável de produtos do PDV (DOM-06).
 */
export function BuscaProdutosPdvSecao({
  produtos,
  termoBusca,
  produtoSelecionadoId,
  itensCarrinho,
  carregando,
  desabilitado,
  aoMudarTermoBusca,
  aoSelecionarProduto,
  aoAbrirListarTodos,
  aoAbrirAdicionarSelecionado,
}: BuscaProdutosPdvSecaoProps) {
  const idBusca = useId();

  const produtosFiltrados = useMemo(() => {
    const termo = normalizarTermoBusca(termoBusca);
    if (!termo) {
      return produtos;
    }

    const termoSemCardinal = termo.replace('#', '');

    return produtos.filter((produto) => {
      const nome = normalizarTermoBusca(produto.nome);
      const categoria = normalizarTermoBusca(produto.categoriaNome ?? '');
      const codigo = String(produto.id);

      return (
        nome.includes(termo) ||
        categoria.includes(termo) ||
        codigo.includes(termo) ||
        (termoSemCardinal.length > 0 && codigo.includes(termoSemCardinal))
      );
    });
  }, [produtos, termoBusca]);

  const produtosVisiveis = produtosFiltrados.slice(0, LIMITE_CARDS_GRADE);

  const produtoSelecionado =
    produtoSelecionadoId !== null
      ? (produtos.find((produto) => produto.id === produtoSelecionadoId) ??
        null)
      : null;

  const estoqueRestanteSelecionado =
    produtoSelecionado !== null
      ? Math.max(
          produtoSelecionado.quantidadeEstoque -
            obterQuantidadeNoCarrinho(itensCarrinho, produtoSelecionado.id),
          0
        )
      : 0;

  const podeAdicionarSelecionado =
    !desabilitado &&
    produtoSelecionado !== null &&
    estoqueRestanteSelecionado > 0;

  return (
    <section className="sgcr-card pdv-busca-card" aria-label="Busca de produtos">
      <div className="pdv-modal-busca">
        <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
        <input
          id={idBusca}
          type="search"
          className="pdv-modal-busca-input"
          placeholder="Buscar por nome, categoria ou #código"
          aria-label="Buscar produtos"
          value={termoBusca}
          onChange={(evento) => aoMudarTermoBusca(evento.target.value)}
          disabled={desabilitado}
        />
      </div>

      {carregando && (
        <div className="pdv-produtos-carregando" aria-busy="true">
          <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
          <span>Carregando produtos...</span>
        </div>
      )}

      {!carregando && produtosVisiveis.length === 0 && (
        <div className="sgcr-estado-vazio">
          <i className="fa-solid fa-box-open" aria-hidden="true" />
          <p>
            {termoBusca.trim().length > 0
              ? `Nenhum produto encontrado para "${termoBusca.trim()}".`
              : 'Nenhum produto ativo disponível para venda.'}
          </p>
        </div>
      )}

      {!carregando && produtosVisiveis.length > 0 && (
        <>
          <div className="pdv-produtos-grade">
            {produtosVisiveis.map((produto) => {
              const quantidadeNoCarrinho = obterQuantidadeNoCarrinho(
                itensCarrinho,
                produto.id
              );
              const estoqueRestante = Math.max(
                produto.quantidadeEstoque - quantidadeNoCarrinho,
                0
              );
              const semEstoque = produto.quantidadeEstoque <= 0;
              const selecionado = produtoSelecionadoId === produto.id;
              const variante = obterVarianteEstoquePdv(estoqueRestante);
              const selecionavel =
                !desabilitado && !semEstoque && estoqueRestante > 0;

              return (
                <button
                  key={produto.id}
                  type="button"
                  className={`pdv-produto-card${
                    selecionado ? ' pdv-produto-card--selecionado' : ''
                  }${semEstoque ? ' pdv-produto-card--esgotado' : ''}`}
                  aria-pressed={selecionado}
                  disabled={!selecionavel}
                  onClick={() => aoSelecionarProduto(produto)}
                >
                  <span className="pdv-produto-card-topo">
                    <strong className="pdv-produto-card-nome">
                      {produto.nome}
                    </strong>
                    <span
                      className={`pdv-estoque-pill pdv-estoque-pill--${variante}`}
                    >
                      {semEstoque ? 'Sem estoque' : `${estoqueRestante} un.`}
                    </span>
                  </span>

                  {produto.categoriaNome && (
                    <span className="pdv-produto-card-categoria">
                      {produto.categoriaNome}
                    </span>
                  )}

                  <strong className="pdv-produto-card-preco sgcr-texto-tabular">
                    {formatarMoedaBRL(produto.precoUnidade)}
                  </strong>

                  {quantidadeNoCarrinho > 0 && (
                    <span className="pdv-catalogo-carrinho-nota">
                      ({quantidadeNoCarrinho} no carrinho)
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {produtosFiltrados.length > LIMITE_CARDS_GRADE && (
            <p className="pdv-busca-nota">
              Mostrando {produtosVisiveis.length} de {produtosFiltrados.length}{' '}
              produtos — use Listar todos os produtos para ver o catálogo
              completo
            </p>
          )}
        </>
      )}

      <div className="pdv-busca-acoes">
        <button
          type="button"
          className="sgcr-btn-secondary"
          onClick={aoAbrirListarTodos}
          disabled={desabilitado || carregando}
        >
          <i className="fa-solid fa-boxes-stacked" aria-hidden="true" />
          <span>Listar todos os produtos</span>
        </button>

        <button
          type="button"
          className="sgcr-btn-primary"
          onClick={aoAbrirAdicionarSelecionado}
          disabled={!podeAdicionarSelecionado || carregando}
        >
          <i className="fa-solid fa-cart-plus" aria-hidden="true" />
          <span>Adicionar produto selecionado</span>
        </button>
      </div>
    </section>
  );
}
