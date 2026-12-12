import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/venda.css';
import type { ItemCarrinhoVenda } from '../utils/carrinho-venda.ts';

export interface TabelaCarrinhoPdvProps {
  itens: ItemCarrinhoVenda[];
  desabilitado: boolean;
  aoAlterarQuantidade: (produtoId: number, delta: number) => void;
  aoRemoverItem: (produtoId: number) => void;
}

/**
 * Tabela "Itens da venda atual" com stepper limitado ao estoque e remoção de item (DOM-06).
 */
export function TabelaCarrinhoPdv({
  itens,
  desabilitado,
  aoAlterarQuantidade,
  aoRemoverItem,
}: TabelaCarrinhoPdvProps) {
  const totalUnidades = itens.reduce(
    (soma, item) => soma + item.quantidade,
    0
  );

  return (
    <section
      className="sgcr-card pdv-carrinho-card"
      aria-label="Itens da venda atual"
    >
      <div className="pdv-carrinho-cabecalho">
        <h2 className="sgcr-headline-md">Itens da venda atual</h2>
        <span className="sgcr-pill-neutro">
          {totalUnidades} {totalUnidades === 1 ? 'unidade' : 'unidades'}
        </span>
      </div>

      {itens.length === 0 ? (
        <div className="sgcr-estado-vazio">
          <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
          <p>
            Nenhum item no carrinho. Selecione um produto acima para iniciar a
            venda.
          </p>
        </div>
      ) : (
        <div className="pdv-carrinho-scroll">
          <table className="pdv-carrinho-tabela">
            <thead>
              <tr>
                <th scope="col">PRODUTO</th>
                <th scope="col">QTD</th>
                <th scope="col">PREÇO</th>
                <th scope="col">AÇÃO</th>
              </tr>
            </thead>
            <tbody>
              {itens.map((item) => (
                <tr key={item.produtoId}>
                  <td>
                    <strong className="pdv-carrinho-produto-nome">
                      {item.nome}
                    </strong>
                    <span className="pdv-carrinho-produto-unit sgcr-texto-tabular">
                      {formatarMoedaBRL(item.precoUnidade)} un.
                    </span>
                  </td>

                  <td>
                    <div
                      className="pdv-stepper pdv-stepper--compacto"
                      role="group"
                      aria-label={`Quantidade de ${item.nome}`}
                    >
                      <button
                        type="button"
                        className="pdv-stepper-btn"
                        aria-label={`Diminuir quantidade de ${item.nome}`}
                        onClick={() => aoAlterarQuantidade(item.produtoId, -1)}
                        disabled={desabilitado || item.quantidade <= 1}
                      >
                        <i className="fa-solid fa-minus" aria-hidden="true" />
                      </button>
                      <span className="pdv-stepper-valor sgcr-texto-tabular">
                        {item.quantidade}
                      </span>
                      <button
                        type="button"
                        className="pdv-stepper-btn"
                        aria-label={`Aumentar quantidade de ${item.nome}`}
                        onClick={() => aoAlterarQuantidade(item.produtoId, 1)}
                        disabled={
                          desabilitado ||
                          item.quantidade >= item.estoqueDisponivel
                        }
                      >
                        <i className="fa-solid fa-plus" aria-hidden="true" />
                      </button>
                    </div>
                  </td>

                  <td className="sgcr-texto-tabular">
                    <strong className="pdv-carrinho-subtotal">
                      {formatarMoedaBRL(item.precoUnidade * item.quantidade)}
                    </strong>
                    {item.quantidade > 1 && (
                      <span className="pdv-carrinho-unitario">
                        {item.quantidade} × {formatarMoedaBRL(item.precoUnidade)}
                      </span>
                    )}
                  </td>

                  <td className="pdv-carrinho-acao">
                    <button
                      type="button"
                      className="venda-btn-excluir"
                      aria-label={`Remover ${item.nome}`}
                      onClick={() => aoRemoverItem(item.produtoId)}
                      disabled={desabilitado}
                    >
                      <i className="fa-solid fa-trash" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
