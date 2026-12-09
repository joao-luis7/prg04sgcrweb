import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import type { ProdutoResponseDTO } from '../../produto/types/produto-types.ts';
import type { ItemCarrinhoVenda } from '../utils/carrinho-venda.ts';

export interface CarrinhoVendaSecaoProps {
  idCampoProduto: string;
  produtos: ProdutoResponseDTO[];
  produtoSelecionadoId: string;
  quantidadeSelecionada: string;
  itensCarrinho: ItemCarrinhoVenda[];
  erroProduto?: string;
  desabilitado: boolean;
  carregandoProdutos: boolean;
  aoMudarProduto: (produtoId: string) => void;
  aoMudarQuantidade: (quantidade: string) => void;
  aoAdicionarItem: () => void;
  aoAlterarQuantidadeItem: (produtoId: number, delta: number) => void;
  aoRemoverItem: (produtoId: number) => void;
}

/**
 * Seção de seleção de produtos e gerenciamento do carrinho de venda.
 */
export function CarrinhoVendaSecao({
  idCampoProduto,
  produtos,
  produtoSelecionadoId,
  quantidadeSelecionada,
  itensCarrinho,
  erroProduto,
  desabilitado,
  carregandoProdutos,
  aoMudarProduto,
  aoMudarQuantidade,
  aoAdicionarItem,
  aoAlterarQuantidadeItem,
  aoRemoverItem,
}: CarrinhoVendaSecaoProps) {
  return (
    <div className="sgcr-campo">
      <label htmlFor={idCampoProduto} className="sgcr-label">
        Produto(s)
      </label>

      <div className="venda-adicionar-produto-row">
        <select
          id={idCampoProduto}
          className={`sgcr-input sgcr-input-pill sgcr-flex-min0${
            erroProduto ? ' sgcr-input--invalido' : ''
          }`}
          value={produtoSelecionadoId}
          onChange={(e) => aoMudarProduto(e.target.value)}
          disabled={carregandoProdutos || desabilitado}
        >
          <option value="">
            {carregandoProdutos ? 'Carregando produtos...' : 'Selecione um produto...'}
          </option>
          {produtos.map((produto) => {
            const semEstoque = produto.quantidadeEstoque <= 0;
            return (
              <option
                key={produto.id}
                value={String(produto.id)}
                disabled={semEstoque}
              >
                {produto.nome} — {formatarMoedaBRL(produto.precoUnidade)} (
                {semEstoque ? 'Sem estoque' : `Estoque: ${produto.quantidadeEstoque}`})
              </option>
            );
          })}
        </select>

        <input
          type="number"
          aria-label="Quantidade do produto"
          className="sgcr-input sgcr-input-pill sgcr-flex-min0"
          min={1}
          step={1}
          value={quantidadeSelecionada}
          onChange={(e) => aoMudarQuantidade(e.target.value)}
          disabled={carregandoProdutos || desabilitado}
        />

        <button
          type="button"
          className="sgcr-btn-secondary"
          onClick={aoAdicionarItem}
          disabled={carregandoProdutos || desabilitado}
        >
          <i className="fa-solid fa-plus" aria-hidden="true" />
          <span>Adicionar</span>
        </button>
      </div>

      {erroProduto && <span className="sgcr-erro-campo">{erroProduto}</span>}

      {itensCarrinho.length > 0 && (
        <ul className="venda-carrinho-lista" aria-label="Itens selecionados">
          {itensCarrinho.map((item) => (
            <li key={item.produtoId} className="sgcr-item-faixa sgcr-item-faixa--suave">
              <div className="sgcr-flex-coluna-min0">
                <strong className="sgcr-linha-titulo">{item.nome}</strong>
                <span className="sgcr-linha-subtitulo">
                  {formatarMoedaBRL(item.precoUnidade)} un.
                </span>
              </div>

              <div className="venda-carrinho-item-controles">
                <button
                  type="button"
                  className="venda-btn-qtd"
                  aria-label={`Diminuir quantidade de ${item.nome}`}
                  onClick={() => aoAlterarQuantidadeItem(item.produtoId, -1)}
                  disabled={desabilitado || item.quantidade <= 1}
                >
                  -
                </button>
                <span className="venda-carrinho-qtd-valor sgcr-texto-tabular">
                  {item.quantidade}
                </span>
                <button
                  type="button"
                  className="venda-btn-qtd"
                  aria-label={`Aumentar quantidade de ${item.nome}`}
                  onClick={() => aoAlterarQuantidadeItem(item.produtoId, 1)}
                  disabled={desabilitado || item.quantidade >= item.estoqueDisponivel}
                >
                  +
                </button>

                <strong className="venda-carrinho-subtotal sgcr-texto-tabular">
                  {formatarMoedaBRL(item.precoUnidade * item.quantidade)}
                </strong>

                <button
                  type="button"
                  className="venda-btn-remover-item"
                  aria-label={`Remover ${item.nome}`}
                  onClick={() => aoRemoverItem(item.produtoId)}
                  disabled={desabilitado}
                >
                  <i className="fa-solid fa-trash" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
